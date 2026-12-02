package com.universite.master.controller;

import com.universite.master.model.CandidateApplication;
import com.universite.master.service.ApplicationWorkflowService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/commission")
@CrossOrigin(origins = {"http://localhost:3000", "http://localhost:5173"})
public class CommissionController {

    private final ApplicationWorkflowService workflowService;

    public CommissionController(ApplicationWorkflowService workflowService) {
        this.workflowService = workflowService;
    }

    @PostMapping("/rank/{masterId}")
    @PreAuthorize("hasRole('COMMISSION')")
    public ResponseEntity<?> rank(@PathVariable String masterId) {
        List<CandidateApplication> ranked = workflowService.rankMasterCandidates(masterId, false);
        return ResponseEntity.ok(Map.of("ranked", ranked));
    }

    @PostMapping("/deliberate/{masterId}")
    @PreAuthorize("hasRole('COMMISSION')")
    public ResponseEntity<?> deliberate(@PathVariable String masterId) {
        List<CandidateApplication> results = workflowService.rankMasterCandidates(masterId, true);
        return ResponseEntity.ok(Map.of("results", results));
    }
}
