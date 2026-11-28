package com.csit321g6.TSK.UniEarn.dto;

public record SettingsResponse(
        boolean notifyNewJobs,
        boolean notifyApplicationUpdates,
        boolean notifyBadges,
        boolean showProfileToEmployers
) {}