package com.carebridge.appointment.dto;

import jakarta.validation.constraints.FutureOrPresent;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;

public record RescheduleRequest(
        @NotNull(message = "New appointment date is required")
        @FutureOrPresent(message = "Appointment date cannot be in the past")
        LocalDate appointmentDate,

        @NotBlank(message = "New time slot is required")
        @Size(max = 20)
        String timeSlot,

        @Size(max = 1000)
        String notes
) {}
