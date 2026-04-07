-- ====================================================================================
-- CityCare Seed Data — 15 Real Doctors (sourced from Practo Delhi)
-- Target Location: New Delhi, India
-- Execute AFTER: schema.sql → procedures.sql → triggers.sql
-- All passwords: "password123" (SHA-256 hashed)
-- ====================================================================================

USE citycare;
SET autocommit = 0;

-- CLEANUP
SET FOREIGN_KEY_CHECKS = 0;
TRUNCATE TABLE Reviews;
TRUNCATE TABLE Appointments;
TRUNCATE TABLE Appointment_Slots;
TRUNCATE TABLE Doctor_Clinics;
TRUNCATE TABLE Clinics;
TRUNCATE TABLE Doctors;
TRUNCATE TABLE Patients;
TRUNCATE TABLE Users;
SET FOREIGN_KEY_CHECKS = 1;

-- SHA-256 hash of "password123"
SET @pw_hash = 'ef92b778bafe771e89245b89ecbc08a44a4e166c06659911881f383d4473e94f';

-- ─── PATIENT UUIDs ─────────────────────────────────────────────
SET @p1 = 'd8f9b964-b86a-4952-b88d-f5e381016830';
SET @p2 = 'b6d0e659-dc34-45fb-a1aa-ba301b173163';
SET @p3 = 'a1b2c3d4-e5f6-4789-abcd-111111111111';

-- ─── DOCTOR UUIDs ──────────────────────────────────────────────
SET @d1  = '443d2c3e-cb59-4b68-80f0-c8e4f16a04e5';
SET @d2  = '8fd354d1-c16c-48be-8dc9-d7bb74181fbc';
SET @d3  = '90f05f15-9c59-467f-94ad-ba2204cbf9b1';
SET @d4  = 'a0a1a2a3-a4a5-4a6a-b7b8-b9c0c1c2c3c4';
SET @d5  = 'b0b1b2b3-b4b5-4b6b-c7c8-c9d0d1d2d3d4';
SET @d6  = 'c0c1c2c3-c4c5-4c6c-d7d8-d9e0e1e2e3e4';
SET @d7  = 'd0d1d2d3-d4d5-4d6d-e7e8-e9f0f1f2f3f4';
SET @d8  = 'e0e1e2e3-e4e5-4e6e-f7f8-f9a0a1a2a3a4';
SET @d9  = 'f0f1f2f3-f4f5-4f6f-a7a8-a9b0b1b2b3b4';
SET @d10 = '10111213-1415-4617-8819-1a1b1c1d1e1f';
SET @d11 = '20212223-2425-4627-8829-2a2b2c2d2e2f';
SET @d12 = '30313233-3435-4637-8839-3a3b3c3d3e3f';
SET @d13 = '40414243-4445-4647-8849-4a4b4c4d4e4f';
SET @d14 = '50515253-5455-4657-8859-5a5b5c5d5e5f';
SET @d15 = '60616263-6465-4667-8869-6a6b6c6d6e6f';

-- ═══════════════════════════════════════════════════════════════
-- 1. USERS
-- ═══════════════════════════════════════════════════════════════
INSERT INTO Users (user_id, email, password_hash, role) VALUES
(@p1  , 'akshita.t@patient.local'     , @pw_hash, 'PATIENT'),
(@p2  , 'jatin.m@patient.local'       , @pw_hash, 'PATIENT'),
(@p3  , 'riya.s@patient.local'        , @pw_hash, 'PATIENT'),
(@d1  , 'dr.amitbhasin@citycare.local', @pw_hash, 'DOCTOR'),
(@d2  , 'dr.prateeksondhi@citycare.local', @pw_hash, 'DOCTOR'),
(@d3  , 'dr.amrendrakumar@citycare.local', @pw_hash, 'DOCTOR'),
(@d4  , 'dr.kapilgarg@citycare.local' , @pw_hash, 'DOCTOR'),
(@d5  , 'dr.mudisarkhan@citycare.local', @pw_hash, 'DOCTOR'),
(@d6  , 'dr.nidhibansal@citycare.local', @pw_hash, 'DOCTOR'),
(@d7  , 'dr.akshaymidha@citycare.local', @pw_hash, 'DOCTOR'),
(@d8  , 'dr.sourabhnagpal@citycare.local', @pw_hash, 'DOCTOR'),
(@d9  , 'dr.rachnasolanki@citycare.local', @pw_hash, 'DOCTOR'),
(@d10 , 'dr.sachinbansal@citycare.local', @pw_hash, 'DOCTOR'),
(@d11 , 'dr.vinaysingh@citycare.local', @pw_hash, 'DOCTOR'),
(@d12 , 'dr.prachigupta@citycare.local', @pw_hash, 'DOCTOR'),
(@d13 , 'dr.payalgupta@citycare.local', @pw_hash, 'DOCTOR'),
(@d14 , 'dr.kavishchouhan@citycare.local', @pw_hash, 'DOCTOR'),
(@d15 , 'dr.ajaysingh@citycare.local' , @pw_hash, 'DOCTOR');

