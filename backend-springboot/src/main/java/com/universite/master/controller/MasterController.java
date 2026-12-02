package com.universite.master.controller;

import com.universite.master.model.MasterProgram;
import com.universite.master.repository.MasterProgramRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/masters")
@CrossOrigin(origins = {"http://localhost:3000", "http://localhost:5173"})
public class MasterController {

    private final MasterProgramRepository masterRepo;

    public MasterController(MasterProgramRepository masterRepo) {
        this.masterRepo = masterRepo;
    }

    @GetMapping
    public List<MasterProgram> listMasters() {
        return masterRepo.findAll();
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<MasterProgram> createMaster(@RequestBody MasterProgram program) {
        return ResponseEntity.status(201).body(masterRepo.save(program));
    }
}
