package com.carebridge.appointment.config;

import com.carebridge.appointment.model.*;
import com.carebridge.appointment.repository.AppointmentRepository;
import com.carebridge.appointment.repository.DoctorRepository;
import com.carebridge.appointment.repository.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@Component
public class DataSeeder implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(DataSeeder.class);

    private final UserRepository userRepository;
    private final DoctorRepository doctorRepository;
    private final AppointmentRepository appointmentRepository;
    private final BCryptPasswordEncoder passwordEncoder;

    public DataSeeder(UserRepository userRepository,
                      DoctorRepository doctorRepository,
                      AppointmentRepository appointmentRepository,
                      BCryptPasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.doctorRepository = doctorRepository;
        this.appointmentRepository = appointmentRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) {
        if (userRepository.count() == 0) {
            User patient = new User(
                    "Alex Morgan",
                    "alex.morgan@carebridge.com",
                    passwordEncoder.encode("patient123"),
                    Role.PATIENT,
                    "+1 (555) 234-8890"
            );
            User doctorUser = new User(
                    "Dr. Sarah Mitchell",
                    "sarah.mitchell@carebridge.com",
                    passwordEncoder.encode("doctor123"),
                    Role.DOCTOR,
                    "+1 (555) 412-7788"
            );
            List<User> seedUsers = new java.util.ArrayList<>(List.of(patient, doctorUser));
            String adminPass = System.getenv("ADMIN_PASSWORD");
            if (adminPass != null && !adminPass.isBlank()) {
                seedUsers.add(new User(
                        "Sithik (Admin)",
                        "sithikraj001@gmail.com",
                        passwordEncoder.encode(adminPass),
                        Role.ADMIN,
                        ""
                ));
            }
            userRepository.saveAll(seedUsers);
            log.info("Seeded {} initial users.", seedUsers.size());
        }

        if (doctorRepository.count() == 0) {
            List<Doctor> doctors = List.of(
                    new Doctor(
                            "Dr. Sarah Mitchell",
                            "Cardiology",
                            14,
                            BigDecimal.valueOf(180),
                            BigDecimal.valueOf(4.9),
                            "HeartCare Medical Center",
                            "420 Lexington Ave, Suite 300, Downtown",
                            "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=600&q=80",
                            "https://images.unsplash.com/photo-1519494140681-8b17d830a3e9?auto=format&fit=crop&w=900&q=80",
                            "Board-certified interventional cardiologist specializing in preventive heart health, echocardiography, arrhythmia management, and compassionate long-term cardiac care.",
                            "MON,TUE,WED,THU,FRI"
                    ),
                    new Doctor(
                            "Dr. James Carter",
                            "Neurology",
                            16,
                            BigDecimal.valueOf(210),
                            BigDecimal.valueOf(4.9),
                            "NeuroSpine Specialty Clinic",
                            "185 Harbor Blvd, Wing B, Westside",
                            "https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?auto=format&fit=crop&w=600&q=80",
                            "https://images.unsplash.com/photo-1559757148-5c350d0d3c56?auto=format&fit=crop&w=900&q=80",
                            "Senior neurologist focused on migraine therapeutics, memory disorders, neuromuscular rehabilitation, and diagnostic neuroimaging interpretation with over 16 years of clinical leadership.",
                            "MON,TUE,WED,THU,SAT"
                    ),
                    new Doctor(
                            "Dr. Priya Sharma",
                            "Pediatrics",
                            11,
                            BigDecimal.valueOf(120),
                            BigDecimal.valueOf(4.8),
                            "BrightSteps Children's Clinic",
                            "74 Maple Street, Ground Floor, Midtown",
                            "https://images.unsplash.com/photo-1594824476967-48c8b964273f?auto=format&fit=crop&w=600&q=80",
                            "https://images.unsplash.com/photo-1584515933487-779824d29309?auto=format&fit=crop&w=900&q=80",
                            "Warm, family-centered pediatrician dedicated to newborn wellness, immunization counseling, developmental milestones, and acute childhood illness care.",
                            "MON,TUE,WED,THU,FRI,SAT"
                    ),
                    new Doctor(
                            "Dr. Michael Brooks",
                            "Orthopedics",
                            13,
                            BigDecimal.valueOf(175),
                            BigDecimal.valueOf(4.8),
                            "Apex Joint & Sports Institute",
                            "910 Oakridge Parkway, Floor 4, North Hills",
                            "https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&w=600&q=80",
                            "https://images.unsplash.com/photo-1551076805-e1869033e561?auto=format&fit=crop&w=900&q=80",
                            "Fellowship-trained orthopedic surgeon specializing in minimally invasive knee and shoulder arthroscopy, sports injury recovery, and modern joint preservation.",
                            "TUE,WED,THU,FRI,SAT"
                    ),
                    new Doctor(
                            "Dr. Elena Rodriguez",
                            "Dermatology",
                            9,
                            BigDecimal.valueOf(150),
                            BigDecimal.valueOf(4.9),
                            "Lumina Skin & Wellness Clinic",
                            "312 Mercer Street, Suite 210, Uptown",
                            "https://images.unsplash.com/photo-1651008376811-b90baee60c1f?auto=format&fit=crop&w=600&q=80",
                            "https://images.unsplash.com/photo-1581594693702-fbdc51b2763b?auto=format&fit=crop&w=900&q=80",
                            "Clinical and cosmetic dermatologist helping patients achieve healthy, resilient skin through evidence-based acne therapy, eczema care, and digital mole mapping.",
                            "MON,WED,THU,FRI,SAT"
                    ),
                    new Doctor(
                            "Dr. David Chen",
                            "General Medicine",
                            12,
                            BigDecimal.valueOf(95),
                            BigDecimal.valueOf(4.7),
                            "CareBridge Family Medical Hub",
                            "55 Central Plaza, Building A, Downtown",
                            "https://images.unsplash.com/photo-1537368910025-700350fe46c7?auto=format&fit=crop&w=600&q=80",
                            "https://images.unsplash.com/photo-1505751172876-fa1923c5c528?auto=format&fit=crop&w=900&q=80",
                            "Primary care physician emphasizing preventive screenings, chronic disease management, metabolic health, and unhurried same-week consultations for adults.",
                            "MON,TUE,WED,THU,FRI,SAT,SUN"
                    ),
                    new Doctor(
                            "Dr. Robert Wilson",
                            "Cardiology",
                            19,
                            BigDecimal.valueOf(225),
                            BigDecimal.valueOf(4.9),
                            "Metro Heart & Vascular Pavilion",
                            "1280 Grandview Ave, Level 6, Eastside",
                            "https://images.unsplash.com/photo-1582750433449-648ed127bb54?auto=format&fit=crop&w=600&q=80",
                            "https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?auto=format&fit=crop&w=900&q=80",
                            "Chief of non-invasive cardiology specializing in hypertension optimization, heart failure recovery programs, and executive cardiovascular assessments.",
                            "MON,TUE,THU,FRI"
                    ),
                    new Doctor(
                            "Dr. Hannah Lee",
                            "General Medicine",
                            8,
                            BigDecimal.valueOf(90),
                            BigDecimal.valueOf(4.8),
                            "Harborview Integrative Clinic",
                            "204 Bayside Drive, Suite 105, Southbay",
                            "https://images.unsplash.com/photo-1638202993928-7267aad84c31?auto=format&fit=crop&w=600&q=80",
                            "https://images.unsplash.com/photo-1576091160550-2173dba999ef?auto=format&fit=crop&w=900&q=80",
                            "Internal medicine specialist combining modern diagnostic medicine with lifestyle, sleep, and stress-resilience planning for busy professionals and families.",
                            "MON,TUE,WED,FRI,SAT,SUN"
                    )
            );
            doctorRepository.saveAll(doctors);
            log.info("Seeded {} doctors.", doctors.size());
        }

        if (appointmentRepository.count() == 0) {
            User patient = userRepository.findByEmailIgnoreCase("alex.morgan@carebridge.com").orElse(null);
            List<Doctor> doctors = doctorRepository.findAll();
            if (patient != null && doctors.size() >= 6) {
                LocalDate today = LocalDate.now();
                List<Appointment> seedAppointments = List.of(
                        new Appointment(patient, doctors.get(0), today.plusDays(1), "10:00 AM",
                                AppointmentStatus.CONFIRMED, "Annual cardiac checkup and ECG review."),
                        new Appointment(patient, doctors.get(4), today.plusDays(3), "02:30 PM",
                                AppointmentStatus.PENDING, "Routine skin mole check and dryness consultation."),
                        new Appointment(patient, doctors.get(5), today, "11:00 AM",
                                AppointmentStatus.CONFIRMED, "Follow-up on seasonal allergies and lab results."),
                        new Appointment(patient, doctors.get(1), today.minusDays(7), "09:30 AM",
                                AppointmentStatus.COMPLETED, "Tension headache evaluation; recommended sleep hygiene."),
                        new Appointment(patient, doctors.get(3), today.minusDays(14), "03:00 PM",
                                AppointmentStatus.CANCELLED, "Rescheduled due to travel conflict.")
                );
                appointmentRepository.saveAll(seedAppointments);
                log.info("Seeded {} sample appointments.", seedAppointments.size());
            }
        }
    }
}
