package com.csit321g6.TSK.UniEarn.model;

import java.time.LocalDate;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;


// ERD SAVED_JOB. A student bookmarks a job to apply later, and can save the same job only once.
// student_id and job_id are plain columns (not relationships) so saving never blocks other features,
@Entity
@Table(name = "saved_jobs",
        uniqueConstraints = @UniqueConstraint(columnNames = {"student_id", "job_id"}))
public class SavedJob {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "saved_id")
    private Long savedId;

    @Column(name = "student_id", nullable = false)
    private Long studentId;

    @Column(name = "job_id", nullable = false)
    private Long jobId;

    @Column(name = "saved_date", nullable = false)
    private LocalDate savedDate;

    public Long getSavedId() { return savedId; }
    public void setSavedId(Long savedId) { this.savedId = savedId; }
    public Long getStudentId() { return studentId; }
    public void setStudentId(Long studentId) { this.studentId = studentId; }
    public Long getJobId() { return jobId; }
    public void setJobId(Long jobId) { this.jobId = jobId; }
    public LocalDate getSavedDate() { return savedDate; }
    public void setSavedDate(LocalDate savedDate) { this.savedDate = savedDate; }
}
