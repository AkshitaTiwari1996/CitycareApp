import { NextResponse } from 'next/server';
import db from '@/lib/db';

export async function GET() {
  try {
    const [clinics]: any = await db.execute(`SELECT clinic_id, name, location FROM Clinics ORDER BY name ASC`);
    return NextResponse.json({ clinics }, { status: 200 });
  } catch (error) {
    console.error('Clinics API error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
