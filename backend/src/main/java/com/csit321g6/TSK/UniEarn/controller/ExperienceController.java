package com.csit321g6.TSK.UniEarn.controller;

import com.csit321g6.TSK.UniEarn.dto.ExperienceRequest;
import com.csit321g6.TSK.UniEarn.dto.ExperienceResponse;
import com.csit321g6.TSK.UniEarn.service.ExperienceService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/experiences")
public class ExperienceController {

    private final ExperienceService experienceService;

    public ExperienceController(ExperienceService experienceService) {
        this.experienceService = experienceService;
    }

    /** CREATE (students only): add past work by hand. (Completed gigs are added automatically.) */
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ExperienceResponse create(Authentication auth, @Valid @RequestBody ExperienceRequest request) {
        return experienceService.create(auth.getName(), request);
    }

    /** READ (students only): my resume entries */
    @GetMapping("/mine")
    public List<ExperienceResponse> mine(Authentication auth) {
        return experienceService.mine(auth.getName());
    }

    /** READ: a student's resume. The student, or an employer that student applied to. */
    @GetMapping("/student/{studentId}")
    public List<ExperienceResponse> forStudent(Authentication auth, @PathVariable Long studentId) {
        return experienceService.forStudent(auth.getName(), studentId);
    }

    /** READ one (owner only) */
    @GetMapping("/{id}")
    public ExperienceResponse get(Authentication auth, @PathVariable Long id) {
        return experienceService.get(auth.getName(), id);
    }

    /** UPDATE (owner only) */
    @PutMapping("/{id}")
    public ExperienceResponse update(Authentication auth, @PathVariable Long id,
                                     @Valid @RequestBody ExperienceRequest request) {
        return experienceService.update(auth.getName(), id, request);
    }

    /** DELETE (owner only) */
    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(Authentication auth, @PathVariable Long id) {
        experienceService.delete(auth.getName(), id);
    }
}
