package com.csit321g6.TSK.UniEarn.repository;

import com.csit321g6.TSK.UniEarn.model.Application;
import com.csit321g6.TSK.UniEarn.model.Experience;
import com.csit321g6.TSK.UniEarn.model.Student;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ExperienceRepository extends JpaRepository<Experience, Long> {
    List<Experience> findByStudentOrderByStartDateDescExperienceIdDesc(Student student);
    boolean existsByApplication(Application application);
}
