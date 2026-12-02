package com.universite.master.controller;

import com.universite.master.model.AppUser;
import com.universite.master.model.ApplicationStatus;
import com.universite.master.model.CandidateApplication;
import com.universite.master.model.MasterProgram;
import com.universite.master.repository.CandidateApplicationRepository;
import com.universite.master.repository.MasterProgramRepository;
import com.universite.master.repository.UserRepository;
import com.universite.master.service.ApplicationWorkflowService;
import com.universite.master.service.ScoringService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/applications")
@CrossOrigin(origins = {"http://localhost:5173", "http://localhost:3000"})
public class ApplicationController {

    private final CandidateApplicationRepository appRepo;
    private final UserRepository userRepo;
    private final MasterProgramRepository masterRepo;
    private final ScoringService scoringService;
    private final ApplicationWorkflowService workflowService;

    public ApplicationController(
            CandidateApplicationRepository appRepo,
            UserRepository userRepo,
            MasterProgramRepository masterRepo,
            ScoringService scoringService,
            ApplicationWorkflowService workflowService) {
        this.appRepo = appRepo;
        this.userRepo = userRepo;
        this.masterRepo = masterRepo;
        this.scoringService = scoringService;
        this.workflowService = workflowService;
    }

    @GetMapping("/mine")
    @PreAuthorize("hasRole('CANDIDAT')")
    public List<Map<String, Object>> getMyApplications(Authentication auth) {
        return appRepo.findByCandidateEmailIgnoreCase(auth.getName()).stream()
                .map(this::toDto)
                .toList();
    }

