package com.csit321g6.TSK.UniEarn.dto;

import java.util.List;

/**
 * The auto-updating resume of a student: profile, counts, badges and experience.
 * averageRating is null when the student has no ratings yet.
 */
public record ResumeResponse(
        Long studentId,
        String name,
        String email,
        String school,
        String course,
        int completedGigs,
        Double averageRating,
        List<BadgeResponse> badges,
        List<ExperienceResponse> experiences
) {}