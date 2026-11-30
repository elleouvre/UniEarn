package com.csit321g6.TSK.UniEarn.controller;

import com.csit321g6.TSK.UniEarn.dto.VerificationResponse;
import com.csit321g6.TSK.UniEarn.dto.VerificationReviewRequest;
import com.csit321g6.TSK.UniEarn.dto.VerificationSubmitRequest;
import com.csit321g6.TSK.UniEarn.model.VerificationStatus;
import com.csit321g6.TSK.UniEarn.service.VerificationService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/verification")
public class VerificationController {

    private final VerificationService verificationService;

    public VerificationController(VerificationService verificationService) {
        this.verificationService = verificationService;
    }

    /** CREATE (employers): ask to be verified. */
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public VerificationResponse submit(Authentication auth, @Valid @RequestBody VerificationSubmitRequest request) {
        return verificationService.submit(auth.getName(), request);
    }

    /** READ (employers): my requests. */
    @GetMapping("/mine")
    public List<VerificationResponse> mine(Authentication auth) {
        return verificationService.mine(auth.getName());
    }

    /** READ (admin): all requests. Optional: ?status=PENDING */
    @GetMapping
    public List<VerificationResponse> list(@RequestParam(required = false) VerificationStatus status) {
        return verificationService.list(status);
    }

    /** UPDATE (admin): approve. Send a JSON body; {} is fine. */
    @PatchMapping("/{id}/approve")
    public VerificationResponse approve(@PathVariable Long id, @Valid @RequestBody VerificationReviewRequest request) {
        return verificationService.approve(id, request);
    }

    /** UPDATE (admin): reject. Send a JSON body; {} is fine. */
    @PatchMapping("/{id}/reject")
    public VerificationResponse reject(@PathVariable Long id, @Valid @RequestBody VerificationReviewRequest request) {
        return verificationService.reject(id, request);
    }
}