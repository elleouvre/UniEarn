package com.csit321g6.TSK.UniEarn.dto;

import jakarta.validation.constraints.NotNull;

public record SettingsRequest(
        @NotNull(message = "notifyNewJobs is required") Boolean notifyNewJobs,
        @NotNull(message = "notifyApplicationUpdates is required") Boolean notifyApplicationUpdates,
        @NotNull(message = "notifyBadges is required") Boolean notifyBadges,
        @NotNull(message = "showProfileToEmployers is required") Boolean showProfileToEmployers
) {}