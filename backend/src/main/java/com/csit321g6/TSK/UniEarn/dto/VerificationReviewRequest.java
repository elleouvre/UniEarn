package com.csit321g6.TSK.UniEarn.dto;

import jakarta.validation.constraints.Size;

public record VerificationReviewRequest(
        @Size(max = 500, message = "Note must be 500 characters or less") String adminNote
) {}