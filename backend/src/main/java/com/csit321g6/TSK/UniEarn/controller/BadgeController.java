package com.csit321g6.TSK.UniEarn.controller;

import com.csit321g6.TSK.UniEarn.dto.BadgeResponse;
import com.csit321g6.TSK.UniEarn.service.BadgeService;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/** Badges are awarded automatically (see BadgeService), so this controller only reads them. */
@RestController
@RequestMapping("/api/badges")
public class BadgeController {

    private final BadgeService badgeService;

    public BadgeController(BadgeService badgeService) {
        this.badgeService = badgeService;
    }

    /** READ (students only): my badges with progress toward the next level */
    @GetMapping("/mine")
    public List<BadgeResponse> mine(Authentication auth) {
        return badgeService.mine(auth.getName());
    }

    /** READ: a student's badges. The student, or an employer that student applied to. */
    @GetMapping("/student/{studentId}")
    public List<BadgeResponse> forStudent(Authentication auth, @PathVariable Long studentId) {
        return badgeService.forStudent(auth.getName(), studentId);
    }

    /** READ one badge */
    @GetMapping("/{id}")
    public BadgeResponse get(Authentication auth, @PathVariable Long id) {
        return badgeService.get(auth.getName(), id);
    }
}
