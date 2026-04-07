import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import db from '@/lib/db';
import { verifyJwtToken } from '@/lib/auth';

// GET — fetch doctor's own profile for editing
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

    const [rows]: any = await db.execute(
      `SELECT d.doctor_id, d.first_name, d.last_name, d.specialty, d.license_number,
              d.years_of_experience, d.avg_rating, d.review_count, d.bio, 
              d.is_profile_completed, d.pre_requirements,
              dc.consultation_fee, c.name AS clinic_name, c.clinic_id
       FROM Doctors d
       LEFT JOIN Doctor_Clinics dc ON d.doctor_id = dc.doctor_id
       LEFT JOIN Clinics c ON dc.clinic_id = c.clinic_id
       WHERE d.doctor_id = ?
       LIMIT 1`,
      [userId]
    );

    if (rows.length === 0) {
      return NextResponse.json({ error: 'Doctor not found' }, { status: 404 });
    }

    return NextResponse.json({ profile: rows[0] }, { status: 200 });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
