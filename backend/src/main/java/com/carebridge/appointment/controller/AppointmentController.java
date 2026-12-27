package com.carebridge.appointment.controller;

import com.carebridge.appointment.dto.CreateAppointmentRequest;
import com.carebridge.appointment.dto.RescheduleRequest;
import com.carebridge.appointment.dto.UpdateStatusRequest;
import com.carebridge.appointment.model.Appointment;
import com.carebridge.appointment.model.AppointmentStatus;
import com.carebridge.appointment.service.AppointmentService;
import jakarta.validation.Valid;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/appointments")
public class AppointmentController {

    private final AppointmentService appointmentService;

    public AppointmentController(AppointmentService appointmentService) {
        this.appointmentService = appointmentService;
    }

    @GetMapping
    public List<Appointment> getAppointments(
            @RequestParam(required = false) Long patientId,
            @RequestParam(required = false) Long doctorId,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date,
            @RequestParam(required = false) AppointmentStatus status
    ) {
        return appointmentService.getAppointments(patientId, doctorId, date, status);
    }

    @GetMapping("/{id}")
    public Appointment getAppointment(@PathVariable Long id) {
        return appointmentService.getById(id);
    }

    @PostMapping
    public ResponseEntity<Appointment> createAppointment(@Valid @RequestBody CreateAppointmentRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(appointmentService.bookAppointment(request));
    }

    @PatchMapping("/{id}/status")
    public Appointment updateStatus(@PathVariable Long id, @Valid @RequestBody UpdateStatusRequest request) {
        return appointmentService.updateStatus(id, request.status());
    }

    @PutMapping("/{id}/reschedule")
    public Appointment reschedule(@PathVariable Long id, @Valid @RequestBody RescheduleRequest request) {
        return appointmentService.reschedule(id, request);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteAppointment(
            @PathVariable Long id,
            @RequestParam(defaultValue = "false") boolean hard
    ) {
        Appointment result = appointmentService.cancelOrDelete(id, hard);
        if (hard) {
            return ResponseEntity.ok(Map.of("message", "Appointment permanently deleted", "id", id));
        }
        return ResponseEntity.ok(result);
    }
}
