package com.csit321g6.TSK.UniEarn.dto;

import com.csit321g6.TSK.UniEarn.model.JobStatus;

import java.time.LocalDateTime;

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
        boolean employerVerified
) {}