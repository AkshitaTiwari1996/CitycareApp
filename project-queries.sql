-- CITYCARE DATABASE PROJECT QUERIES

-- 1. Simple Selection with Filtering
SELECT * FROM Doctors WHERE avg_rating >= 4.5;

-- 2. AND/OR Conditions
SELECT * FROM Patients WHERE gender = 'FEMALE' AND YEAR(date_of_birth) > 1990;

-- 3. Group By & Aggregate
SELECT state, COUNT(clinic_id) AS total_clinics FROM Clinics GROUP BY state;

-- 4. Inner Join across 3 tables (M:N relationship)
SELECT d.first_name, d.last_name, c.name, dc.consultation_fee 
FROM Doctors d 
INNER JOIN Doctor_Clinics dc ON d.doctor_id = dc.doctor_id 
INNER JOIN Clinics c ON dc.clinic_id = c.clinic_id;

-- 5. Subquery inside WHERE clause
SELECT d.first_name, d.specialty, dc.consultation_fee 
FROM Doctors d JOIN Doctor_Clinics dc ON d.doctor_id = dc.doctor_id 
WHERE dc.consultation_fee > (SELECT AVG(consultation_fee) FROM Doctor_Clinics);

-- 6. Spatial Geospatial Query (Sphere Distance calculation)
SELECT c.name, ST_Distance_Sphere(c.location, POINT(77.2090, 28.6139)) AS distance_m 
FROM Clinics c 
WHERE ST_Distance_Sphere(c.location, POINT(77.2090, 28.6139)) < 10000;

-- 7. LEFT JOIN (Find doctors having NULL/no reviews)
SELECT d.doctor_id, d.first_name 
FROM Doctors d 
LEFT JOIN Reviews r ON d.doctor_id = r.doctor_id 
WHERE r.review_id IS NULL;

-- 8. Having Clause with Aggregate
SELECT patient_id, COUNT(*) as visit_count 
FROM Appointments 
GROUP BY patient_id 
HAVING COUNT(*) > 2;

-- 9. Correlated Subquery (Doctors with available slots)
SELECT d.first_name, 
  (SELECT COUNT(slot_id) FROM Appointment_Slots s WHERE s.doctor_id = d.doctor_id AND s.status = 'AVAILABLE') AS available_slots 
FROM Doctors d;

-- 10. Date/Time Operations
SELECT COUNT(*) AS active_appointments 
FROM Appointments 
WHERE booking_time >= DATE_SUB(Now(), INTERVAL 30 DAY);

-- 11. Multi-Join View Mapping
SELECT a.appointment_id, p.first_name AS patient, d.first_name AS doctor, a.status 
FROM Appointments a 
JOIN Patients p ON a.patient_id = p.patient_id 
JOIN Appointment_Slots s ON a.slot_id = s.slot_id 
JOIN Doctors d ON s.doctor_id = d.doctor_id 
WHERE a.status = 'SCHEDULED';

-- 12. Aggregate Group By Specialty
SELECT specialty, SUM(review_count) as total_reviews 
FROM Doctors 
GROUP BY specialty ORDER BY total_reviews DESC;

-- 13. Data Update
UPDATE Appointment_Slots SET status = 'CANCELLED' WHERE slot_id = 'slot-432' AND status = 'AVAILABLE';

-- 14. Data Deletion (Data Pruning)
DELETE FROM Reviews WHERE rating < 2 AND created_at < DATE_SUB(NOW(), INTERVAL 1 YEAR);

-- 15. Limits and Order By
SELECT name, city FROM Clinics ORDER BY created_at DESC LIMIT 5;

-- 16. Subquery (IN clause)
SELECT first_name, last_name FROM Patients WHERE patient_id IN 
(SELECT patient_id FROM Appointments WHERE status = 'CANCELLED_BY_PATIENT');

-- 17. Group By with Multiple Aggregation
SELECT c.clinic_id, COUNT(dc.doctor_id) AS doc_count, AVG(dc.consultation_fee) AS avg_fee 
FROM Clinics c 
JOIN Doctor_Clinics dc ON c.clinic_id = dc.clinic_id 
GROUP BY c.clinic_id ORDER BY doc_count DESC;

-- 18. Pattern Matching (LIKE)
SELECT name, address_line_1 FROM Clinics WHERE name LIKE '%Care%';

-- 19. Average Rating Validation
SELECT specialty, AVG(avg_rating) AS category_rating FROM Doctors GROUP BY specialty;

-- 20. Count Specific Status
SELECT status, COUNT(*) as status_count FROM Appointments GROUP BY status;

-- 21. Transaction Example (Two-step Booking)
START TRANSACTION; 
UPDATE Appointment_Slots SET status = 'BOOKED' WHERE slot_id = '123'; 
INSERT INTO Appointments (patient_id, slot_id, status) VALUES ('456', '123', 'SCHEDULED'); 
COMMIT;

-- 22. Finding Max Fee per doctor
SELECT d.last_name, MAX(dc.consultation_fee) as max_fee 
FROM Doctors d JOIN Doctor_Clinics dc ON d.doctor_id = dc.doctor_id 
GROUP BY d.doctor_id;

-- 23. Filtering on NOT NULL Columns
SELECT a.symptoms, p.first_name FROM Appointments a 
INNER JOIN Patients p ON a.patient_id = p.patient_id 
WHERE a.symptoms IS NOT NULL;

-- 24. Concatenation
SELECT CONCAT(first_name, ' ', last_name) AS full_name, years_of_experience FROM Doctors;

-- 25. Joins combined with Limits
SELECT r.rating, r.comment, p.first_name FROM Reviews r 
JOIN Patients p ON r.patient_id = p.patient_id 
WHERE r.rating >= 4 LIMIT 10;
