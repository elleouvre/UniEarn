package com.csit321g6.TSK.UniEarn.dto;

import jakarta.validation.constraints.NotNull;

public record ApplyRequest(
        @NotNull(message = "Job id is required") Long jobId
) {}