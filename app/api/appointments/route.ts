import { NextResponse } from 'next/server';
import { z } from 'zod';
import db from '@/lib/db';
import { verifyJwtToken } from '@/lib/auth';

const BookingSchema = z.object({
  slot_id: z.string().uuid("Invalid slot format"),
  patient_id: z.string().uuid("Invalid patient format"),
});

export async function POST(req: Request) {
  try {
    const authHeader = req.headers.get('authorization');
    const token = authHeader?.split('Bearer ')[1];
    
    if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    const payload = await verifyJwtToken(token);
    if (!payload) return NextResponse.json({ error: 'Invalid Token' }, { status: 403 });
    
    const userId = payload.userId;
    const userRole = payload.role;
    
    if (userRole !== 'PATIENT') {
         return NextResponse.json({ error: 'Only patients can book appointments' }, { status: 403 });
    }

    const body = await req.json();
    const { slot_id, patient_id } = BookingSchema.parse(body);
    
    if (userId !== patient_id) {
         return NextResponse.json({ error: 'Cannot book for another patient' }, { status: 403 });
    }

    const connection = await db.getConnection();
    try {
        await connection.query('SET @p_appt_id = ""; SET @p_status = 0; SET @p_message = "";');
        await connection.query('CALL sp_book_appointment(?, ?, @p_appt_id, @p_status, @p_message)', [patient_id, slot_id]);
        
        const [results]: any = await connection.query('SELECT @p_appt_id as appt_id, @p_status as status, @p_message as message');
        const output = results[0];
        
        if (output.status !== 200) {
            return NextResponse.json({ error: output.message }, { status: output.status });
        }
        
        return NextResponse.json({ message: output.message, appointmentId: output.appt_id }, { status: 200 });
    } finally {
        connection.release();
    }
    
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.issues }, { status: 400 });
    }
    console.error(error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
