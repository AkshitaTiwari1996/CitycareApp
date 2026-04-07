import db from './lib/db';

async function test() {
  try {
    const [rows] = await db.execute(`
        SELECT DISTINCT d.doctor_id, d.first_name, d.last_name, d.specialty, d.avg_rating, 
               d.review_count, d.years_of_experience, d.pre_requirements, d.bio,
               c.name AS clinic_name, dc.consultation_fee,
               ST_X(c.location) as clinic_lng, ST_Y(c.location) as clinic_lat
        FROM Doctors d
        JOIN Doctor_Clinics dc ON d.doctor_id = dc.doctor_id
        JOIN Clinics c ON dc.clinic_id = c.clinic_id
        WHERE d.is_profile_completed = TRUE
    `);
    console.log("Doctors with location:", rows);
  } catch (e) {
    console.error("Error level 1:", e.message);
  }
  
  try {
    const [rows2] = await db.execute(`
        SELECT DISTINCT d.doctor_id, d.first_name, d.last_name, d.specialty, d.avg_rating,
                d.review_count, d.years_of_experience, d.pre_requirements, d.bio,
                c.name AS clinic_name, dc.consultation_fee
         FROM Doctors d
         JOIN Doctor_Clinics dc ON d.doctor_id = dc.doctor_id
         JOIN Clinics c ON dc.clinic_id = c.clinic_id
         WHERE d.is_profile_completed = TRUE
         ORDER BY d.avg_rating DESC
    `);
    console.log("Doctors fallback:", rows2);
  } catch(e) {
    console.error("Error level 2:", e.message);
  }
  process.exit(0);
}
test();
