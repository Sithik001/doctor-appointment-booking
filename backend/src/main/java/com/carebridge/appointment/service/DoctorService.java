package com.carebridge.appointment.service;

import com.carebridge.appointment.dto.DoctorSlotsResponse;
import com.carebridge.appointment.exception.ResourceNotFoundException;
import com.carebridge.appointment.model.Appointment;
import com.carebridge.appointment.model.AppointmentStatus;
import com.carebridge.appointment.model.Doctor;
import com.carebridge.appointment.repository.AppointmentRepository;
import com.carebridge.appointment.repository.DoctorRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.format.TextStyle;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class DoctorService {

    public static final List<String> DEFAULT_TIME_SLOTS = List.of(
            "09:00 AM", "09:30 AM", "10:00 AM", "10:30 AM",
            "11:00 AM", "11:30 AM", "02:00 PM", "02:30 PM",
            "03:00 PM", "03:30 PM", "04:00 PM", "04:30 PM"
    );

    private final DoctorRepository doctorRepository;
    private final AppointmentRepository appointmentRepository;

    public DoctorService(DoctorRepository doctorRepository, AppointmentRepository appointmentRepository) {
        this.doctorRepository = doctorRepository;
        this.appointmentRepository = appointmentRepository;
    }

    public List<Doctor> searchDoctors(String search, String specialization, BigDecimal minFee,
                                      BigDecimal maxFee, Boolean availableToday, String sortBy) {
        String todayCode = LocalDate.now().getDayOfWeek()
                .getDisplayName(TextStyle.SHORT, Locale.ENGLISH).toUpperCase();

        List<Doctor> doctors = doctorRepository.findAll().stream()
                .filter(d -> {
                    if (search != null && !search.isBlank()) {
                        String q = search.trim().toLowerCase();
                        boolean match = d.getName().toLowerCase().contains(q)
                                || d.getSpecialization().toLowerCase().contains(q)
                                || d.getClinicName().toLowerCase().contains(q)
                                || d.getClinicAddress().toLowerCase().contains(q);
                        if (!match) return false;
                    }
                    if (specialization != null && !specialization.isBlank()
                            && !specialization.equalsIgnoreCase("ALL")) {
                        if (!d.getSpecialization().equalsIgnoreCase(specialization.trim())) return false;
                    }
                    if (minFee != null && d.getFee().compareTo(minFee) < 0) return false;
                    if (maxFee != null && d.getFee().compareTo(maxFee) > 0) return false;
                    if (Boolean.TRUE.equals(availableToday)) {
                        if (!isDoctorAvailableOnDay(d, todayCode)) return false;
                    }
                    return true;
                })
                .collect(Collectors.toList());

        Comparator<Doctor> comparator = switch (sortBy == null ? "rating" : sortBy.toLowerCase()) {
            case "fee_asc" -> Comparator.comparing(Doctor::getFee);
            case "fee_desc" -> Comparator.comparing(Doctor::getFee).reversed();
            case "experience" -> Comparator.comparing(Doctor::getExperienceYears).reversed();
            case "name" -> Comparator.comparing(Doctor::getName);
            default -> Comparator.comparing(Doctor::getRating, Comparator.reverseOrder())
                    .thenComparing(Doctor::getExperienceYears, Comparator.reverseOrder());
        };

        doctors.sort(comparator);
        return doctors;
    }

    public Doctor getDoctorById(Long id) {
        return doctorRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Doctor not found with id: " + id));
    }

    public List<Map<String, Object>> getSpecializationsWithCounts() {
        Map<String, Long> counts = doctorRepository.findAll().stream()
                .collect(Collectors.groupingBy(Doctor::getSpecialization, TreeMap::new, Collectors.counting()));
        List<Map<String, Object>> result = new ArrayList<>();
        counts.forEach((spec, count) -> {
            Map<String, Object> item = new LinkedHashMap<>();
            item.put("name", spec);
            item.put("count", count);
            result.add(item);
        });
        return result;
    }

    public DoctorSlotsResponse getDoctorSlots(Long doctorId, LocalDate date) {
        Doctor doctor = getDoctorById(doctorId);
        DayOfWeek dow = date.getDayOfWeek();
        String shortDay = dow.getDisplayName(TextStyle.SHORT, Locale.ENGLISH).toUpperCase();
        boolean dayAvailable = isDoctorAvailableOnDay(doctor, shortDay) && !date.isBefore(LocalDate.now());

        Set<String> bookedSlots = appointmentRepository
                .findByDoctorIdAndAppointmentDateAndStatusNot(doctorId, date, AppointmentStatus.CANCELLED)
                .stream()
                .map(Appointment::getTimeSlot)
                .collect(Collectors.toSet());

        List<DoctorSlotsResponse.SlotItem> slotItems = DEFAULT_TIME_SLOTS.stream()
                .map(slot -> {
                    boolean booked = bookedSlots.contains(slot);
                    return new DoctorSlotsResponse.SlotItem(slot, booked, dayAvailable && !booked);
                })
                .toList();

        return new DoctorSlotsResponse(
                doctorId,
                date.toString(),
                shortDay,
                dayAvailable,
                slotItems
        );
    }

    @Transactional
    public Doctor createDoctor(Doctor doctor) {
        doctor.setId(null);
        doctor.setAvailableDays(normalizeAvailableDays(doctor.getAvailableDays()));
        if (doctor.getRating() == null) {
            doctor.setRating(BigDecimal.valueOf(4.8));
        }
        return doctorRepository.save(doctor);
    }

    @Transactional
    public Doctor updateDoctor(Long id, Doctor updated) {
        Doctor existing = getDoctorById(id);
        existing.setName(updated.getName());
        existing.setSpecialization(updated.getSpecialization());
        existing.setExperienceYears(updated.getExperienceYears());
        existing.setFee(updated.getFee());
        if (updated.getRating() != null) {
            existing.setRating(updated.getRating());
        }
        existing.setClinicName(updated.getClinicName());
        existing.setClinicAddress(updated.getClinicAddress());
        existing.setPhotoUrl(updated.getPhotoUrl());
        existing.setClinicPhotoUrl(updated.getClinicPhotoUrl());
        existing.setBio(updated.getBio());
        existing.setAvailableDays(normalizeAvailableDays(updated.getAvailableDays()));
        return doctorRepository.save(existing);
    }

    @Transactional
    public void deleteDoctor(Long id) {
        Doctor existing = getDoctorById(id);
        doctorRepository.delete(existing);
    }

    public boolean isDoctorAvailableOnDay(Doctor doctor, String shortDayUpper) {
        if (doctor.getAvailableDays() == null || doctor.getAvailableDays().isBlank()) return false;
        return Arrays.stream(doctor.getAvailableDays().split(","))
                .map(String::trim)
                .map(String::toUpperCase)
                .anyMatch(d -> d.equals(shortDayUpper));
    }

    private String normalizeAvailableDays(String raw) {
        if (raw == null || raw.isBlank()) return "MON,TUE,WED,THU,FRI";
        return Arrays.stream(raw.split(","))
                .map(String::trim)
                .map(String::toUpperCase)
                .filter(s -> !s.isBlank())
                .distinct()
                .collect(Collectors.joining(","));
    }
}