-- ═══════════════════════════════════════════════════════════════
-- 2. PATIENTS
-- ═══════════════════════════════════════════════════════════════
INSERT INTO Patients (patient_id, first_name, last_name, phone, gender) VALUES
(@p1, 'Akshita', 'Tiwari', '+919876543210', 'FEMALE'),
(@p2, 'Jatin',   'Mehta',  '+919988776655', 'MALE'),
(@p3, 'Riya',    'Sharma', '+919123456789', 'FEMALE');

-- ═══════════════════════════════════════════════════════════════
-- 3. DOCTORS (15 from Practo Delhi, diverse specialties)
-- ═══════════════════════════════════════════════════════════════
INSERT INTO Doctors (doctor_id, first_name, last_name, specialty, license_number, years_of_experience, avg_rating, review_count, bio, is_profile_completed, pre_requirements) VALUES
(@d1 , 'Amit',     'Bhasin',   'Dermatology',    'DEL-MED-10492', 18, 4.55, 121, 'MBBS, Diploma in Dermatology, MBA. Leading celebrity cosmetologist specializing in advanced skin treatments, Botox, fillers & laser procedures. Trained at Johns Hopkins USA.', TRUE, 'Avoid applying makeup 24 hrs before consultation'),
(@d2 , 'Prateek',  'Sondhi',   'Dermatology',    'DEL-MED-20381', 14, 4.80, 882, 'MBBS, MD Dermatology from AIIMS. Expert in clinical dermatology, hair transplant, and cosmetic procedures. Pioneer in PRP therapy for hair loss.', TRUE, NULL),
(@d3 , 'Amrendra', 'Kumar',    'Dermatology',    'DEL-MED-30127', 12, 4.65, 1212, 'MBBS, MD. Senior dermatologist and cosmetologist with extensive experience in chemical peels, microneedling, and skin rejuvenation therapies.', TRUE, 'Bring previous prescription if any'),
(@d4 , 'Kapil',    'Garg',     'General',        'DEL-MED-40556', 16, 4.90, 430, 'BDS, MDS. Experienced dental surgeon specializing in root canal therapy, dental implants, and smile makeovers. Known for painless procedures.', TRUE, 'Please fast for 4 hours before dental surgery'),
(@d5 , 'Mudasir',  'Khan',     'Dermatology',    'DEL-MED-50789', 10, 4.60, 154, 'MBBS, MD Dermatology. Expert in skin allergies, acne treatment, eczema, and psoriasis management. Specializes in laser hair removal and pigmentation.', TRUE, NULL),
(@d6 , 'Nidhi',    'Bansal',   'General',        'DEL-MED-60234', 11, 4.95, 246, 'BDS, MDS in Orthodontics. Specialist in braces, Invisalign, dental implants, and cosmetic dentistry. Award-winning practitioner.', TRUE, NULL),
(@d7 , 'Akshay',   'Midha',    'Pediatrics',     'DEL-MED-70678', 9, 4.95, 100, 'BDS, MDS. Compassionate pediatric dental specialist focusing on child-friendly dental care, preventive dentistry, and early orthodontic intervention.', TRUE, 'Bring child vaccination records'),
(@d8 , 'Sourabh',  'Nagpal',   'Orthopedics',    'DEL-MED-80112', 20, 4.90, 1698, 'MBBS, MS Orthopedics. Leading orthopedic surgeon specializing in joint replacement, arthroscopy, sports injuries, and spinal surgery. Ex-AIIMS faculty.', TRUE, 'Bring recent X-ray / MRI reports'),
(@d9 , 'Rachna',   'Solanki',  'Gynecology',     'DEL-MED-90345', 13, 5.00, 1159, 'MBBS, MS Obstetrics & Gynecology. Expert in high-risk pregnancies, laparoscopic surgeries, infertility treatment, and prenatal care.', TRUE, NULL),
(@d10, 'Sachin',   'Bansal',   'Cardiology',     'DEL-MED-10456', 15, 4.95, 499, 'MBBS, MD Cardiology, DM. Senior cardiologist specializing in interventional cardiology, angioplasty, pacemaker implantation, and heart failure management.', TRUE, 'Please fast for 12 hours before ECG test'),
(@d11, 'Vinay',    'Singh',    'Dermatology',     'DEL-MED-11567', 16, 4.55, 802, 'MBBS, MD DVL. Expert in laser treatments, hair transplant, PRP therapy, anti-aging solutions, and management of chronic skin conditions.', TRUE, NULL),
(@d12, 'Prachi',   'Gupta',    'ENT',            'DEL-MED-12678', 8, 4.70, 18, 'MBBS, MS ENT. Specialist in sinus surgery, hearing disorders, tonsillectomy, and pediatric ENT care. Known for minimally invasive ear procedures.', TRUE, NULL),
(@d13, 'Payal',    'Gupta',    'Neurology',      'DEL-MED-13789', 14, 4.85, 477, 'MBBS, MD Neurology. Expert in migraine management, epilepsy treatment, stroke rehabilitation, Parkinson disease, and neurological diagnostics.', TRUE, 'Bring previous medical history and medications list'),
(@d14, 'Kavish',   'Chouhan',  'Dermatology',     'DEL-MED-14890', 12, 4.55, 1392, 'MBBS, MD Dermatology from AIIMS. Pioneer in hair transplant surgery (FUE & FUT), scalp micropigmentation, and advanced cosmetic dermatology.', TRUE, NULL),
(@d15, 'Ajay Kumar', 'Singh',  'Ophthalmology',  'DEL-MED-15901', 17, 4.80, 26, 'MBBS, MS Ophthalmology. Specialist in cataract surgery, LASIK, glaucoma management, retinal disorders, and pediatric eye care.', TRUE, 'Please bring sunglasses for post-examination comfort');

