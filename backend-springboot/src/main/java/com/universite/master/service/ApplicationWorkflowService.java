package com.universite.master.service;

import com.universite.master.model.ApplicationStatus;
import com.universite.master.model.CandidateApplication;
import com.universite.master.model.MasterProgram;
import com.universite.master.repository.CandidateApplicationRepository;
import com.universite.master.repository.MasterProgramRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.Comparator;
import java.util.List;

@Service
public class ApplicationWorkflowService {

    private final CandidateApplicationRepository applicationRepo;
    private final MasterProgramRepository masterRepo;
    private final ScoringService scoringService;

    public ApplicationWorkflowService(
            CandidateApplicationRepository applicationRepo,
            MasterProgramRepository masterRepo,
            ScoringService scoringService) {
        this.applicationRepo = applicationRepo;
        this.masterRepo = masterRepo;
        this.scoringService = scoringService;
    }

    @Transactional
    public List<CandidateApplication> rankMasterCandidates(String masterId, boolean publishDeliberation) {
        MasterProgram master = masterRepo.findById(masterId)
                .orElseThrow(() -> new IllegalArgumentException("Master introuvable"));

        List<CandidateApplication> eligible = applicationRepo.findByMasterIdAndStatusIn(
                masterId,
                List.of(ApplicationStatus.VERIFIE, ApplicationStatus.ADMIS, ApplicationStatus.LISTE_ATTENTE)
        );

        for (CandidateApplication app : eligible) {
            app.setComputedScore(scoringService.computeScore(app, master));
        }

        eligible.sort(Comparator.comparing(
                CandidateApplication::getComputedScore,
                Comparator.nullsLast(Comparator.reverseOrder())
        ));

        for (int i = 0; i < eligible.size(); i++) {
            CandidateApplication app = eligible.get(i);
            int rank = i + 1;
            app.setRank(rank);
            if (publishDeliberation) {
                if (rank <= master.getCapacity()) {
                    app.setStatus(ApplicationStatus.ADMIS);
                    app.setStaffComment("Admis en Liste Principale (Rang " + rank + "/" + master.getCapacity() + ").");
                } else if (rank <= master.getCapacity() + master.getWaitingListLimit()) {
                    app.setStatus(ApplicationStatus.LISTE_ATTENTE);
                    app.setStaffComment("Classé en Liste d'Attente (Rang " + (rank - master.getCapacity()) + ").");
                } else {
                    app.setStatus(ApplicationStatus.REJETE);
                    app.setStaffComment("Non retenu après délibération du jury.");
                }
            }
            app.setUpdatedAt(Instant.now());
        }

        if (publishDeliberation) {
            master.setPublished(true);
            masterRepo.save(master);
        }

        return applicationRepo.saveAll(eligible);
    }

    @Transactional
    public CandidateApplication withdrawAndPromoteNext(String applicationId, String candidateEmail) {
        CandidateApplication app = applicationRepo.findById(applicationId)
                .orElseThrow(() -> new IllegalArgumentException("Dossier introuvable"));

        if (!app.getCandidate().getEmail().equalsIgnoreCase(candidateEmail)) {
            throw new SecurityException("Action non autorisée");
        }

        boolean freesSeat = app.getStatus() == ApplicationStatus.ADMIS
                || app.getStatus() == ApplicationStatus.CONFIRME;

        app.setStatus(ApplicationStatus.DESISTE);
        app.setStaffComment("Désistement volontaire du candidat.");
        app.setUpdatedAt(Instant.now());
        applicationRepo.save(app);

        if (freesSeat) {
            List<CandidateApplication> waitingList = applicationRepo.findByMasterIdAndStatusOrderByRankAsc(
                    app.getMaster().getId(),
                    ApplicationStatus.LISTE_ATTENTE
            );
            if (!waitingList.isEmpty()) {
                CandidateApplication next = waitingList.get(0);
                next.setStatus(ApplicationStatus.ADMIS);
                next.setStaffComment("Promu automatiquement depuis la liste d'attente suite à un désistement.");
                next.setUpdatedAt(Instant.now());
                applicationRepo.save(next);
            }
        }

        return app;
    }
}
