package com.csit321g6.TSK.UniEarn.repository;

import com.csit321g6.TSK.UniEarn.model.Employer;
import com.csit321g6.TSK.UniEarn.model.Job;
import com.csit321g6.TSK.UniEarn.model.JobStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface JobRepository extends JpaRepository<Job, Long> {

    List<Job> findByEmployerOrderByPostedAtDesc(Employer employer);

    @Query("""
            SELECT j FROM Job j
            WHERE j.status = :status
              AND (:skill = '' OR LOWER(j.skill) = LOWER(:skill))
              AND (LOWER(j.title) LIKE LOWER(CONCAT('%', :keyword, '%'))
                   OR LOWER(j.description) LIKE LOWER(CONCAT('%', :keyword, '%')))
            ORDER BY j.postedAt DESC
            """)
    List<Job> search(@Param("status") JobStatus status,
                     @Param("keyword") String keyword,
                     @Param("skill") String skill);
}