package com.csit321g6.TSK.UniEarn.dto;

import java.time.LocalDate;

import com.csit321g6.TSK.UniEarn.model.JobStatus;

public record SavedJobResponse(
        Long id,
        LocalDate savedDate,
        Long jobId,
        String title,
        String companyName,
        Double pay,
        String location,
        String schedule,
        String skill,
        JobStatus jobStatus
) {}
