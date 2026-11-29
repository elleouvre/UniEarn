package com.csit321g6.TSK.UniEarn.dto;

import java.time.DayOfWeek;
import java.time.LocalTime;
import java.util.Set;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;

public record JobRequest(
        @NotBlank(message = "Title is required") @Size(max = 150) String title,
        @NotBlank(message = "Description is required") @Size(max = 2000) String description,
        @NotNull(message = "Pay is required") @Positive(message = "Pay must be greater than 0") Double pay,
        @NotBlank(message = "Location is required") @Size(max = 200) String location,
        @NotBlank(message = "Schedule is required") @Size(max = 200) String schedule,
        @NotBlank(message = "Skill is required") @Size(max = 100) String skill,
        // optional work time, all three or none
        Set<DayOfWeek> workDays,
        LocalTime startTime,
        LocalTime endTime
) {}