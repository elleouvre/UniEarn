package com.csit321g6.TSK.UniEarn.dto;

import java.time.DayOfWeek;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.Set;

import com.csit321g6.TSK.UniEarn.model.JobStatus;

public record JobResponse(
        Long id,
        String title,
        String description,
        Double pay,
        String location,
        String schedule,
        String skill,
        JobStatus status,
        LocalDateTime postedAt,
        Long employerId,
        String companyName,
        boolean employerVerified,
        Set<DayOfWeek> workDays,
        LocalTime startTime,
        LocalTime endTime,
        // only filled for students and only if the job has times, otherwise null
        Boolean conflictsWithMySchedule,
        String conflictingClass
) {}