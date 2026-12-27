package com.carebridge.appointment.dto;

import java.util.List;

public record DoctorSlotsResponse(
        Long doctorId,
        String date,
        String dayOfWeek,
        boolean dayAvailable,
        List<SlotItem> slots
) {
    public record SlotItem(String timeSlot, boolean booked, boolean available) {}
}
