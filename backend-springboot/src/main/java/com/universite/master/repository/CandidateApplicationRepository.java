package com.universite.master.repository;

import com.universite.master.model.ApplicationStatus;
import com.universite.master.model.CandidateApplication;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface CandidateApplicationRepository extends JpaRepository<CandidateApplication, String> {
    List<CandidateApplication> findByCandidateEmailIgnoreCase(String email);
    List<CandidateApplication> findByMasterId(String masterId);
    List<CandidateApplication> findByMasterIdAndStatusIn(String masterId, List<ApplicationStatus> statuses);
    List<CandidateApplication> findByMasterIdAndStatusOrderByRankAsc(String masterId, ApplicationStatus status);
}
