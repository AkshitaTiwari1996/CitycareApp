import db from './lib/db';

async function checkDoctors() {
  try {
    console.log('Checking doctors in database...');
    
    // Check total doctors count
    const [totalDoctors]: any = await db.execute(
      'SELECT COUNT(*) as count FROM Doctors WHERE is_profile_completed = TRUE'
    );
    console.log('Total completed doctors:', totalDoctors[0]);
    
    // Check doctors with clinics
    const [doctorsWithClinics]: any = await db.execute(`
      SELECT DISTINCT d.doctor_id, d.first_name, d.last_name, d.specialty, d.avg_rating,
             c.name AS clinic_name, dc.consultation_fee
      FROM Doctors d
      JOIN Doctor_Clinics dc ON d.doctor_id = dc.doctor_id
      JOIN Clinics c ON dc.clinic_id = c.clinic_id
      WHERE d.is_profile_completed = TRUE
      LIMIT 5
    `);
    console.log('Sample doctors with clinics:', doctorsWithClinics);
    
    // Check if there are appointment slots
    const [slots]: any = await db.execute(
      'SELECT COUNT(*) as count FROM Appointment_Slots WHERE status = "AVAILABLE"'
    );
    console.log('Available appointment slots:', slots[0]);
    
    process.exit(0);
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
}

checkDoctors();