    @PostMapping
    @PreAuthorize("hasRole('CANDIDAT')")
    @SuppressWarnings("unchecked")
    public ResponseEntity<?> submitApplication(
            @RequestBody Map<String, Object> body,
            Authentication auth) {
        AppUser candidate = userRepo.findByEmailIgnoreCase(auth.getName()).orElse(null);
        String masterId = String.valueOf(body.get("masterId"));
        MasterProgram master = masterRepo.findById(masterId).orElse(null);
        if (candidate == null || master == null) {
            return ResponseEntity.badRequest().body(Map.of("error", "Candidat ou Master introuvable."));
        }

        Map<String, Object> grades = (Map<String, Object>) body.get("grades");
        CandidateApplication app = new CandidateApplication();
        app.setReferenceNumber("MST-2026-" + String.format("%04d", appRepo.count() + 101));
        app.setCandidate(candidate);
        app.setMaster(master);
        app.setCin(String.valueOf(body.getOrDefault("cin", "")));
        app.setPhone(String.valueOf(body.getOrDefault("phone", "")));
        app.setOriginUniversity(String.valueOf(body.getOrDefault("originUniversity", "")));
        app.setDiplomaTitle(String.valueOf(body.getOrDefault("diplomaTitle", "")));
        app.setGraduationYear(((Number) body.getOrDefault("graduationYear", 2026)).intValue());
        app.setMention(String.valueOf(body.getOrDefault("mention", "Bien")));
        app.setRepeatCount(((Number) body.getOrDefault("repeatCount", 0)).intValue());
        app.setChoiceOrder(((Number) body.getOrDefault("choiceOrder", 1)).intValue());
        if (grades != null) {
            app.setS1(((Number) grades.get("s1")).doubleValue());
            app.setS2(((Number) grades.get("s2")).doubleValue());
            app.setS3(((Number) grades.get("s3")).doubleValue());
            app.setS4(((Number) grades.get("s4")).doubleValue());
            app.setS5(((Number) grades.get("s5")).doubleValue());
            app.setS6(((Number) grades.get("s6")).doubleValue());
        }
        app.setStatus(ApplicationStatus.SOUMIS);
        appRepo.save(app);
        return ResponseEntity.status(201).body(toDto(app));
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('SCOLARITE', 'COMMISSION', 'ADMIN')")
    public List<Map<String, Object>> listAll(
            @RequestParam(defaultValue = "all") String masterId,
            @RequestParam(defaultValue = "all") String status) {
        return appRepo.findAll().stream()
                .filter(a -> masterId.equals("all") || a.getMaster().getId().equals(masterId))
                .filter(a -> status.equals("all") || a.getStatus().name().equals(status))
                .map(this::toDto)
                .toList();
    }

    @PatchMapping("/{id}/verify")
    @PreAuthorize("hasAnyRole('SCOLARITE', 'ADMIN')")
    public ResponseEntity<?> verify(
            @PathVariable String id,
            @RequestBody Map<String, String> body) {
        CandidateApplication app = appRepo.findById(id).orElse(null);
        if (app == null) return ResponseEntity.notFound().build();

        ApplicationStatus decision = ApplicationStatus.valueOf(body.get("decision"));
        app.setStatus(decision);
        app.setStaffComment(body.getOrDefault("comment", ""));
        app.setUpdatedAt(Instant.now());
        if (decision == ApplicationStatus.VERIFIE) {
            app.setComputedScore(scoringService.computeScore(app, app.getMaster()));
        }
        return ResponseEntity.ok(toDto(appRepo.save(app)));
    }

    @PostMapping("/{id}/confirm")
    @PreAuthorize("hasRole('CANDIDAT')")
    public ResponseEntity<?> confirm(@PathVariable String id, Authentication auth) {
        CandidateApplication app = appRepo.findById(id).orElse(null);
        if (app == null || !app.getCandidate().getEmail().equalsIgnoreCase(auth.getName())) {
            return ResponseEntity.status(404).body(Map.of("error", "Dossier introuvable."));
        }
        app.setStatus(ApplicationStatus.CONFIRME);
        app.setStaffComment("Place confirmée par le candidat.");
        app.setUpdatedAt(Instant.now());
        return ResponseEntity.ok(toDto(appRepo.save(app)));
    }

    @PostMapping("/{id}/withdraw")
    @PreAuthorize("hasRole('CANDIDAT')")
    public ResponseEntity<?> withdraw(@PathVariable String id, Authentication auth) {
        CandidateApplication withdrawn = workflowService.withdrawAndPromoteNext(id, auth.getName());
        return ResponseEntity.ok(Map.of("withdrawn", toDto(withdrawn)));
    }

    private Map<String, Object> toDto(CandidateApplication a) {
        Map<String, Object> dto = new java.util.LinkedHashMap<>();
        dto.put("id", a.getId());
        dto.put("referenceNumber", a.getReferenceNumber());
        dto.put("candidateId", a.getCandidate().getId());
        dto.put("candidateName", a.getCandidate().getFullName());
        dto.put("candidateEmail", a.getCandidate().getEmail());
        dto.put("cin", a.getCin() != null ? a.getCin() : "");
        dto.put("phone", a.getPhone() != null ? a.getPhone() : "");
        dto.put("originUniversity", a.getOriginUniversity() != null ? a.getOriginUniversity() : "");
        dto.put("diplomaTitle", a.getDiplomaTitle() != null ? a.getDiplomaTitle() : "");
        dto.put("graduationYear", a.getGraduationYear());
        dto.put("mention", a.getMention() != null ? a.getMention() : "Bien");
        dto.put("repeatCount", a.getRepeatCount());
        dto.put("grades", Map.of("s1", a.getS1(), "s2", a.getS2(), "s3", a.getS3(), "s4", a.getS4(), "s5", a.getS5(), "s6", a.getS6()));
        dto.put("masterId", a.getMaster().getId());
        dto.put("masterTitle", a.getMaster().getTitle());
        dto.put("choiceOrder", a.getChoiceOrder());
        dto.put("interviewScore", a.getInterviewScore());
        dto.put("computedScore", a.getComputedScore());
        dto.put("rank", a.getRank());
        dto.put("status", a.getStatus().name());
        dto.put("staffComment", a.getStaffComment() != null ? a.getStaffComment() : "");
        dto.put("documents", List.of());
        dto.put("submittedAt", a.getSubmittedAt().toString());
        dto.put("updatedAt", a.getUpdatedAt().toString());
        return dto;
    }
}
