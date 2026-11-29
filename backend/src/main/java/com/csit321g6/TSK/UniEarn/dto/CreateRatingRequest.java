package com.csit321g6.TSK.UniEarn.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

/** Body of POST /api/ratings (employer rates a completed gig). */
public record CreateRatingRequest(
        @NotNull(message = "Application id is required") Long applicationId,
        @NotNull(message = "Score is required")
        @Min(value = 1, message = "Score must be from 1 to 5")
        @Max(value = 5, message = "Score must be from 1 to 5") Integer score,
        @Size(max = 1000, message = "Comment must be at most 1000 characters") String comment
) {}
