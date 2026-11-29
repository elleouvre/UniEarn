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

    // C-create (employers only)
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public JobResponse create(Authentication auth, @Valid @RequestBody JobRequest request) {
        return jobService.create(auth.getName(), request);
    }

    // R-read list, any logged in user. filters are optional: keyword, skill, minPay, maxPay, location
    @GetMapping
    public List<JobResponse> list(Authentication auth,
                                  @RequestParam(required = false) String keyword,
                                  @RequestParam(required = false) String skill,
                                  @RequestParam(required = false) Double minPay,
                                  @RequestParam(required = false) Double maxPay,
                                  @RequestParam(required = false) String location,
                                  @RequestParam(required = false) Boolean fitsMySchedule) {
        return jobService.search(auth.getName(), keyword, skill, minPay, maxPay, location, fitsMySchedule);
    }

    // R-read the logged-in employer's own jobs (employers only)
    @GetMapping("/mine")
    public List<JobResponse> mine(Authentication auth) {
        return jobService.mine(auth.getName());
    }

    // R-read one, students also see the conflict fields
    @GetMapping("/{id}")
    public JobResponse get(Authentication auth, @PathVariable Long id) {
        return jobService.get(auth.getName(), id);
    }

    // U-update (owner employer only)
    @PutMapping("/{id}")
    public JobResponse update(Authentication auth, @PathVariable Long id,
                              @Valid @RequestBody JobRequest request) {
        return jobService.update(auth.getName(), id, request);
    }

    // U-update status to CLOSED (owner employer only)
    @PatchMapping("/{id}/close")
    public JobResponse close(Authentication auth, @PathVariable Long id) {
        return jobService.close(auth.getName(), id);
    }

    // D-delete (owner employer only)
    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(Authentication auth, @PathVariable Long id) {
        jobService.delete(auth.getName(), id);
    }
}