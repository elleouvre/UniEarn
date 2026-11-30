package com.csit321g6.TSK.UniEarn.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record VerificationSubmitRequest(
        @NotBlank(message = "Business info is required")
        @Size(max = 1000, message = "Business info must be 1000 characters or less") String businessInfo
) {}