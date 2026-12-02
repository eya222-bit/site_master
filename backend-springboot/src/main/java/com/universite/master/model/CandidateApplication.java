package com.universite.master.model;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "candidate_applications")
public class CandidateApplication {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private String id;

    @Column(nullable = false, unique = true)
    private String referenceNumber;

    @ManyToOne(optional = false)
    @JoinColumn(name = "candidate_id")
    private AppUser candidate;

    @ManyToOne(optional = false)
    @JoinColumn(name = "master_id")
    private MasterProgram master;

    private String cin;
    private String phone;
    private String originUniversity;
    private String diplomaTitle;
    private int graduationYear;
    private String mention;
    private int repeatCount;

    private double s1;
    private double s2;
    private double s3;
    private double s4;
    private double s5;
    private double s6;

    private int choiceOrder = 1;
    private Double interviewScore;
    private Double computedScore;
    @Column(name = "candidate_rank")
    private Integer rank;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private ApplicationStatus status = ApplicationStatus.SOUMIS;

    @Column(length = 500)
    private String staffComment;

    private Instant submittedAt = Instant.now();
    private Instant updatedAt = Instant.now();

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getReferenceNumber() { return referenceNumber; }
    public void setReferenceNumber(String referenceNumber) { this.referenceNumber = referenceNumber; }
    public AppUser getCandidate() { return candidate; }
    public void setCandidate(AppUser candidate) { this.candidate = candidate; }
    public MasterProgram getMaster() { return master; }
    public void setMaster(MasterProgram master) { this.master = master; }
    public String getCin() { return cin; }
    public void setCin(String cin) { this.cin = cin; }
    public String getPhone() { return phone; }
    public void setPhone(String phone) { this.phone = phone; }
    public String getOriginUniversity() { return originUniversity; }
    public void setOriginUniversity(String originUniversity) { this.originUniversity = originUniversity; }
    public String getDiplomaTitle() { return diplomaTitle; }
    public void setDiplomaTitle(String diplomaTitle) { this.diplomaTitle = diplomaTitle; }
    public int getGraduationYear() { return graduationYear; }
    public void setGraduationYear(int graduationYear) { this.graduationYear = graduationYear; }
    public String getMention() { return mention; }
    public void setMention(String mention) { this.mention = mention; }
    public int getRepeatCount() { return repeatCount; }
    public void setRepeatCount(int repeatCount) { this.repeatCount = repeatCount; }
    public double getS1() { return s1; }
    public void setS1(double s1) { this.s1 = s1; }
    public double getS2() { return s2; }
    public void setS2(double s2) { this.s2 = s2; }
    public double getS3() { return s3; }
    public void setS3(double s3) { this.s3 = s3; }
    public double getS4() { return s4; }
    public void setS4(double s4) { this.s4 = s4; }
    public double getS5() { return s5; }
    public void setS5(double s5) { this.s5 = s5; }
    public double getS6() { return s6; }
    public void setS6(double s6) { this.s6 = s6; }
    public int getChoiceOrder() { return choiceOrder; }
    public void setChoiceOrder(int choiceOrder) { this.choiceOrder = choiceOrder; }
    public Double getInterviewScore() { return interviewScore; }
    public void setInterviewScore(Double interviewScore) { this.interviewScore = interviewScore; }
    public Double getComputedScore() { return computedScore; }
    public void setComputedScore(Double computedScore) { this.computedScore = computedScore; }
    public Integer getRank() { return rank; }
    public void setRank(Integer rank) { this.rank = rank; }
    public ApplicationStatus getStatus() { return status; }
    public void setStatus(ApplicationStatus status) { this.status = status; }
    public String getStaffComment() { return staffComment; }
    public void setStaffComment(String staffComment) { this.staffComment = staffComment; }
    public Instant getSubmittedAt() { return submittedAt; }
    public void setSubmittedAt(Instant submittedAt) { this.submittedAt = submittedAt; }
    public Instant getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(Instant updatedAt) { this.updatedAt = updatedAt; }
}
