package com.csit321g6.TSK.UniEarn.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;

/** Body of POST /api/experiences and PUT /api/experiences/{id}. Dates look like 2026-11-30. */
public record ExperienceRequest(
        @NotBlank(message = "Job title is required")
        @Size(max = 150, message = "Job title must be at most 150 characters") String jobTitle,
        @NotBlank(message = "Company name is required")
        @Size(max = 150, message = "Company name must be at most 150 characters") String companyName,
        @NotNull(message = "Start date is required") LocalDate startDate,
        LocalDate endDate
) {}