-- ═══════════════════════════════════════════════════════════════
-- 4. CLINICS IN NEW DELHI (SRID 4326 — POINT(longitude latitude))
-- ═══════════════════════════════════════════════════════════════
SET @c_aiims     = 'c1f5e8da-2a21-4f32-8dfb-bba7dc1f2f01';
SET @c_connaught = 'c2e6b91c-1a22-4d33-9abc-21a4fa8b2a12';
SET @c_dwarka    = 'c3c7c10b-8d55-4a55-8bcd-ab321c1f2b13';
SET @c_vasant    = 'c4d8e11c-9e66-4b66-bcde-bc432d2f3c14';
SET @c_rohini    = 'c5e9f22d-af77-4c77-cdef-cd543e3f4d15';
SET @c_defcol    = 'c6fa033e-b088-4d88-def0-de654f4f5e16';
SET @c_pitam     = 'c7fb144f-c199-4e99-ef01-ef765050617a';

INSERT INTO Clinics (clinic_id, name, address_line_1, city, state, zip_code, location, contact_phone) VALUES
(@c_aiims    , 'AIIMS Premier Clinic',            'Sri Aurobindo Marg, Ansari Nagar',   'New Delhi', 'Delhi', '110029', ST_GeomFromText('POINT(77.2066 28.5670)', 4326), '011-26588500'),
(@c_connaught, 'Central Delhi Diagnostics',        'Outer Circle, Connaught Place',       'New Delhi', 'Delhi', '110001', ST_GeomFromText('POINT(77.2201 28.6328)', 4326), '011-23456789'),
(@c_dwarka   , 'Dwarka Care Hospital',             'Sector 10, Dwarka',                  'New Delhi', 'Delhi', '110075', ST_GeomFromText('POINT(77.0519 28.5921)', 4326), '011-87654321'),
(@c_vasant   , 'Prive Luxe Skin & Wellness',       'C6/3 Basement, Vasant Vihar',         'New Delhi', 'Delhi', '110057', ST_GeomFromText('POINT(77.1523 28.5704)', 4326), '011-41560789'),
(@c_rohini   , 'Artize Clinic — Dental & Cosmetic', 'Sector 15, Rohini',                   'New Delhi', 'Delhi', '110089', ST_GeomFromText('POINT(77.1155 28.7323)', 4326), '011-27912345'),
(@c_defcol   , 'Dermaclinix',                       'Ring Road, Defence Colony',            'New Delhi', 'Delhi', '110024', ST_GeomFromText('POINT(77.2321 28.5719)', 4326), '011-24337890'),
(@c_pitam    , 'CityDental & Wellness Centre',      'Kohat Enclave, Pitampura',             'New Delhi', 'Delhi', '110034', ST_GeomFromText('POINT(77.1390 28.6937)', 4326), '011-27012345');

