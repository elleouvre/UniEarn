package com.csit321g6.TSK.UniEarn.dto;

import com.csit321g6.TSK.UniEarn.model.VerificationStatus;

import java.time.LocalDateTime;

public record VerificationResponse(
        Long id,
        Long employerId,
        String companyName,
        String address,
        String businessInfo,
        VerificationStatus status,
        LocalDateTime requestedAt,
        LocalDateTime reviewedAt,
        String adminNote
) {}