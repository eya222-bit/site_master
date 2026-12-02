package com.universite.master.controller;

import com.universite.master.model.AppUser;
import com.universite.master.model.Role;
import com.universite.master.repository.UserRepository;
import com.universite.master.security.JwtService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = {"http://localhost:3000", "http://localhost:5173"})
public class AuthController {

    private final UserRepository userRepo;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public AuthController(UserRepository userRepo, PasswordEncoder passwordEncoder, JwtService jwtService) {
        this.userRepo = userRepo;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    @PostMapping("/register")
    public ResponseEntity<?> register(@RequestBody Map<String, String> payload) {
        String email = payload.get("email");
        String fullName = payload.get("fullName");
        String password = payload.get("password");

        if (email == null || fullName == null || password == null || password.length() < 6) {
            return ResponseEntity.badRequest().body(Map.of("error", "Champs invalides."));
        }
        if (userRepo.existsByEmailIgnoreCase(email)) {
            return ResponseEntity.status(409).body(Map.of("error", "Adresse e-mail déjà utilisée."));
        }

        AppUser user = new AppUser();
        user.setEmail(email.trim().toLowerCase());
        user.setFullName(fullName.trim());
        user.setPasswordHash(passwordEncoder.encode(password));
        user.setRole(Role.CANDIDAT);
        userRepo.save(user);

        String token = jwtService.generateToken(user.getId(), user.getEmail(), user.getRole());
        return ResponseEntity.status(201).body(Map.of(
                "token", token,
                "user", Map.of(
                        "id", user.getId(),
                        "email", user.getEmail(),
                        "fullName", user.getFullName(),
                        "role", user.getRole().name()
                )
        ));
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody Map<String, String> payload) {
        String email = payload.get("email");
        String password = payload.get("password");

        return userRepo.findByEmailIgnoreCase(email)
                .filter(u -> passwordEncoder.matches(password, u.getPasswordHash()))
                .<ResponseEntity<?>>map(u -> {
                    String token = jwtService.generateToken(u.getId(), u.getEmail(), u.getRole());
                    return ResponseEntity.ok(Map.of(
                            "token", token,
                            "user", Map.of(
                                    "id", u.getId(),
                                    "email", u.getEmail(),
                                    "fullName", u.getFullName(),
                                    "role", u.getRole().name()
                            )
                    ));
                })
                .orElseGet(() -> ResponseEntity.status(401).body(Map.of("error", "Identifiants invalides.")));
    }
}