-- ═══════════════════════════════════════════════════════════════
-- 5. DOCTOR ↔ CLINIC MAPPING (consultation fees in ₹)
-- ═══════════════════════════════════════════════════════════════
INSERT INTO Doctor_Clinics (doctor_id, clinic_id, consultation_fee, operating_hours) VALUES
(@d1 , @c_vasant,    1500.00, '{"mon":{"start":"09:00","end":"17:00"},"wed":{"start":"09:00","end":"17:00"},"fri":{"start":"09:00","end":"17:00"}}'),
(@d2 , @c_defcol,    1200.00, '{"tue":{"start":"10:00","end":"18:00"},"thu":{"start":"10:00","end":"18:00"},"sat":{"start":"10:00","end":"14:00"}}'),
(@d3 , @c_defcol,     900.00, '{"mon":{"start":"10:00","end":"16:00"},"wed":{"start":"10:00","end":"16:00"}}'),
(@d4 , @c_pitam,      700.00, '{"mon":{"start":"09:00","end":"19:00"},"tue":{"start":"09:00","end":"19:00"},"wed":{"start":"09:00","end":"19:00"}}'),
(@d5 , @c_connaught, 1100.00, '{"mon":{"start":"11:00","end":"17:00"},"fri":{"start":"11:00","end":"17:00"}}'),
(@d6 , @c_pitam,      600.00, '{"wed":{"start":"10:00","end":"18:00"},"sat":{"start":"10:00","end":"14:00"}}'),
(@d7 , @c_rohini,     800.00, '{"tue":{"start":"10:00","end":"16:00"},"thu":{"start":"10:00","end":"16:00"}}'),
(@d8 , @c_aiims,     2000.00, '{"mon":{"start":"08:00","end":"14:00"},"wed":{"start":"08:00","end":"14:00"},"fri":{"start":"08:00","end":"14:00"}}'),
(@d9 , @c_dwarka,    1300.00, '{"tue":{"start":"09:00","end":"15:00"},"thu":{"start":"09:00","end":"15:00"},"sat":{"start":"09:00","end":"13:00"}}'),
(@d10, @c_aiims,     1800.00, '{"mon":{"start":"09:00","end":"13:00"},"thu":{"start":"09:00","end":"13:00"}}'),
(@d11, @c_connaught, 1000.00, '{"tue":{"start":"12:00","end":"19:00"},"fri":{"start":"12:00","end":"19:00"}}'),
(@d12, @c_dwarka,     850.00, '{"mon":{"start":"10:00","end":"17:00"},"wed":{"start":"10:00","end":"17:00"}}'),
(@d13, @c_connaught, 1600.00, '{"wed":{"start":"10:00","end":"16:00"},"sat":{"start":"10:00","end":"14:00"}}'),
(@d14, @c_defcol,    1100.00, '{"mon":{"start":"11:00","end":"18:00"},"thu":{"start":"11:00","end":"18:00"}}'),
(@d15, @c_rohini,     950.00, '{"tue":{"start":"09:00","end":"15:00"},"fri":{"start":"09:00","end":"15:00"}}');

