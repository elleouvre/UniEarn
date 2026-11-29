package com.csit321g6.TSK.UniEarn.controller;

import com.csit321g6.TSK.UniEarn.dto.ScheduleRequest;
import com.csit321g6.TSK.UniEarn.dto.ScheduleResponse;
import com.csit321g6.TSK.UniEarn.service.ClassScheduleService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.time.DayOfWeek;
import java.util.List;

// students only (the service returns 403 for anyone else).
@RestController
@RequestMapping("/api/schedule")
public class ClassScheduleController {

    private final ClassScheduleService classScheduleService;

    public ClassScheduleController(ClassScheduleService classScheduleService) {
        this.classScheduleService = classScheduleService;
    }

    // C-create: add a class. Body: {"subject":"Math 101","dayOfWeek":"MONDAY","startTime":"09:00","endTime":"10:30"}
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ScheduleResponse add(Authentication auth, @Valid @RequestBody ScheduleRequest request) {
        return classScheduleService.add(auth.getName(), request);
    }

    // R-read: my weekly schedule. Optional: ?day=MONDAY
    @GetMapping
    public List<ScheduleResponse> mine(Authentication auth, @RequestParam(required = false) DayOfWeek day) {
        return classScheduleService.mine(auth.getName(), day);
    }

    // R-read one
    @GetMapping("/{id}")
    public ScheduleResponse get(Authentication auth, @PathVariable Long id) {
        return classScheduleService.get(auth.getName(), id);
    }

    // U-update: update a class
    @PutMapping("/{id}")
    public ScheduleResponse update(Authentication auth, @PathVariable Long id,
                                   @Valid @RequestBody ScheduleRequest request) {
        return classScheduleService.update(auth.getName(), id, request);
    }

    // D-delete
    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(Authentication auth, @PathVariable Long id) {
        classScheduleService.delete(auth.getName(), id);
    }
}
