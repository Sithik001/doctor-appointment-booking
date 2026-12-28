package com.carebridge.appointment.repository;

import com.carebridge.appointment.model.Appointment;
import com.carebridge.appointment.model.AppointmentStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.util.List;

public interface AppointmentRepository extends JpaRepository<Appointment, Long> {

    List<Appointment> findByDoctorIdAndAppointmentDateAndStatusNot(
            Long doctorId, LocalDate appointmentDate, AppointmentStatus status);

    boolean existsByDoctorIdAndAppointmentDateAndTimeSlotAndStatusNot(
            Long doctorId, LocalDate appointmentDate, String timeSlot, AppointmentStatus status);

    boolean existsByDoctorIdAndAppointmentDateAndTimeSlotAndStatusNotAndIdNot(
            Long doctorId, LocalDate appointmentDate, String timeSlot, AppointmentStatus status, Long id);

    boolean existsByPatientIdAndDoctorIdAndAppointmentDateAndStatusNot(
            Long patientId, Long doctorId, LocalDate appointmentDate, AppointmentStatus status);

    boolean existsByPatientIdAndDoctorIdAndAppointmentDateAndStatusNotAndIdNot(
            Long patientId, Long doctorId, LocalDate appointmentDate, AppointmentStatus status, Long id);

    List<Appointment> findByPatientIdOrderByAppointmentDateDescTimeSlotAsc(Long patientId);

    List<Appointment> findByDoctorIdOrderByAppointmentDateDescTimeSlotAsc(Long doctorId);

    List<Appointment> findByAppointmentDateOrderByTimeSlotAsc(LocalDate appointmentDate);

    List<Appointment> findAllByOrderByAppointmentDateDescCreatedAtDesc();

    long countByAppointmentDateAndStatusNot(LocalDate appointmentDate, AppointmentStatus status);

    long countByStatus(AppointmentStatus status);
}