-- ═══════════════════════════════════════════════════════════════
-- 6. APPOINTMENT SLOTS (spread across next 7 days)
-- ═══════════════════════════════════════════════════════════════
-- Doctor 1 — Amit Bhasin
INSERT INTO Appointment_Slots (slot_id, doctor_id, clinic_id, start_time, end_time, status) VALUES
(UUID(), @d1, @c_vasant, DATE_ADD(CURDATE(), INTERVAL 1 DAY) + INTERVAL 9 HOUR,  DATE_ADD(CURDATE(), INTERVAL 1 DAY) + INTERVAL 10 HOUR, 'AVAILABLE'),
(UUID(), @d1, @c_vasant, DATE_ADD(CURDATE(), INTERVAL 1 DAY) + INTERVAL 10 HOUR, DATE_ADD(CURDATE(), INTERVAL 1 DAY) + INTERVAL 11 HOUR, 'AVAILABLE'),
(UUID(), @d1, @c_vasant, DATE_ADD(CURDATE(), INTERVAL 1 DAY) + INTERVAL 14 HOUR, DATE_ADD(CURDATE(), INTERVAL 1 DAY) + INTERVAL 15 HOUR, 'AVAILABLE'),
(UUID(), @d1, @c_vasant, DATE_ADD(CURDATE(), INTERVAL 3 DAY) + INTERVAL 9 HOUR,  DATE_ADD(CURDATE(), INTERVAL 3 DAY) + INTERVAL 10 HOUR, 'AVAILABLE');

-- Doctor 2 — Prateek Sondhi
INSERT INTO Appointment_Slots (slot_id, doctor_id, clinic_id, start_time, end_time, status) VALUES
(UUID(), @d2, @c_defcol, DATE_ADD(CURDATE(), INTERVAL 1 DAY) + INTERVAL 10 HOUR, DATE_ADD(CURDATE(), INTERVAL 1 DAY) + INTERVAL 11 HOUR, 'AVAILABLE'),
(UUID(), @d2, @c_defcol, DATE_ADD(CURDATE(), INTERVAL 1 DAY) + INTERVAL 11 HOUR, DATE_ADD(CURDATE(), INTERVAL 1 DAY) + INTERVAL 12 HOUR, 'AVAILABLE'),
(UUID(), @d2, @c_defcol, DATE_ADD(CURDATE(), INTERVAL 2 DAY) + INTERVAL 14 HOUR, DATE_ADD(CURDATE(), INTERVAL 2 DAY) + INTERVAL 15 HOUR, 'AVAILABLE');

-- Doctor 3 — Amrendra Kumar
INSERT INTO Appointment_Slots (slot_id, doctor_id, clinic_id, start_time, end_time, status) VALUES
(UUID(), @d3, @c_defcol, DATE_ADD(CURDATE(), INTERVAL 1 DAY) + INTERVAL 10 HOUR, DATE_ADD(CURDATE(), INTERVAL 1 DAY) + INTERVAL 11 HOUR, 'AVAILABLE'),
(UUID(), @d3, @c_defcol, DATE_ADD(CURDATE(), INTERVAL 2 DAY) + INTERVAL 12 HOUR, DATE_ADD(CURDATE(), INTERVAL 2 DAY) + INTERVAL 13 HOUR, 'AVAILABLE');

-- Doctor 4 — Kapil Garg
INSERT INTO Appointment_Slots (slot_id, doctor_id, clinic_id, start_time, end_time, status) VALUES
(UUID(), @d4, @c_pitam, DATE_ADD(CURDATE(), INTERVAL 1 DAY) + INTERVAL 9 HOUR,  DATE_ADD(CURDATE(), INTERVAL 1 DAY) + INTERVAL 10 HOUR, 'AVAILABLE'),
(UUID(), @d4, @c_pitam, DATE_ADD(CURDATE(), INTERVAL 1 DAY) + INTERVAL 15 HOUR, DATE_ADD(CURDATE(), INTERVAL 1 DAY) + INTERVAL 16 HOUR, 'AVAILABLE'),
(UUID(), @d4, @c_pitam, DATE_ADD(CURDATE(), INTERVAL 4 DAY) + INTERVAL 11 HOUR, DATE_ADD(CURDATE(), INTERVAL 4 DAY) + INTERVAL 12 HOUR, 'AVAILABLE');

