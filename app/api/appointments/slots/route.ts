import { NextResponse } from 'next/server';
import db from '@/lib/db';

// GET available slots for a specific doctor (used in booking modal)
export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const doctorId = searchParams.get('doctor_id');

    if (!doctorId) {
      return NextResponse.json({ error: 'doctor_id is required' }, { status: 400 });
    }

    const [slots]: any = await db.execute(
      `SELECT s.slot_id, s.start_time, s.end_time, s.status, c.name AS clinic_name
       FROM Appointment_Slots s
       JOIN Clinics c ON s.clinic_id = c.clinic_id
       WHERE s.doctor_id = ? AND s.status = 'AVAILABLE' AND s.start_time > NOW()
       ORDER BY s.start_time ASC`,
      [doctorId]
    );

    return NextResponse.json({ slots }, { status: 200 });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
