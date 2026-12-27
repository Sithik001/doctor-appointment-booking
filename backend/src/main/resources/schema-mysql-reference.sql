-- Reference MySQL 8.0+ Schema for CareBridge Online Doctor Appointment System
-- Hibernate (spring.jpa.hibernate.ddl-auto=update) creates these tables automatically.
-- Run this manually if you prefer explicit DDL + DB-level active slot uniqueness.

CREATE DATABASE IF NOT EXISTS doctor_appointment_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE doctor_appointment_db;

CREATE TABLE IF NOT EXISTS users (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  role ENUM('PATIENT', 'DOCTOR', 'ADMIN') NOT NULL DEFAULT 'PATIENT',
  phone VARCHAR(30)
);

CREATE TABLE IF NOT EXISTS doctors (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  specialization VARCHAR(100) NOT NULL,
  experience_years INT NOT NULL,
  fee DECIMAL(10, 2) NOT NULL,
  rating DECIMAL(3, 2) NOT NULL DEFAULT 4.80,
  clinic_name VARCHAR(150) NOT NULL,
  clinic_address VARCHAR(255) NOT NULL,
  photo_url VARCHAR(500),
  clinic_photo_url VARCHAR(500),
  bio TEXT,
  available_days VARCHAR(100) NOT NULL
);

CREATE TABLE IF NOT EXISTS appointments (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  patient_id BIGINT NOT NULL,
  doctor_id BIGINT NOT NULL,
  appointment_date DATE NOT NULL,
  time_slot VARCHAR(20) NOT NULL,
  status ENUM('PENDING', 'CONFIRMED', 'COMPLETED', 'CANCELLED') NOT NULL DEFAULT 'PENDING',
  notes TEXT,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_appointment_patient FOREIGN KEY (patient_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_appointment_doctor FOREIGN KEY (doctor_id) REFERENCES doctors(id) ON DELETE CASCADE,
  -- Optional MySQL generated column enforcing unique active booking (status != CANCELLED)
  active_slot_key VARCHAR(120) GENERATED ALWAYS AS (
    IF(status <> 'CANCELLED', CONCAT(doctor_id, '#', appointment_date, '#', time_slot), NULL)
  ) STORED,
  UNIQUE KEY uq_active_doctor_slot (active_slot_key)
);
