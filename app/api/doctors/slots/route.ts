import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import db from '@/lib/db';
import { verifyJwtToken } from '@/lib/auth';
import { z } from 'zod';
import crypto from 'crypto';

const CreateSlotSchema = z.object({
  clinic_id: z.string(),
  date: z.string(), // YYYY-MM-DD
  start_time: z.string(), // HH:MM
  end_time: z.string(), // HH:MM
});

const DeleteSlotSchema = z.object({
  slot_id: z.string(),
});

// GET — fetch all future slots for the logged-in doctor
export async function GET() {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get('auth_token')?.value;
    if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const payload = await verifyJwtToken(token);
    if (!payload || payload.role !== 'DOCTOR') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const { userId } = payload;

    // Fetch future slots
    const [slots]: any = await db.execute(
      `SELECT s.slot_id, s.start_time, s.end_time, s.status, c.name AS clinic_name, s.clinic_id
       FROM Appointment_Slots s
       JOIN Clinics c ON s.clinic_id = c.clinic_id
       WHERE s.doctor_id = ? AND s.start_time >= NOW()
       ORDER BY s.start_time ASC`,
      [userId]
    );

    // Fetch doctor's mapped clinics
    const [clinics]: any = await db.execute(
      `SELECT c.clinic_id, c.name FROM Doctor_Clinics dc JOIN Clinics c ON dc.clinic_id = c.clinic_id WHERE dc.doctor_id = ?`,
      [userId]
    );

    return NextResponse.json({ slots, clinics }, { status: 200 });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

// POST — create a new availability slot
export async function POST(req: Request) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get('auth_token')?.value;
    if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const payload = await verifyJwtToken(token);
    if (!payload || payload.role !== 'DOCTOR') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const { userId } = payload;
    const body = await req.json();
    const parsed = CreateSlotSchema.parse(body);

    const startDateTime = `${parsed.date} ${parsed.start_time}:00`;
    const endDateTime = `${parsed.date} ${parsed.end_time}:00`;

    // Validate end > start
    if (parsed.end_time <= parsed.start_time) {
      return NextResponse.json({ error: 'End time must be after start time' }, { status: 400 });
    }

    // Check for overlapping slots
    const [overlaps]: any = await db.execute(
      `SELECT slot_id FROM Appointment_Slots 
       WHERE doctor_id = ? AND status != 'CANCELLED'
       AND ((start_time < ? AND end_time > ?) OR (start_time < ? AND end_time > ?) OR (start_time >= ? AND end_time <= ?))`,
      [userId, endDateTime, startDateTime, endDateTime, startDateTime, startDateTime, endDateTime]
    );

    if (overlaps.length > 0) {
      return NextResponse.json({ error: 'This time slot overlaps with an existing slot' }, { status: 409 });
    }

    const slotId = crypto.randomUUID();
    await db.execute(
      `INSERT INTO Appointment_Slots (slot_id, doctor_id, clinic_id, start_time, end_time, status) VALUES (?, ?, ?, ?, ?, 'AVAILABLE')`,
      [slotId, userId, parsed.clinic_id, startDateTime, endDateTime]
    );

    return NextResponse.json({ message: 'Slot created', slot_id: slotId }, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.issues }, { status: 400 });
    }
    console.error(error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

// DELETE — remove an AVAILABLE slot
export async function DELETE(req: Request) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get('auth_token')?.value;
    if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const payload = await verifyJwtToken(token);
    if (!payload || payload.role !== 'DOCTOR') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const { userId } = payload;
    const body = await req.json();
    const parsed = DeleteSlotSchema.parse(body);

    // Only delete if it belongs to the doctor and is AVAILABLE
    const [result]: any = await db.execute(
      `DELETE FROM Appointment_Slots WHERE slot_id = ? AND doctor_id = ? AND status = 'AVAILABLE'`,
      [parsed.slot_id, userId]
    );

    if (result.affectedRows === 0) {
      return NextResponse.json({ error: 'Slot not found or already booked' }, { status: 404 });
    }

    return NextResponse.json({ message: 'Slot deleted' }, { status: 200 });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
