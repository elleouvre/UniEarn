package com.csit321g6.TSK.UniEarn.dto;

import com.csit321g6.TSK.UniEarn.model.BadgeLevel;

import java.time.LocalDate;

/**
 * badgeSkill and badgeLevel are the badge this rating counts toward (null if none).
 * badgeMessage is only filled when this request created, upgraded or removed a badge.
 */
public record RatingResponse(
        Long id,
        Long applicationId,
        int score,
        String comment,
        LocalDate ratedDate,
        String jobTitle,
        String companyName,
        Long studentId,
        String studentName,
        String badgeSkill,
        BadgeLevel badgeLevel,
        String badgeMessage
) {}
