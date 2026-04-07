import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import db from '@/lib/db';
import { verifyJwtToken } from '@/lib/auth';
import { z } from 'zod';

const ProfileSchema = z.object({
  bio: z.string().min(10),
  pre_requirements: z.string().optional(),
  consultation_fee: z.number().min(0),
  clinic_id: z.string().uuid({ message: "Invalid clinic selection" }).optional(),
  // New editable fields
  first_name: z.string().min(1).optional(),
  last_name: z.string().min(1).optional(),
  specialty: z.string().min(1).optional(),
  years_of_experience: z.number().min(0).optional(),
});

export async function PUT(req: Request) {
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
    const parsed = ProfileSchema.parse(body);

    // Profile completion requires a clinic
    if (!parsed.clinic_id) {
        return NextResponse.json({ error: 'Please select a clinic to complete your profile' }, { status: 400 });
    }

    const connection = await db.getConnection();
    await connection.beginTransaction();

    try {
        // Build dynamic UPDATE for Doctors table
        let updateFields = 'bio = ?, pre_requirements = ?, is_profile_completed = TRUE';
        const updateParams: any[] = [parsed.bio, parsed.pre_requirements || ''];

        if (parsed.first_name) {
            updateFields += ', first_name = ?';
            updateParams.push(parsed.first_name);
        }
        if (parsed.last_name) {
            updateFields += ', last_name = ?';
            updateParams.push(parsed.last_name);
        }
        if (parsed.specialty) {
            updateFields += ', specialty = ?';
            updateParams.push(parsed.specialty);
        }
        if (parsed.years_of_experience !== undefined) {
            updateFields += ', years_of_experience = ?';
            updateParams.push(parsed.years_of_experience);
        }

        updateParams.push(userId);

        await connection.execute(
            `UPDATE Doctors SET ${updateFields} WHERE doctor_id = ?`,
            updateParams
        );

        // Remove old mappings if any, then insert new fee
        await connection.execute('DELETE FROM Doctor_Clinics WHERE doctor_id = ?', [userId]);
        await connection.execute(
            'INSERT INTO Doctor_Clinics (doctor_id, clinic_id, consultation_fee) VALUES (?, ?, ?)',
            [userId, parsed.clinic_id, parsed.consultation_fee]
        );

        await connection.commit();
        connection.release();
        
        return NextResponse.json({ message: 'Profile updated successfully' }, { status: 200 });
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
