package com.csit321g6.TSK.UniEarn.dto;

import com.csit321g6.TSK.UniEarn.model.ApplicationStatus;

import java.time.LocalDate;

public record ApplicationResponse(
        Long id,
        ApplicationStatus status,
        LocalDate appliedDate,
        Long jobId,
        String jobTitle,
        String companyName,
        Long studentId,
        String studentName,
        String school,
        String course
) {}