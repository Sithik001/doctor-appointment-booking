package com.carebridge.appointment;

import com.carebridge.appointment.dto.CreateAppointmentRequest;
import com.carebridge.appointment.exception.SlotConflictException;
import com.carebridge.appointment.model.Doctor;
import com.carebridge.appointment.model.Role;
import com.carebridge.appointment.model.User;
import com.carebridge.appointment.repository.DoctorRepository;
import com.carebridge.appointment.repository.UserRepository;
import com.carebridge.appointment.service.AppointmentService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;

import java.time.DayOfWeek;
import java.time.LocalDate;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest
@ActiveProfiles("dev")
class DoctorAppointmentApplicationTests {

    @Autowired
    private AppointmentService appointmentService;

    @Autowired
    private DoctorRepository doctorRepository;

    @Autowired
    private UserRepository userRepository;

    @Test
    void contextLoadsAndPreventsDoubleBooking() {
        Doctor doctor = doctorRepository.findAll().stream()
                .filter(d -> d.getAvailableDays().contains("MON"))
                .findFirst()
                .orElseThrow();
        User patient = userRepository.findByRole(Role.PATIENT).get(0);

        LocalDate nextMonday = LocalDate.now().plusDays(1);
        while (nextMonday.getDayOfWeek() != DayOfWeek.MONDAY) {
            nextMonday = nextMonday.plusDays(1);
        }

        CreateAppointmentRequest req = new CreateAppointmentRequest(
                patient.getId(), doctor.getId(), nextMonday, "04:00 PM", "Test visit"
        );

        var first = appointmentService.bookAppointment(req);
        assertNotNull(first.getId());

        assertThrows(SlotConflictException.class, () -> appointmentService.bookAppointment(req));

        // Cancelling frees the slot for re-booking
        appointmentService.cancelOrDelete(first.getId(), false);
        var rebooked = appointmentService.bookAppointment(req);
        assertNotNull(rebooked.getId());
    }
}
