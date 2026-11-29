package com.csit321g6.TSK.UniEarn.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import com.csit321g6.TSK.UniEarn.dto.SaveJobRequest;
import com.csit321g6.TSK.UniEarn.dto.SavedJobResponse;
import com.csit321g6.TSK.UniEarn.service.SavedJobService;

import jakarta.validation.Valid;

// students only (the service returns 403 for anyone else).
@RestController
@RequestMapping("/api/saved-jobs")
public class SavedJobController {

    private final SavedJobService savedJobService;

    public SavedJobController(SavedJobService savedJobService) {
        this.savedJobService = savedJobService;
    }

    // C-create, saves job
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public SavedJobResponse save(Authentication auth, @Valid @RequestBody SaveJobRequest request) {
        return savedJobService.save(auth.getName(), request);
    }

    // R-read, retrieves saved jobs
    @GetMapping
    public List<SavedJobResponse> mine(Authentication auth, @RequestParam(required = false) String sort) {
        return savedJobService.mine(auth.getName(), sort);
    }

    // D-delete, removes by saved id
    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void remove(Authentication auth, @PathVariable Long id) {
        savedJobService.remove(auth.getName(), id);
    }

    // D-delete, un-saves from a job page, by job id
    @DeleteMapping("/job/{jobId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void removeByJob(Authentication auth, @PathVariable Long jobId) {
        savedJobService.removeByJob(auth.getName(), jobId);
    }
}