-- Doctor 5 — Mudasir Khan
INSERT INTO Appointment_Slots (slot_id, doctor_id, clinic_id, start_time, end_time, status) VALUES
(UUID(), @d5, @c_connaught, DATE_ADD(CURDATE(), INTERVAL 2 DAY) + INTERVAL 11 HOUR, DATE_ADD(CURDATE(), INTERVAL 2 DAY) + INTERVAL 12 HOUR, 'AVAILABLE'),
(UUID(), @d5, @c_connaught, DATE_ADD(CURDATE(), INTERVAL 2 DAY) + INTERVAL 14 HOUR, DATE_ADD(CURDATE(), INTERVAL 2 DAY) + INTERVAL 15 HOUR, 'AVAILABLE');

-- Doctor 6 — Nidhi Bansal
INSERT INTO Appointment_Slots (slot_id, doctor_id, clinic_id, start_time, end_time, status) VALUES
(UUID(), @d6, @c_pitam, DATE_ADD(CURDATE(), INTERVAL 1 DAY) + INTERVAL 10 HOUR, DATE_ADD(CURDATE(), INTERVAL 1 DAY) + INTERVAL 11 HOUR, 'AVAILABLE'),
(UUID(), @d6, @c_pitam, DATE_ADD(CURDATE(), INTERVAL 3 DAY) + INTERVAL 12 HOUR, DATE_ADD(CURDATE(), INTERVAL 3 DAY) + INTERVAL 13 HOUR, 'AVAILABLE');

-- Doctor 7 — Akshay Midha
INSERT INTO Appointment_Slots (slot_id, doctor_id, clinic_id, start_time, end_time, status) VALUES
(UUID(), @d7, @c_rohini, DATE_ADD(CURDATE(), INTERVAL 1 DAY) + INTERVAL 10 HOUR, DATE_ADD(CURDATE(), INTERVAL 1 DAY) + INTERVAL 11 HOUR, 'AVAILABLE'),
(UUID(), @d7, @c_rohini, DATE_ADD(CURDATE(), INTERVAL 1 DAY) + INTERVAL 14 HOUR, DATE_ADD(CURDATE(), INTERVAL 1 DAY) + INTERVAL 15 HOUR, 'AVAILABLE');

-- Doctor 8 — Sourabh Nagpal (Orthopedic)
INSERT INTO Appointment_Slots (slot_id, doctor_id, clinic_id, start_time, end_time, status) VALUES
(UUID(), @d8, @c_aiims, DATE_ADD(CURDATE(), INTERVAL 1 DAY) + INTERVAL 8 HOUR,  DATE_ADD(CURDATE(), INTERVAL 1 DAY) + INTERVAL 9 HOUR, 'AVAILABLE'),
(UUID(), @d8, @c_aiims, DATE_ADD(CURDATE(), INTERVAL 1 DAY) + INTERVAL 9 HOUR,  DATE_ADD(CURDATE(), INTERVAL 1 DAY) + INTERVAL 10 HOUR, 'AVAILABLE'),
(UUID(), @d8, @c_aiims, DATE_ADD(CURDATE(), INTERVAL 3 DAY) + INTERVAL 10 HOUR, DATE_ADD(CURDATE(), INTERVAL 3 DAY) + INTERVAL 11 HOUR, 'AVAILABLE'),
(UUID(), @d8, @c_aiims, DATE_ADD(CURDATE(), INTERVAL 5 DAY) + INTERVAL 8 HOUR,  DATE_ADD(CURDATE(), INTERVAL 5 DAY) + INTERVAL 9 HOUR, 'AVAILABLE');

-- Doctor 9 — Rachna Solanki (Gynecology)
INSERT INTO Appointment_Slots (slot_id, doctor_id, clinic_id, start_time, end_time, status) VALUES
(UUID(), @d9, @c_dwarka, DATE_ADD(CURDATE(), INTERVAL 1 DAY) + INTERVAL 9 HOUR,  DATE_ADD(CURDATE(), INTERVAL 1 DAY) + INTERVAL 10 HOUR, 'AVAILABLE'),
(UUID(), @d9, @c_dwarka, DATE_ADD(CURDATE(), INTERVAL 2 DAY) + INTERVAL 11 HOUR, DATE_ADD(CURDATE(), INTERVAL 2 DAY) + INTERVAL 12 HOUR, 'AVAILABLE'),
(UUID(), @d9, @c_dwarka, DATE_ADD(CURDATE(), INTERVAL 4 DAY) + INTERVAL 9 HOUR,  DATE_ADD(CURDATE(), INTERVAL 4 DAY) + INTERVAL 10 HOUR, 'AVAILABLE');

