package com.carebridge.appointment.service;

import com.carebridge.appointment.dto.CreateAppointmentRequest;
import com.carebridge.appointment.dto.RescheduleRequest;
import com.carebridge.appointment.exception.BadRequestException;
import com.carebridge.appointment.exception.ResourceNotFoundException;
import com.carebridge.appointment.exception.SlotConflictException;
import com.carebridge.appointment.model.Appointment;
import com.carebridge.appointment.model.AppointmentStatus;
import com.carebridge.appointment.model.Doctor;
import com.carebridge.appointment.model.User;
import com.carebridge.appointment.repository.AppointmentRepository;
import com.carebridge.appointment.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.format.TextStyle;
import java.util.List;
import java.util.Locale;
import java.util.stream.Collectors;

@Service
public class AppointmentService {

    private final AppointmentRepository appointmentRepository;
    private final UserRepository userRepository;
    private final DoctorService doctorService;

    public AppointmentService(AppointmentRepository appointmentRepository,
                              UserRepository userRepository,
                              DoctorService doctorService) {
        this.appointmentRepository = appointmentRepository;
        this.userRepository = userRepository;
        this.doctorService = doctorService;
    }

    public List<Appointment> getAppointments(Long patientId, Long doctorId, LocalDate date, AppointmentStatus status) {
        List<Appointment> base;
        if (patientId != null) {
            base = appointmentRepository.findByPatientIdOrderByAppointmentDateDescTimeSlotAsc(patientId);
        } else if (doctorId != null) {
            base = appointmentRepository.findByDoctorIdOrderByAppointmentDateDescTimeSlotAsc(doctorId);
        } else if (date != null) {
            base = appointmentRepository.findByAppointmentDateOrderByTimeSlotAsc(date);
        } else {
            base = appointmentRepository.findAllByOrderByAppointmentDateDescCreatedAtDesc();
        }

        return base.stream()
                .filter(a -> doctorId == null || a.getDoctor().getId().equals(doctorId))
                .filter(a -> patientId == null || a.getPatient().getId().equals(patientId))
                .filter(a -> date == null || a.getAppointmentDate().equals(date))
                .filter(a -> status == null || a.getStatus() == status)
                .collect(Collectors.toList());
    }

    public Appointment getById(Long id) {
        return appointmentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Appointment not found with id: " + id));
    }

    @Transactional
    public Appointment bookAppointment(CreateAppointmentRequest req) {
        User patient = userRepository.findById(req.patientId())
                .orElseThrow(() -> new ResourceNotFoundException("Patient not found with id: " + req.patientId()));
        Doctor doctor = doctorService.getDoctorById(req.doctorId());

        if (appointmentRepository.existsByPatientIdAndDoctorIdAndAppointmentDateAndStatusNot(
                patient.getId(), doctor.getId(), req.appointmentDate(), AppointmentStatus.CANCELLED)) {
            throw new SlotConflictException(
                    "You have already booked " + doctor.getName() + " on " + req.appointmentDate() + ". Only one booking per day is allowed for the same doctor."
            );
        }

        String normalizedSlot = req.timeSlot().trim().toUpperCase();
        validateDayAndSlotAvailability(doctor, req.appointmentDate(), normalizedSlot, null);

        Appointment appointment = new Appointment(
                patient,
                doctor,
                req.appointmentDate(),
                normalizedSlot,
                AppointmentStatus.CONFIRMED,
                req.notes() == null ? "" : req.notes().trim()
        );
        return appointmentRepository.save(appointment);
    }

    @Transactional
    public Appointment updateStatus(Long id, AppointmentStatus newStatus) {
        Appointment appointment = getById(id);

        // If re-activating a cancelled slot, verify it hasn't been taken in the meantime
        if (appointment.getStatus() == AppointmentStatus.CANCELLED && newStatus != AppointmentStatus.CANCELLED) {
            boolean conflict = appointmentRepository.existsByDoctorIdAndAppointmentDateAndTimeSlotAndStatusNotAndIdNot(
                    appointment.getDoctor().getId(),
                    appointment.getAppointmentDate(),
                    appointment.getTimeSlot(),
                    AppointmentStatus.CANCELLED,
                    appointment.getId()
            );
            if (conflict) {
                throw new SlotConflictException("Cannot restore appointment: this time slot has already been booked by another patient.");
            }
        }

        appointment.setStatus(newStatus);
        return appointmentRepository.save(appointment);
    }

    @Transactional
    public Appointment reschedule(Long id, RescheduleRequest req) {
        Appointment appointment = getById(id);
        if (appointment.getStatus() == AppointmentStatus.COMPLETED) {
            throw new BadRequestException("Completed appointments cannot be rescheduled.");
        }

        if (appointmentRepository.existsByPatientIdAndDoctorIdAndAppointmentDateAndStatusNotAndIdNot(
                appointment.getPatient().getId(), appointment.getDoctor().getId(), req.appointmentDate(), AppointmentStatus.CANCELLED, appointment.getId())) {
            throw new SlotConflictException(
                    "You have already booked " + appointment.getDoctor().getName() + " on " + req.appointmentDate() + ". Only one booking per day is allowed for the same doctor."
            );
        }

        String normalizedSlot = req.timeSlot().trim().toUpperCase();
        validateDayAndSlotAvailability(appointment.getDoctor(), req.appointmentDate(), normalizedSlot, appointment.getId());

        appointment.setAppointmentDate(req.appointmentDate());
        appointment.setTimeSlot(normalizedSlot);
        appointment.setStatus(AppointmentStatus.CONFIRMED);
        if (req.notes() != null) {
            appointment.setNotes(req.notes().trim());
        }
        return appointmentRepository.save(appointment);
    }

    @Transactional
    public Appointment cancelOrDelete(Long id, boolean hardDelete) {
        Appointment appointment = getById(id);
        if (hardDelete) {
            appointmentRepository.delete(appointment);
            return appointment;
        }
        appointment.setStatus(AppointmentStatus.CANCELLED);
        return appointmentRepository.save(appointment);
    }

    private void validateDayAndSlotAvailability(Doctor doctor, LocalDate date, String timeSlot, Long excludeId) {
        String shortDay = date.getDayOfWeek().getDisplayName(TextStyle.SHORT, Locale.ENGLISH).toUpperCase();
        if (!doctorService.isDoctorAvailableOnDay(doctor, shortDay)) {
            throw new BadRequestException(
                    doctor.getName() + " is not available on " + date.getDayOfWeek().getDisplayName(TextStyle.FULL, Locale.ENGLISH)
                            + ". Available days: " + doctor.getAvailableDays()
            );
        }

        boolean alreadyBooked = excludeId == null
                ? appointmentRepository.existsByDoctorIdAndAppointmentDateAndTimeSlotAndStatusNot(
                        doctor.getId(), date, timeSlot, AppointmentStatus.CANCELLED)
                : appointmentRepository.existsByDoctorIdAndAppointmentDateAndTimeSlotAndStatusNotAndIdNot(
                        doctor.getId(), date, timeSlot, AppointmentStatus.CANCELLED, excludeId);

        if (alreadyBooked) {
            throw new SlotConflictException(
                    "The selected slot (" + timeSlot + " on " + date + ") is already booked for " + doctor.getName() + ". Please pick another slot."
            );
        }
    }
}
