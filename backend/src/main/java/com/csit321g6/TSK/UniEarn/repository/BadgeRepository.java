package com.csit321g6.TSK.UniEarn.repository;

import com.csit321g6.TSK.UniEarn.model.Badge;
import com.csit321g6.TSK.UniEarn.model.Student;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface BadgeRepository extends JpaRepository<Badge, Long> {
    List<Badge> findByStudentOrderByBadgeIdAsc(Student student);
    Optional<Badge> findByStudentAndSkillIgnoreCase(Student student, String skill);
}
