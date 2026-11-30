package com.csit321g6.TSK.UniEarn.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.csit321g6.TSK.UniEarn.model.SavedJob;

public interface SavedJobRepository extends JpaRepository<SavedJob, Long> {

    List<SavedJob> findByStudentId(Long studentId);

    boolean existsByStudentIdAndJobId(Long studentId, Long jobId);

    Optional<SavedJob> findByStudentIdAndJobId(Long studentId, Long jobId);

    // Used when an account or a job is deleted (saved_jobs has no database foreign keys).
    void deleteByStudentId(Long studentId);

    void deleteByJobId(Long jobId);
}