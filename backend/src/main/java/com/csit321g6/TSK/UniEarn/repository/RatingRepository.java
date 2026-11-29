package com.csit321g6.TSK.UniEarn.repository;

import com.csit321g6.TSK.UniEarn.model.Application;
import com.csit321g6.TSK.UniEarn.model.Rating;
import com.csit321g6.TSK.UniEarn.model.Student;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface RatingRepository extends JpaRepository<Rating, Long> {

    Optional<Rating> findByApplication(Application application);

    boolean existsByApplication(Application application);

    /** All ratings a student has received, newest first. */
    @Query("""
            SELECT r FROM Rating r
            WHERE r.application.student = :student
            ORDER BY r.ratingId DESC
            """)
    List<Rating> findAllForStudent(@Param("student") Student student);

    /** All ratings a student has received for gigs tagged with one skill (used for badge levels). */
    @Query("""
            SELECT r FROM Rating r
            WHERE r.application.student = :student
              AND LOWER(r.application.job.skill) = LOWER(:skill)
            """)
    List<Rating> findAllForStudentSkill(@Param("student") Student student,
                                        @Param("skill") String skill);
}
