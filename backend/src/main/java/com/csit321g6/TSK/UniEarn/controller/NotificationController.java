package com.csit321g6.TSK.UniEarn.controller;

import com.csit321g6.TSK.UniEarn.dto.NotificationResponse;
import com.csit321g6.TSK.UniEarn.service.NotificationService;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/notifications")
public class NotificationController {

    private final NotificationService notificationService;

    public NotificationController(NotificationService notificationService) {
        this.notificationService = notificationService;
    }

    /** READ: my notifications. Optional: ?unreadOnly=true */
    @GetMapping
    public List<NotificationResponse> list(Authentication auth,
                                           @RequestParam(defaultValue = "false") boolean unreadOnly) {
        return notificationService.list(auth.getName(), unreadOnly);
    }

    /** READ: number of unread notifications */
    @GetMapping("/unread-count")
    public Map<String, Long> unreadCount(Authentication auth) {
        return Map.of("unread", notificationService.unreadCount(auth.getName()));
    }

    /** UPDATE: mark one as read */
    @PatchMapping("/{id}/read")
    public NotificationResponse markRead(Authentication auth, @PathVariable Long id) {
        return notificationService.markRead(auth.getName(), id);
    }

    /** UPDATE: mark all as read */
    @PatchMapping("/read-all")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void markAllRead(Authentication auth) {
        notificationService.markAllRead(auth.getName());
    }

    /** DELETE */
    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(Authentication auth, @PathVariable Long id) {
        notificationService.delete(auth.getName(), id);
    }
}