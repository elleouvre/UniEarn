package com.csit321g6.TSK.UniEarn.dto;

import com.csit321g6.TSK.UniEarn.model.BadgeLevel;

import java.time.LocalDate;

/**
 * A badge plus the progress numbers a profile page needs.
 * nextLevel is null when the badge is already GOLD.
 */
public record BadgeResponse(
        Long id,
        String skill,
        BadgeLevel level,
        LocalDate dateEarned,
        int completedGigs,
        double averageRating,
        BadgeLevel nextLevel,
        int gigsToNextLevel,
        Double nextLevelMinAverage
) {}
