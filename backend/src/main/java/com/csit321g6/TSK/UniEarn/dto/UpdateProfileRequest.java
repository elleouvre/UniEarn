package com.csit321g6.TSK.UniEarn.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record UpdateProfileRequest(
        @NotBlank(message = "Name is required") @Size(max = 100) String name,
        String school,
        String course,
        String companyName,
        String address
) {}