package com.carebridge.appointment.controller;

import com.carebridge.appointment.model.Appointment;
import com.carebridge.appointment.model.AppointmentStatus;
import com.carebridge.appointment.repository.AppointmentRepository;
import com.carebridge.appointment.repository.DoctorRepository;
import com.carebridge.appointment.repository.UserRepository;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/dashboard")
public class DashboardController {

    private final DoctorRepository doctorRepository;
    private final AppointmentRepository appointmentRepository;
    private final UserRepository userRepository;

    public DashboardController(DoctorRepository doctorRepository,
                               AppointmentRepository appointmentRepository,
                               UserRepository userRepository) {
        this.doctorRepository = doctorRepository;
        this.appointmentRepository = appointmentRepository;
        this.userRepository = userRepository;
    }

    @GetMapping("/stats")
    public Map<String, Object> getStats() {
        List<Appointment> all = appointmentRepository.findAll();
        BigDecimal totalRevenue = all.stream()
                .filter(a -> a.getStatus() == AppointmentStatus.CONFIRMED || a.getStatus() == AppointmentStatus.COMPLETED)
                .map(a -> a.getDoctor().getFee())
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        Map<String, Object> stats = new LinkedHashMap<>();
        stats.put("totalDoctors", doctorRepository.count());
        stats.put("totalPatients", userRepository.count());
        stats.put("todayBookings", appointmentRepository.countByAppointmentDateAndStatusNot(LocalDate.now(), AppointmentStatus.CANCELLED));
        stats.put("totalAppointments", all.size());
        stats.put("pendingCount", appointmentRepository.countByStatus(AppointmentStatus.PENDING));
        stats.put("confirmedCount", appointmentRepository.countByStatus(AppointmentStatus.CONFIRMED));
        stats.put("completedCount", appointmentRepository.countByStatus(AppointmentStatus.COMPLETED));
        stats.put("cancelledCount", appointmentRepository.countByStatus(AppointmentStatus.CANCELLED));
        stats.put("totalRevenue", totalRevenue);
        return stats;
    }
}
