DELIMITER //

CREATE PROCEDURE sp_book_appointment (
    IN p_patient_id CHAR(36),
    IN p_slot_id CHAR(36),
    OUT p_appointment_id CHAR(36),
    OUT p_status_code INT,
    OUT p_message VARCHAR(255)
)
BEGIN
    DECLARE v_slot_status ENUM('AVAILABLE', 'BOOKED', 'CANCELLED');
    
    -- Exception handling block
    DECLARE EXIT HANDLER FOR SQLEXCEPTION 
    BEGIN
        ROLLBACK;
        SET p_status_code = 500;
        SET p_message = 'Internal server error during booking transaction.';
    END;

    -- Start explicit transaction
    START TRANSACTION;
    
    -- 1. Pessimistic Lock on the slot
    -- This locks the row in Appointment_Slots exclusively until COMMIT/ROLLBACK
    SELECT status INTO v_slot_status 
    FROM Appointment_Slots 
    WHERE slot_id = p_slot_id 
    FOR UPDATE;
    
    IF v_slot_status IS NULL THEN
        ROLLBACK;
        SET p_status_code = 404;
        SET p_message = 'Slot not found.';
    ELSEIF v_slot_status != 'AVAILABLE' THEN
        ROLLBACK;
        SET p_status_code = 409; -- Conflict
        SET p_message = CONCAT('Slot is no longer available. Current status: ', v_slot_status);
    ELSE
        -- 2. Mark slot as booked
        UPDATE Appointment_Slots 
        SET status = 'BOOKED', version = version + 1 
        WHERE slot_id = p_slot_id;
        
        -- 3. Create appointment record
        SET p_appointment_id = UUID();
        INSERT INTO Appointments (appointment_id, patient_id, slot_id, status)
        VALUES (p_appointment_id, p_patient_id, p_slot_id, 'SCHEDULED');
        
        COMMIT;
        SET p_status_code = 200;
        SET p_message = 'Booking successful.';
    END IF;

END //

DELIMITER ;
