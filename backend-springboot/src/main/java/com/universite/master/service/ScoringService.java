package com.universite.master.service;

import com.universite.master.model.CandidateApplication;
import com.universite.master.model.MasterProgram;
import org.springframework.stereotype.Service;

@Service
public class ScoringService {

    public double computeScore(CandidateApplication app, MasterProgram master) {
        double avgS1S4 = (app.getS1() + app.getS2() + app.getS3() + app.getS4()) / 4.0;
        double avgS5S6 = (app.getS5() + app.getS6()) / 2.0;

        int mentionPoints = switch (app.getMention()) {
            case "Très Bien" -> 3;
            case "Bien" -> 2;
            case "Assez Bien" -> 1;
            default -> 0;
        };

        double baseScore = avgS1S4 * master.getWeightS1S4()
                + avgS5S6 * master.getWeightS5S6()
                + mentionPoints * master.getMentionBonus()
                - app.getRepeatCount() * master.getRepeatPenalty();

        double finalScore = app.getInterviewScore() != null
                ? baseScore * 0.75 + app.getInterviewScore() * 0.25
                : baseScore;

        return Math.round(Math.max(0.0, finalScore) * 100.0) / 100.0;
    }
}
