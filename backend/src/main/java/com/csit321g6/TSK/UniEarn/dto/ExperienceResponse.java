package com.csit321g6.TSK.UniEarn.dto;

import java.time.LocalDate;

/** autoAdded is true when the entry came from a completed gig (applicationId is then set). */
public record ExperienceResponse(
        Long id,
        String jobTitle,
        String companyName,
        LocalDate startDate,
        LocalDate endDate,
        Long applicationId,
        boolean autoAdded
) {}
