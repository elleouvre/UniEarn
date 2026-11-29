package com.csit321g6.TSK.UniEarn.repository;

import com.csit321g6.TSK.UniEarn.model.Application;
import com.csit321g6.TSK.UniEarn.model.Experience;
import com.csit321g6.TSK.UniEarn.model.Student;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ExperienceRepository extends JpaRepository<Experience, Long> {
    List<Experience> findByStudentOrderByStartDateDescExperienceIdDesc(Student student);
    boolean existsByApplication(Application application);

    // Used when an employer account is deleted: the student keeps the experience, minus the link.
    Optional<Experience> findByApplication(Application application);
}