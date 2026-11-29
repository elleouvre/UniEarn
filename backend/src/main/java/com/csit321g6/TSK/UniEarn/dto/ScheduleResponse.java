package com.csit321g6.TSK.UniEarn.dto;

import java.time.DayOfWeek;
import java.time.LocalTime;

public record ScheduleResponse(
        Long id,
        String subject,
        DayOfWeek dayOfWeek,
        LocalTime startTime,
        LocalTime endTime
) {}
