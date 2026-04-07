import { NextResponse } from 'next/server';
import { z } from 'zod';
import db from '@/lib/db';
import crypto from 'crypto';

const RegisterSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
  role: z.enum(['PATIENT', 'DOCTOR']),
  firstName: z.string().min(1),
  lastName: z.string().min(1),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = RegisterSchema.parse(body);
    
    // Note: Use a strong library like bcrypt in production. Using sha256 for demo simplicity to avoid compiling native add-ons.
    const hash = crypto.createHash('sha256').update(parsed.password).digest('hex');
    
    const connection = await db.getConnection();
    await connection.beginTransaction();
    
    try {
        const userId = crypto.randomUUID();
        await connection.execute(
            'INSERT INTO Users (user_id, email, password_hash, role) VALUES (?, ?, ?, ?)',
            [userId, parsed.email, hash, parsed.role]
        );

        if (parsed.role === 'PATIENT') {
            await connection.execute(
               'INSERT INTO Patients (patient_id, first_name, last_name) VALUES (?, ?, ?)',
               [userId, parsed.firstName, parsed.lastName]
            );
        } else if (parsed.role === 'DOCTOR') {
            await connection.execute(
               'INSERT INTO Doctors (doctor_id, first_name, last_name, specialty, license_number) VALUES (?, ?, ?, ?, ?)',
               [userId, parsed.firstName, parsed.lastName, 'General', `LIC-${Date.now()}`]
            );
        }
        
        await connection.commit();
        connection.release();
        
        return NextResponse.json({ message: 'User registered successfully', userId }, { status: 201 });
    } catch (dbErr: any) {
        await connection.rollback();
        connection.release();
        if (dbErr.code === 'ER_DUP_ENTRY') {
             return NextResponse.json({ error: 'Email already exists' }, { status: 409 });
        }
        throw dbErr;
    }
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.issues }, { status: 400 });
    }
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
