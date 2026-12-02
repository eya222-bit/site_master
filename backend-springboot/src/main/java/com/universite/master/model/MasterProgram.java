package com.universite.master.model;

import jakarta.persistence.*;
import java.time.LocalDate;

@Entity
@Table(name = "master_programs")
public class MasterProgram {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private String id;

    @Column(nullable = false, unique = true)
    private String code;

    @Column(nullable = false)
    private String title;

    @Column(nullable = false)
    private String department;

    @Column(nullable = false)
    private String type; // Recherche | Professionnel

    @Column(nullable = false)
    private int capacity;

    @Column(nullable = false)
    private int waitingListLimit;

    @Column(length = 500)
    private String prerequisites;

    private LocalDate deadline;

    private double weightS1S4 = 0.40;
    private double weightS5S6 = 0.60;
    private double mentionBonus = 0.75;
    private double repeatPenalty = 1.00;

    @Column(name = "is_open")
    @com.fasterxml.jackson.annotation.JsonProperty("isOpen")
    private boolean open = true;
    private boolean published = false;

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getCode() { return code; }
    public void setCode(String code) { this.code = code; }
    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }
    public String getDepartment() { return department; }
    public void setDepartment(String department) { this.department = department; }
    public String getType() { return type; }
    public void setType(String type) { this.type = type; }
    public int getCapacity() { return capacity; }
    public void setCapacity(int capacity) { this.capacity = capacity; }
    public int getWaitingListLimit() { return waitingListLimit; }
    public void setWaitingListLimit(int waitingListLimit) { this.waitingListLimit = waitingListLimit; }
    public String getPrerequisites() { return prerequisites; }
    public void setPrerequisites(String prerequisites) { this.prerequisites = prerequisites; }
    public LocalDate getDeadline() { return deadline; }
    public void setDeadline(LocalDate deadline) { this.deadline = deadline; }
    public double getWeightS1S4() { return weightS1S4; }
    public void setWeightS1S4(double weightS1S4) { this.weightS1S4 = weightS1S4; }
    public double getWeightS5S6() { return weightS5S6; }
    public void setWeightS5S6(double weightS5S6) { this.weightS5S6 = weightS5S6; }
    public double getMentionBonus() { return mentionBonus; }
    public void setMentionBonus(double mentionBonus) { this.mentionBonus = mentionBonus; }
    public double getRepeatPenalty() { return repeatPenalty; }
    public void setRepeatPenalty(double repeatPenalty) { this.repeatPenalty = repeatPenalty; }
    public boolean isOpen() { return open; }
    public void setOpen(boolean open) { this.open = open; }
    public boolean isPublished() { return published; }
    public void setPublished(boolean published) { this.published = published; }
}
