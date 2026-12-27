package com.carebridge.appointment.model;

import jakarta.persistence.*;
import jakarta.validation.constraints.*;
import java.math.BigDecimal;

@Entity
@Table(name = "doctors")
public class Doctor {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank(message = "Doctor name is required")
    @Size(max = 120)
    @Column(nullable = false, length = 120)
    private String name;

    @NotBlank(message = "Specialization is required")
    @Size(max = 100)
    @Column(nullable = false, length = 100)
    private String specialization;

    @NotNull(message = "Experience years is required")
    @Min(value = 0, message = "Experience years cannot be negative")
    @Max(value = 60, message = "Experience years must be realistic")
    @Column(name = "experience_years", nullable = false)
    private Integer experienceYears;

    @NotNull(message = "Consultation fee is required")
    @DecimalMin(value = "0.0", inclusive = false, message = "Consultation fee must be greater than 0")
    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal fee;

    @DecimalMin(value = "1.0")
    @DecimalMax(value = "5.0")
    @Column(nullable = false, precision = 3, scale = 2)
    private BigDecimal rating = BigDecimal.valueOf(4.8);

    @NotBlank(message = "Clinic name is required")
    @Size(max = 150)
    @Column(name = "clinic_name", nullable = false, length = 150)
    private String clinicName;

    @NotBlank(message = "Clinic address is required")
    @Size(max = 255)
    @Column(name = "clinic_address", nullable = false, length = 255)
    private String clinicAddress;

    @Size(max = 500)
    @Column(name = "photo_url", length = 500)
    private String photoUrl;

    @Size(max = 500)
    @Column(name = "clinic_photo_url", length = 500)
    private String clinicPhotoUrl;

    @Column(columnDefinition = "TEXT")
    private String bio;

    @NotBlank(message = "Available days are required")
    @Size(max = 100)
    @Column(name = "available_days", nullable = false, length = 100)
    private String availableDays; // e.g., "MON,TUE,WED,THU,FRI"

    public Doctor() {}

    public Doctor(String name, String specialization, Integer experienceYears, BigDecimal fee,
                  BigDecimal rating, String clinicName, String clinicAddress, String photoUrl,
                  String clinicPhotoUrl, String bio, String availableDays) {
        this.name = name;
        this.specialization = specialization;
        this.experienceYears = experienceYears;
        this.fee = fee;
        this.rating = rating;
        this.clinicName = clinicName;
        this.clinicAddress = clinicAddress;
        this.photoUrl = photoUrl;
        this.clinicPhotoUrl = clinicPhotoUrl;
        this.bio = bio;
        this.availableDays = availableDays;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getSpecialization() {
        return specialization;
    }

    public void setSpecialization(String specialization) {
        this.specialization = specialization;
    }

    public Integer getExperienceYears() {
        return experienceYears;
    }

    public void setExperienceYears(Integer experienceYears) {
        this.experienceYears = experienceYears;
    }

    public BigDecimal getFee() {
        return fee;
    }

    public void setFee(BigDecimal fee) {
        this.fee = fee;
    }

    public BigDecimal getRating() {
        return rating;
    }

    public void setRating(BigDecimal rating) {
        this.rating = rating;
    }

    public String getClinicName() {
        return clinicName;
    }

    public void setClinicName(String clinicName) {
        this.clinicName = clinicName;
    }

    public String getClinicAddress() {
        return clinicAddress;
    }

    public void setClinicAddress(String clinicAddress) {
        this.clinicAddress = clinicAddress;
    }

    public String getPhotoUrl() {
        return photoUrl;
    }

    public void setPhotoUrl(String photoUrl) {
        this.photoUrl = photoUrl;
    }

    public String getClinicPhotoUrl() {
        return clinicPhotoUrl;
    }

    public void setClinicPhotoUrl(String clinicPhotoUrl) {
        this.clinicPhotoUrl = clinicPhotoUrl;
    }

    public String getBio() {
        return bio;
    }

    public void setBio(String bio) {
        this.bio = bio;
    }

    public String getAvailableDays() {
        return availableDays;
    }

    public void setAvailableDays(String availableDays) {
        this.availableDays = availableDays;
    }
}
