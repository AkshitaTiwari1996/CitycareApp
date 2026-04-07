import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import db from '@/lib/db';
import { verifyJwtToken } from '@/lib/auth';
import { z } from 'zod';
import crypto from 'crypto';

const BookSchema = z.object({
  doctor_id: z.string(),
  symptoms: z.string().min(5),
  test_reports: z.string().optional(),
  slot_id: z.string().optional(), // NEW: allow picking a specific slot
});

export async function POST(req: Request) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get('auth_token')?.value;

    if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const payload = await verifyJwtToken(token);
    if (!payload || payload.role !== 'PATIENT') return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

    const { userId: patientId } = payload;
    const body = await req.json();
    const parsed = BookSchema.parse(body);

    const connection = await db.getConnection();
    await connection.beginTransaction();

    try {
        let slotId: string | undefined = parsed.slot_id;

        if (!slotId) {
          // Fallback: auto-assign the next available slot for this doctor
          const [slots]: any = await connection.execute(
              'SELECT slot_id FROM Appointment_Slots WHERE doctor_id = ? AND status = "AVAILABLE" AND start_time > NOW() ORDER BY start_time ASC LIMIT 1',
              [parsed.doctor_id]
          );

          if (slots.length === 0) {
              await connection.rollback();
              connection.release();
              return NextResponse.json({ error: 'No available slots for this doctor right now.' }, { status: 404 });
          }

          slotId = slots[0].slot_id;
        } else {
          // Verify the slot exists, belongs to the doctor, and is AVAILABLE
          const [slotCheck]: any = await connection.execute(
              'SELECT slot_id FROM Appointment_Slots WHERE slot_id = ? AND doctor_id = ? AND status = "AVAILABLE"',
              [slotId, parsed.doctor_id]
          );

          if (slotCheck.length === 0) {
              await connection.rollback();
              connection.release();
              return NextResponse.json({ error: 'This slot is no longer available.' }, { status: 409 });
          }
        }

        const confirmedSlotId = slotId as string;

        // Mark slot as booked
        await connection.execute(
            'UPDATE Appointment_Slots SET status = "BOOKED" WHERE slot_id = ?',
            [confirmedSlotId]
        );

        // Create appointment with symptoms and reports
        const appointmentId = crypto.randomUUID();
        await connection.execute(
            'INSERT INTO Appointments (appointment_id, patient_id, slot_id, status, symptoms, test_reports) VALUES (?, ?, ?, "SCHEDULED", ?, ?)',
            [appointmentId, patientId, confirmedSlotId, parsed.symptoms, parsed.test_reports || '']
        );

        await connection.commit();
        connection.release();
        
        return NextResponse.json({ message: 'Appointment booked successfully', appointmentId }, { status: 201 });
    } catch (dbErr: any) {
        await connection.rollback();
        connection.release();
        throw dbErr;
    }
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.issues }, { status: 400 });
    }
    console.error(error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
