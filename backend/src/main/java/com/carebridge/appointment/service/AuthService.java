package com.carebridge.appointment.service;

import com.carebridge.appointment.dto.LoginRequest;
import com.carebridge.appointment.dto.RegisterRequest;
import com.carebridge.appointment.exception.BadRequestException;
import com.carebridge.appointment.exception.SlotConflictException;
import com.carebridge.appointment.model.Role;
import com.carebridge.appointment.model.User;
import com.carebridge.appointment.repository.UserRepository;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final BCryptPasswordEncoder passwordEncoder;

    public AuthService(UserRepository userRepository, BCryptPasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Transactional
    public User register(RegisterRequest req) {
        String normalizedEmail = req.email().trim().toLowerCase();
        if (userRepository.existsByEmailIgnoreCase(normalizedEmail)) {
            throw new SlotConflictException("An account with email " + req.email() + " already exists.");
        }
        Role assignedRole;
        if ("sithikraj001@gmail.com".equals(normalizedEmail)) {
            assignedRole = Role.ADMIN;
        } else if (req.role() == Role.DOCTOR) {
            assignedRole = Role.DOCTOR;
        } else {
            assignedRole = Role.PATIENT;
        }
        User user = new User(
                req.name().trim(),
                normalizedEmail,
                passwordEncoder.encode(req.password()),
                assignedRole,
                req.phone() == null ? "" : req.phone().trim()
        );
        return userRepository.save(user);
    }

    public User login(LoginRequest req) {
        User user = userRepository.findByEmailIgnoreCase(req.email().trim())
                .orElseThrow(() -> new BadRequestException("Invalid email or password."));
        if (!passwordEncoder.matches(req.password(), user.getPassword())) {
            throw new BadRequestException("Invalid email or password.");
        }
        return user;
    }

    public List<User> getAllUsers() {
        return userRepository.findAll();
    }
}
