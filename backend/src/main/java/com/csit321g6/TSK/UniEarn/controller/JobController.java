package com.csit321g6.TSK.UniEarn.controller;

import com.csit321g6.TSK.UniEarn.dto.JobRequest;
import com.csit321g6.TSK.UniEarn.dto.JobResponse;
import com.csit321g6.TSK.UniEarn.service.JobService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/jobs")
public class JobController {

    private final JobService jobService;

    public JobController(JobService jobService) {
        this.jobService = jobService;
    }

    /** CREATE (employers only) */
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public JobResponse create(Authentication auth, @Valid @RequestBody JobRequest request) {
        return jobService.create(auth.getName(), request);
    }

    /** READ list: any logged-in user. Example: /api/jobs?keyword=barista&skill=Tutoring */
    @GetMapping
    public List<JobResponse> list(@RequestParam(required = false) String keyword,
                                  @RequestParam(required = false) String skill) {
        return jobService.search(keyword, skill);
    }

    /** READ: the logged-in employer's own jobs (employers only) */
    @GetMapping("/mine")
    public List<JobResponse> mine(Authentication auth) {
        return jobService.mine(auth.getName());
    }

    /** READ one */
    @GetMapping("/{id}")
    public JobResponse get(@PathVariable Long id) {
        return jobService.get(id);
    }

    /** UPDATE (owner employer only) */
    @PutMapping("/{id}")
    public JobResponse update(Authentication auth, @PathVariable Long id,
                              @Valid @RequestBody JobRequest request) {
        return jobService.update(auth.getName(), id, request);
    }

    /** UPDATE status to CLOSED (owner employer only) */
    @PatchMapping("/{id}/close")
    public JobResponse close(Authentication auth, @PathVariable Long id) {
        return jobService.close(auth.getName(), id);
    }

    /** DELETE (owner employer only) */
    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(Authentication auth, @PathVariable Long id) {
        jobService.delete(auth.getName(), id);
    }
}