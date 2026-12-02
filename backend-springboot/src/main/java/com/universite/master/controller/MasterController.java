package com.universite.master.controller;

import com.universite.master.model.MasterProgram;
import com.universite.master.repository.CandidateApplicationRepository;
import com.universite.master.repository.MasterProgramRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/masters")
@CrossOrigin(origins = {"http://localhost:5173", "http://localhost:3000"})
public class MasterController {

    private final MasterProgramRepository masterRepo;
    private final CandidateApplicationRepository appRepo;

    public MasterController(MasterProgramRepository masterRepo, CandidateApplicationRepository appRepo) {
        this.masterRepo = masterRepo;
        this.appRepo = appRepo;
    }

    @GetMapping
    public Map<String, Object> listMasters() {
        List<MasterProgram> masters = masterRepo.findAll();
        return Map.of(
                "campaign", Map.of(
                        "name", "Campagne Nationale d'Admission en Master 2026–2027",
                        "open", true,
                        "deadline", "2026-07-20"
                ),
                "masters", masters
        );
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<MasterProgram> createMaster(@RequestBody MasterProgram program) {
        return ResponseEntity.status(201).body(masterRepo.save(program));
    }
}
