import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import db from '@/lib/db';
import { verifyJwtToken } from '@/lib/auth';

export async function GET() {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get('auth_token')?.value;

    if (!token) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const payload = await verifyJwtToken(token);
    if (!payload) {
        return NextResponse.json({ error: 'Invalid Session' }, { status: 403 });
    }

    const { userId, role } = payload;
    let query = '';
    let params: any[] = [userId];

    if (role === 'PATIENT') {
        query = `
            SELECT a.appointment_id, s.start_time, a.status, a.symptoms, a.test_reports, d.first_name, d.last_name, d.specialty, c.name as clinic_name
            FROM Appointments a
            JOIN Appointment_Slots s ON a.slot_id = s.slot_id
            JOIN Doctors d ON s.doctor_id = d.doctor_id
            JOIN Clinics c ON s.clinic_id = c.clinic_id
            WHERE a.patient_id = ?
            ORDER BY s.start_time ASC
        `;
    } else if (role === 'DOCTOR') {
        query = `
            SELECT a.appointment_id, s.start_time, a.status, a.symptoms, a.test_reports, p.first_name, p.last_name, c.name as clinic_name
            FROM Appointment_Slots s
            JOIN Appointments a ON s.slot_id = a.slot_id
            JOIN Patients p ON a.patient_id = p.patient_id
            JOIN Clinics c ON s.clinic_id = c.clinic_id
            WHERE s.doctor_id = ?
            ORDER BY s.start_time ASC
        `;
    } else {
        return NextResponse.json({ error: 'Invalid Role' }, { status: 400 });
    }

    const [rows]: any = await db.execute(query, params);
    
    // Also fetch aggregate stats if Doctor — now includes specialty
    let stats = null;
    if (role === 'DOCTOR') {
        const [doctorRows]: any = await db.execute(
            `SELECT d.avg_rating, d.review_count, d.is_profile_completed, d.specialty, 
                    d.first_name, d.last_name, d.bio, d.years_of_experience, d.pre_requirements,
                    dc.consultation_fee, dc.clinic_id
             FROM Doctors d
             LEFT JOIN Doctor_Clinics dc ON d.doctor_id = dc.doctor_id
             WHERE d.doctor_id = ?
             LIMIT 1`, 
            [userId]
        );
        if (doctorRows.length > 0) {
            stats = doctorRows[0];
        }
    }

    return NextResponse.json({ 
        data: rows,
        role: role,
        stats: stats
    }, { status: 200 });

  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
