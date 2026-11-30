package com.csit321g6.TSK.UniEarn.controller;

import com.csit321g6.TSK.UniEarn.dto.ResumeResponse;
import com.csit321g6.TSK.UniEarn.service.ResumeService;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/resume")
public class ResumeController {

    private final ResumeService resumeService;

    public ResumeController(ResumeService resumeService) {
        this.resumeService = resumeService;
    }

    /** READ (students only): my own resume */
    @GetMapping("/mine")
    public ResumeResponse mine(Authentication auth) {
        return resumeService.mine(auth.getName());
    }

    /** READ: a student's resume. The student, or an employer that student applied to. */
    @GetMapping("/student/{studentId}")
    public ResumeResponse forStudent(Authentication auth, @PathVariable Long studentId) {
        return resumeService.forStudent(auth.getName(), studentId);
    }
}