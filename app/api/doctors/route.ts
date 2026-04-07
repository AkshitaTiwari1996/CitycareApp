import { NextResponse } from 'next/server';
import db from '@/lib/db';

// Haversine formula to calculate distance between two lat/lng coordinates in meters
function getDistanceInMeters(lat1: number, lon1: number, lat2: number, lon2: number) {
  const R = 6371e3; // Earth radius in meters
  const φ1 = lat1 * Math.PI / 180;
  const φ2 = lat2 * Math.PI / 180;
  const Δφ = (lat2 - lat1) * Math.PI / 180;
  const Δλ = (lon2 - lon1) * Math.PI / 180;

  const a = Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
            Math.cos(φ1) * Math.cos(φ2) *
            Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return R * c;
}

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const specialty = searchParams.get('specialty');
    const lat = searchParams.get('lat');
    const lng = searchParams.get('lng');
    const radius = parseFloat(searchParams.get('radius') || '50000'); // Default 50km
    
    // New filter params
    const date = searchParams.get('date'); // YYYY-MM-DD
    const timeStart = searchParams.get('time_start'); // HH:MM
    const timeEnd = searchParams.get('time_end'); // HH:MM
    const minRating = searchParams.get('min_rating'); // 1-5
    const maxFee = searchParams.get('max_fee'); // number
    const sortBy = searchParams.get('sort_by'); // 'rating_desc', 'price_asc', 'price_desc'

    const hasCoords = lat && lng && !isNaN(parseFloat(lat)) && !isNaN(parseFloat(lng));
    const userLat = hasCoords ? parseFloat(lat) : 0;
    const userLng = hasCoords ? parseFloat(lng) : 0;

    let query = `
        SELECT DISTINCT d.doctor_id, d.first_name, d.last_name, d.specialty, d.avg_rating, 
               d.review_count, d.years_of_experience, d.pre_requirements, d.bio,
               c.name AS clinic_name, dc.consultation_fee,
               ST_X(c.location) as clinic_lng, ST_Y(c.location) as clinic_lat
        FROM Doctors d
        JOIN Doctor_Clinics dc ON d.doctor_id = dc.doctor_id
        JOIN Clinics c ON dc.clinic_id = c.clinic_id
        WHERE d.is_profile_completed = TRUE
    `;
    const params: any[] = [];

    // Filter by specialty
    if (specialty) {
        query += ` AND d.specialty = ?`;
        params.push(specialty);
    }

    // Filter by minimum rating
    if (minRating) {
        query += ` AND d.avg_rating >= ?`;
        params.push(parseFloat(minRating));
    }

    // Filter by max consultation fee
    if (maxFee) {
        query += ` AND dc.consultation_fee <= ?`;
        params.push(parseFloat(maxFee));
    }

    // Filter by available date/time
    if (date) {
        query += ` AND EXISTS (
            SELECT 1 FROM Appointment_Slots s 
            WHERE s.doctor_id = d.doctor_id 
            AND s.status = 'AVAILABLE'
            AND DATE(s.start_time) = ?`;
        params.push(date);

        if (timeStart) {
            query += ` AND TIME(s.start_time) >= ?`;
            params.push(timeStart + ':00');
        }
        if (timeEnd) {
            query += ` AND TIME(s.start_time) <= ?`;
            params.push(timeEnd + ':00');
        }
        query += `)`;
    }

    const [rows]: any = await db.execute(query, params);
    let results = rows;

    // Apply spatial filtering in JavaScript to avoid MySQL 8 ST_GeomFromText/axis-order issues
    if (hasCoords) {
        results = results.map((doc: any) => {
            // clinic_lng and clinic_lat might be swapped depending on MySQL version and SRID enforcement
            // But usually ST_X is longitude, ST_Y is latitude for POINT(long lat)
            const dist = Math.round(getDistanceInMeters(userLat, userLng, doc.clinic_lat, doc.clinic_lng));
            return { ...doc, distance_m: dist };
        }).filter((doc: any) => doc.distance_m <= radius);
    }

    // Sorting
    results.sort((a: any, b: any) => {
        if (sortBy === 'price_asc') {
            return a.consultation_fee - b.consultation_fee;
        } else if (sortBy === 'price_desc') {
            return b.consultation_fee - a.consultation_fee;
        } else if (sortBy === 'rating_desc') {
            return b.avg_rating - a.avg_rating;
        } else if (hasCoords) {
            // Default sort: nearest first
            return a.distance_m - b.distance_m || b.avg_rating - a.avg_rating;
        } else {
            // Default sort without location: highest rated first
            return b.avg_rating - a.avg_rating;
        }
    });

    return NextResponse.json({ data: results }, { status: 200 });
  } catch (error: any) {
    console.error('Doctors API error:', error?.message || error);
    try {
      const [rows]: any = await db.execute(
        `SELECT DISTINCT d.doctor_id, d.first_name, d.last_name, d.specialty, d.avg_rating,
                d.review_count, d.years_of_experience, d.pre_requirements, d.bio,
                c.name AS clinic_name, dc.consultation_fee
         FROM Doctors d
         JOIN Doctor_Clinics dc ON d.doctor_id = dc.doctor_id
         JOIN Clinics c ON dc.clinic_id = c.clinic_id
         WHERE d.is_profile_completed = TRUE
         ORDER BY d.avg_rating DESC`
      );
      return NextResponse.json({ data: rows }, { status: 200 });
    } catch {
      return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
  }
}
