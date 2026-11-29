package com.csit321g6.TSK.UniEarn.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.csit321g6.TSK.UniEarn.model.Employer;
import com.csit321g6.TSK.UniEarn.model.Job;
import com.csit321g6.TSK.UniEarn.model.JobStatus;

public interface JobRepository extends JpaRepository<Job, Long> {

    List<Job> findByEmployerOrderByPostedAtDesc(Employer employer);

    // nothing here can be null, the service passes defaults ('' for text, 0 and a big number for pay)
    @Query("""
            SELECT j FROM Job j
            WHERE j.status = :status
              AND (:skill = '' OR LOWER(j.skill) = LOWER(:skill))
              AND (LOWER(j.title) LIKE LOWER(CONCAT('%', :keyword, '%'))
                   OR LOWER(j.description) LIKE LOWER(CONCAT('%', :keyword, '%')))
              AND j.pay >= :minPay
              AND j.pay <= :maxPay
              AND (:location = '' OR LOWER(j.location) LIKE LOWER(CONCAT('%', :location, '%')))
            ORDER BY j.postedAt DESC
            """)
    List<Job> search(@Param("status") JobStatus status,
                     @Param("keyword") String keyword,
                     @Param("skill") String skill,
                     @Param("minPay") Double minPay,
                     @Param("maxPay") Double maxPay,
                     @Param("location") String location);
}
