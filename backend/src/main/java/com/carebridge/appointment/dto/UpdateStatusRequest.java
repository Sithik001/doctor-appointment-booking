package com.carebridge.appointment.dto;

import com.carebridge.appointment.model.AppointmentStatus;
import jakarta.validation.constraints.NotNull;

public record UpdateStatusRequest(
        @NotNull(message = "Appointment status is required")
        AppointmentStatus status
) {}
