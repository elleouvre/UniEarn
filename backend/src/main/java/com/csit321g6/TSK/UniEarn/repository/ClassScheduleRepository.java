package com.csit321g6.TSK.UniEarn.repository;

import java.time.DayOfWeek;
import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.csit321g6.TSK.UniEarn.model.ClassSchedule;

public interface ClassScheduleRepository extends JpaRepository<ClassSchedule, Long> {

    List<ClassSchedule> findByStudentId(Long studentId);

    List<ClassSchedule> findByStudentIdAndDayOfWeek(Long studentId, DayOfWeek dayOfWeek);

    // Used when a student account is deleted (class_schedules has no database foreign key).
    void deleteByStudentId(Long studentId);
}