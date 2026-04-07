DELIMITER //

CREATE TRIGGER trg_after_review_insert
AFTER INSERT ON Reviews
FOR EACH ROW
BEGIN
    DECLARE new_avg DECIMAL(3, 2);
    DECLARE new_count INT;
    
    -- Recalculate average and count for the specific doctor
    SELECT COALESCE(AVG(rating), 0), COUNT(rating)
    INTO new_avg, new_count
    FROM Reviews
    WHERE doctor_id = NEW.doctor_id;
    
    -- Update the Doctors table
    UPDATE Doctors
    SET avg_rating = new_avg,
        review_count = new_count
    WHERE doctor_id = NEW.doctor_id;
END //

CREATE TRIGGER trg_after_review_update
AFTER UPDATE ON Reviews
FOR EACH ROW
BEGIN
    DECLARE new_avg DECIMAL(3, 2);
    
    IF OLD.rating != NEW.rating THEN
        SELECT COALESCE(AVG(rating), 0) INTO new_avg
        FROM Reviews
        WHERE doctor_id = NEW.doctor_id;
        
        UPDATE Doctors SET avg_rating = new_avg WHERE doctor_id = NEW.doctor_id;
    END IF;
END //

DELIMITER ;
