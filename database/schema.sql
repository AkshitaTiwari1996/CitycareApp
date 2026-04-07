-- Create database
CREATE DATABASE IF NOT EXISTS citycare;
USE citycare;

-- 1. Users Table (Core Auth & Roles)
CREATE TABLE Users (
    user_id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role ENUM('PATIENT', 'DOCTOR', 'ADMIN') NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    is_active BOOLEAN DEFAULT TRUE,
    
    INDEX idx_user_email (email),
    INDEX idx_user_role (role)
);

-- 2. Patients Table
CREATE TABLE Patients (
    patient_id CHAR(36) PRIMARY KEY,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    phone VARCHAR(20) UNIQUE,
    date_of_birth DATE,
    gender ENUM('MALE', 'FEMALE', 'OTHER', 'PREFER_NOT_TO_SAY'),
    
    FOREIGN KEY (patient_id) REFERENCES Users(user_id) ON DELETE CASCADE
);

-- 3. Doctors Table
CREATE TABLE Doctors (
    doctor_id CHAR(36) PRIMARY KEY,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    specialty VARCHAR(100) NOT NULL,
    license_number VARCHAR(100) UNIQUE NOT NULL,
    years_of_experience INT CHECK (years_of_experience >= 0),
    avg_rating DECIMAL(3, 2) DEFAULT 0.00 CHECK (avg_rating >= 0 AND avg_rating <= 5),
    review_count INT DEFAULT 0 CHECK (review_count >= 0),
    bio TEXT,
    is_profile_completed BOOLEAN DEFAULT FALSE,
    pre_requirements TEXT,
    
    FOREIGN KEY (doctor_id) REFERENCES Users(user_id) ON DELETE CASCADE,
    INDEX idx_doctor_specialty (specialty),
    INDEX idx_doctor_rating (avg_rating)
);

-- 4. Clinics Table
CREATE TABLE Clinics (
    clinic_id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
    name VARCHAR(255) NOT NULL,
    address_line_1 VARCHAR(255) NOT NULL,
    address_line_2 VARCHAR(255),
    city VARCHAR(100) NOT NULL,
    state VARCHAR(100) NOT NULL,
    zip_code VARCHAR(20) NOT NULL,
    location POINT NOT NULL SRID 4326, -- Spatial column for proximity search (Longitude, Latitude)
    contact_phone VARCHAR(20),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    SPATIAL INDEX sp_idx_clinic_location (location)
);

-- 5. Doctor_Clinics (Many-to-Many Relationship)
CREATE TABLE Doctor_Clinics (
    doctor_id CHAR(36) NOT NULL,
    clinic_id CHAR(36) NOT NULL,
    consultation_fee DECIMAL(10, 2) NOT NULL CHECK (consultation_fee >= 0),
    operating_hours JSON, -- Example: {"monday": {"start": "09:00", "end": "17:00"}}
    
    PRIMARY KEY (doctor_id, clinic_id),
    FOREIGN KEY (doctor_id) REFERENCES Doctors(doctor_id) ON DELETE CASCADE,
    FOREIGN KEY (clinic_id) REFERENCES Clinics(clinic_id) ON DELETE CASCADE
);

-- 6. Appointment_Slots
-- Represents available chunks of time for a specific doctor at a specific clinic.
CREATE TABLE Appointment_Slots (
    slot_id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
    doctor_id CHAR(36) NOT NULL,
    clinic_id CHAR(36) NOT NULL,
    start_time DATETIME NOT NULL,
    end_time DATETIME NOT NULL,
    status ENUM('AVAILABLE', 'BOOKED', 'CANCELLED') DEFAULT 'AVAILABLE',
    version INT DEFAULT 1, -- Optimistic locking fallback/audit, though pessimistic locking used primary
    
    FOREIGN KEY (doctor_id) REFERENCES Doctors(doctor_id) ON DELETE CASCADE,
    FOREIGN KEY (clinic_id) REFERENCES Clinics(clinic_id) ON DELETE CASCADE,
    UNIQUE KEY uniq_slot (doctor_id, start_time), -- Prevent duplicate slots for same doctor
    INDEX idx_slot_status_time (doctor_id, status, start_time)
);

-- 7. Appointments
CREATE TABLE Appointments (
    appointment_id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
    patient_id CHAR(36) NOT NULL,
    slot_id CHAR(36) NOT NULL UNIQUE, -- 1:1 mapping to a slot
    booking_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    status ENUM('SCHEDULED', 'COMPLETED', 'CANCELLED_BY_PATIENT', 'CANCELLED_BY_DOCTOR') DEFAULT 'SCHEDULED',
    notes TEXT,
    symptoms TEXT,
    test_reports TEXT,
    
    FOREIGN KEY (patient_id) REFERENCES Patients(patient_id),
    FOREIGN KEY (slot_id) REFERENCES Appointment_Slots(slot_id)
);

-- 8. Reviews
CREATE TABLE Reviews (
    review_id CHAR(36) PRIMARY KEY DEFAULT (UUID()),
    appointment_id CHAR(36) NOT NULL UNIQUE, -- One review per completed appointment
    patient_id CHAR(36) NOT NULL,
    doctor_id CHAR(36) NOT NULL,
    rating INT NOT NULL CHECK (rating BETWEEN 1 AND 5),
    comment TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    FOREIGN KEY (appointment_id) REFERENCES Appointments(appointment_id),
    FOREIGN KEY (patient_id) REFERENCES Patients(patient_id),
    FOREIGN KEY (doctor_id) REFERENCES Doctors(doctor_id)
);
