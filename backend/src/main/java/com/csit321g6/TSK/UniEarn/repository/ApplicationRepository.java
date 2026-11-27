package com.csit321g6.TSK.UniEarn.repository;

import com.csit321g6.TSK.UniEarn.model.Application;
import com.csit321g6.TSK.UniEarn.model.ApplicationStatus;
import com.csit321g6.TSK.UniEarn.model.Job;
import com.csit321g6.TSK.UniEarn.model.Student;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ApplicationRepository extends JpaRepository<Application, Long> {

    boolean existsByStudentAndJob(Student student, Job job);

    boolean existsByJob(Job job);

    List<Application> findByStudentOrderByApplicationIdDesc(Student student);

    List<Application> findByStudentAndStatusOrderByApplicationIdDesc(Student student, ApplicationStatus status);

    List<Application> findByJobOrderByApplicationIdDesc(Job job);

    List<Application> findByJobAndStatusOrderByApplicationIdDesc(Job job, ApplicationStatus status);
}