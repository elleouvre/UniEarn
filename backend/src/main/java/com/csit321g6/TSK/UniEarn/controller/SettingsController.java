package com.csit321g6.TSK.UniEarn.controller;

import com.csit321g6.TSK.UniEarn.dto.SettingsRequest;
import com.csit321g6.TSK.UniEarn.dto.SettingsResponse;
import com.csit321g6.TSK.UniEarn.service.SettingsService;
import jakarta.validation.Valid;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/settings")
public class SettingsController {

    private final SettingsService settingsService;

    public SettingsController(SettingsService settingsService) {
        this.settingsService = settingsService;
    }

    /** READ: the logged-in user's settings (students and employers) */
    @GetMapping
    public SettingsResponse get(Authentication auth) {
        return settingsService.get(auth.getName());
    }

    /** UPDATE: send all four toggles */
    @PutMapping
    public SettingsResponse update(Authentication auth, @Valid @RequestBody SettingsRequest request) {
        return settingsService.update(auth.getName(), request);
    }
}