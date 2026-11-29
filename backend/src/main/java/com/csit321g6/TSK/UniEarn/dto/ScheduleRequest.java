package com.csit321g6.TSK.UniEarn.dto;

import java.time.DayOfWeek;
import java.time.LocalTime;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

// example: {"subject":"Math 101","dayOfWeek":"MONDAY","startTime":"09:00","endTime":"10:30"} */
public record ScheduleRequest(
        @NotBlank(message = "Subject is required") @Size(max = 100, message = "Subject must be 100 characters or less") String subject,
        @NotNull(message = "Day of the week is required") DayOfWeek dayOfWeek,
        @NotNull(message = "Start time is required") LocalTime startTime,
        @NotNull(message = "End time is required") LocalTime endTime
) {}