-- Doctor 10 — Sachin Bansal (Cardiologist)
INSERT INTO Appointment_Slots (slot_id, doctor_id, clinic_id, start_time, end_time, status) VALUES
(UUID(), @d10, @c_aiims, DATE_ADD(CURDATE(), INTERVAL 1 DAY) + INTERVAL 9 HOUR,  DATE_ADD(CURDATE(), INTERVAL 1 DAY) + INTERVAL 10 HOUR, 'AVAILABLE'),
(UUID(), @d10, @c_aiims, DATE_ADD(CURDATE(), INTERVAL 1 DAY) + INTERVAL 11 HOUR, DATE_ADD(CURDATE(), INTERVAL 1 DAY) + INTERVAL 12 HOUR, 'AVAILABLE'),
(UUID(), @d10, @c_aiims, DATE_ADD(CURDATE(), INTERVAL 3 DAY) + INTERVAL 9 HOUR,  DATE_ADD(CURDATE(), INTERVAL 3 DAY) + INTERVAL 10 HOUR, 'AVAILABLE');

-- Doctor 11 — Vinay Singh
INSERT INTO Appointment_Slots (slot_id, doctor_id, clinic_id, start_time, end_time, status) VALUES
(UUID(), @d11, @c_connaught, DATE_ADD(CURDATE(), INTERVAL 2 DAY) + INTERVAL 12 HOUR, DATE_ADD(CURDATE(), INTERVAL 2 DAY) + INTERVAL 13 HOUR, 'AVAILABLE'),
(UUID(), @d11, @c_connaught, DATE_ADD(CURDATE(), INTERVAL 2 DAY) + INTERVAL 16 HOUR, DATE_ADD(CURDATE(), INTERVAL 2 DAY) + INTERVAL 17 HOUR, 'AVAILABLE');

-- Doctor 12 — Prachi Gupta (ENT)
INSERT INTO Appointment_Slots (slot_id, doctor_id, clinic_id, start_time, end_time, status) VALUES
(UUID(), @d12, @c_dwarka, DATE_ADD(CURDATE(), INTERVAL 1 DAY) + INTERVAL 10 HOUR, DATE_ADD(CURDATE(), INTERVAL 1 DAY) + INTERVAL 11 HOUR, 'AVAILABLE'),
(UUID(), @d12, @c_dwarka, DATE_ADD(CURDATE(), INTERVAL 3 DAY) + INTERVAL 14 HOUR, DATE_ADD(CURDATE(), INTERVAL 3 DAY) + INTERVAL 15 HOUR, 'AVAILABLE');

-- Doctor 13 — Payal Gupta (Neurology)
INSERT INTO Appointment_Slots (slot_id, doctor_id, clinic_id, start_time, end_time, status) VALUES
(UUID(), @d13, @c_connaught, DATE_ADD(CURDATE(), INTERVAL 1 DAY) + INTERVAL 10 HOUR, DATE_ADD(CURDATE(), INTERVAL 1 DAY) + INTERVAL 11 HOUR, 'AVAILABLE'),
(UUID(), @d13, @c_connaught, DATE_ADD(CURDATE(), INTERVAL 2 DAY) + INTERVAL 12 HOUR, DATE_ADD(CURDATE(), INTERVAL 2 DAY) + INTERVAL 13 HOUR, 'AVAILABLE'),
(UUID(), @d13, @c_connaught, DATE_ADD(CURDATE(), INTERVAL 5 DAY) + INTERVAL 10 HOUR, DATE_ADD(CURDATE(), INTERVAL 5 DAY) + INTERVAL 11 HOUR, 'AVAILABLE');

-- Doctor 14 — Kavish Chouhan
INSERT INTO Appointment_Slots (slot_id, doctor_id, clinic_id, start_time, end_time, status) VALUES
(UUID(), @d14, @c_defcol, DATE_ADD(CURDATE(), INTERVAL 1 DAY) + INTERVAL 11 HOUR, DATE_ADD(CURDATE(), INTERVAL 1 DAY) + INTERVAL 12 HOUR, 'AVAILABLE'),
(UUID(), @d14, @c_defcol, DATE_ADD(CURDATE(), INTERVAL 2 DAY) + INTERVAL 15 HOUR, DATE_ADD(CURDATE(), INTERVAL 2 DAY) + INTERVAL 16 HOUR, 'AVAILABLE');

