package com.csit321g6.TSK.UniEarn.controller;

import com.csit321g6.TSK.UniEarn.dto.ApplicationResponse;
import com.csit321g6.TSK.UniEarn.dto.ApplyRequest;
import com.csit321g6.TSK.UniEarn.model.ApplicationStatus;
import com.csit321g6.TSK.UniEarn.service.ApplicationService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/applications")
public class ApplicationController {

    private final ApplicationService applicationService;

    public ApplicationController(ApplicationService applicationService) {
        this.applicationService = applicationService;
    }

    /** CREATE (students only): apply to a job. Body: {"jobId": 3} */
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ApplicationResponse apply(Authentication auth, @Valid @RequestBody ApplyRequest request) {
        return applicationService.apply(auth.getName(), request);
    }

    /** READ (students only): my applications. Optional: ?status=PENDING */
    @GetMapping("/mine")
    public List<ApplicationResponse> mine(Authentication auth,
                                          @RequestParam(required = false) ApplicationStatus status) {
        return applicationService.mine(auth.getName(), status);
    }

    /** READ (employers only): applicants of one of my jobs. Optional: ?status=PENDING */
    @GetMapping("/job/{jobId}")
    public List<ApplicationResponse> forJob(Authentication auth, @PathVariable Long jobId,
                                            @RequestParam(required = false) ApplicationStatus status) {
        return applicationService.forJob(auth.getName(), jobId, status);
    }

    /** READ one: the applicant or the job's employer */
    @GetMapping("/{id}")
    public ApplicationResponse get(Authentication auth, @PathVariable Long id) {
        return applicationService.get(auth.getName(), id);
    }

    /** UPDATE (employers only) */
    @PatchMapping("/{id}/accept")
    public ApplicationResponse accept(Authentication auth, @PathVariable Long id) {
        return applicationService.accept(auth.getName(), id);
    }

    @PatchMapping("/{id}/reject")
    public ApplicationResponse reject(Authentication auth, @PathVariable Long id) {
        return applicationService.reject(auth.getName(), id);
    }

    @PatchMapping("/{id}/complete")
    public ApplicationResponse complete(Authentication auth, @PathVariable Long id) {
        return applicationService.complete(auth.getName(), id);
    }

    /** DELETE (students only): withdraw a pending application */
    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void withdraw(Authentication auth, @PathVariable Long id) {
        applicationService.withdraw(auth.getName(), id);
    }
}