-- Doctor 15 — Ajay Kumar Singh (Ophthalmology)
INSERT INTO Appointment_Slots (slot_id, doctor_id, clinic_id, start_time, end_time, status) VALUES
(UUID(), @d15, @c_rohini, DATE_ADD(CURDATE(), INTERVAL 1 DAY) + INTERVAL 9 HOUR,  DATE_ADD(CURDATE(), INTERVAL 1 DAY) + INTERVAL 10 HOUR, 'AVAILABLE'),
(UUID(), @d15, @c_rohini, DATE_ADD(CURDATE(), INTERVAL 2 DAY) + INTERVAL 12 HOUR, DATE_ADD(CURDATE(), INTERVAL 2 DAY) + INTERVAL 13 HOUR, 'AVAILABLE'),
(UUID(), @d15, @c_rohini, DATE_ADD(CURDATE(), INTERVAL 4 DAY) + INTERVAL 9 HOUR,  DATE_ADD(CURDATE(), INTERVAL 4 DAY) + INTERVAL 10 HOUR, 'AVAILABLE');

-- ═══════════════════════════════════════════════════════════════
-- 7. SAMPLE BOOKED APPOINTMENTS
-- ═══════════════════════════════════════════════════════════════
-- First, create pre-booked slots
SET @booked_s1 = UUID();
SET @booked_s2 = UUID();
SET @booked_s3 = UUID();

INSERT INTO Appointment_Slots (slot_id, doctor_id, clinic_id, start_time, end_time, status) VALUES
(@booked_s1, @d1, @c_vasant, DATE_ADD(CURDATE(), INTERVAL 2 DAY) + INTERVAL 9 HOUR, DATE_ADD(CURDATE(), INTERVAL 2 DAY) + INTERVAL 10 HOUR, 'BOOKED'),
(@booked_s2, @d8, @c_aiims,  DATE_ADD(CURDATE(), INTERVAL 2 DAY) + INTERVAL 8 HOUR, DATE_ADD(CURDATE(), INTERVAL 2 DAY) + INTERVAL 9 HOUR,  'BOOKED'),
(@booked_s3, @d9, @c_dwarka, DATE_ADD(CURDATE(), INTERVAL 3 DAY) + INTERVAL 9 HOUR, DATE_ADD(CURDATE(), INTERVAL 3 DAY) + INTERVAL 10 HOUR, 'BOOKED');

INSERT INTO Appointments (appointment_id, patient_id, slot_id, status, symptoms, test_reports) VALUES
(UUID(), @p1, @booked_s1, 'SCHEDULED', 'Persistent acne and dry patches on cheeks for 2 weeks', NULL),
(UUID(), @p2, @booked_s2, 'SCHEDULED', 'Knee pain after running, swelling in left knee', 'https://drive.google.com/file/d/knee-xray-jatin'),
(UUID(), @p3, @booked_s3, 'SCHEDULED', 'Irregular periods and lower abdominal cramps', NULL);

-- ═══════════════════════════════════════════════════════════════
-- 8. COMPLETED APPOINTMENT + REVIEWS (to test rating trigger)
-- ═══════════════════════════════════════════════════════════════
SET @completed_s1 = UUID();
SET @completed_a1 = UUID();

INSERT INTO Appointment_Slots (slot_id, doctor_id, clinic_id, start_time, end_time, status) VALUES
(@completed_s1, @d8, @c_aiims, DATE_SUB(CURDATE(), INTERVAL 3 DAY) + INTERVAL 9 HOUR, DATE_SUB(CURDATE(), INTERVAL 3 DAY) + INTERVAL 10 HOUR, 'BOOKED');

INSERT INTO Appointments (appointment_id, patient_id, slot_id, status, symptoms) VALUES
(@completed_a1, @p1, @completed_s1, 'COMPLETED', 'Shoulder pain and restricted arm movement');

INSERT INTO Reviews (appointment_id, patient_id, doctor_id, rating, comment) VALUES
(@completed_a1, @p1, @d8, 5, 'Dr. Nagpal is exceptionally skilled. My shoulder feels so much better after treatment. Highly recommended for any orthopedic issues!');

COMMIT;
-- EOF
