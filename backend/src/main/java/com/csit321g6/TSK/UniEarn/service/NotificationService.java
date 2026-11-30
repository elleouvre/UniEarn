package com.csit321g6.TSK.UniEarn.service;

import com.csit321g6.TSK.UniEarn.dto.NotificationResponse;
import com.csit321g6.TSK.UniEarn.model.Notification;
import com.csit321g6.TSK.UniEarn.model.NotificationType;
import com.csit321g6.TSK.UniEarn.model.User;
import com.csit321g6.TSK.UniEarn.model.UserSettings;
import com.csit321g6.TSK.UniEarn.repository.NotificationRepository;
import com.csit321g6.TSK.UniEarn.repository.UserRepository;
import com.csit321g6.TSK.UniEarn.repository.UserSettingsRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class NotificationService {

    private final NotificationRepository notificationRepository;
    private final UserSettingsRepository settingsRepository;
    private final UserRepository userRepository;

    public NotificationService(NotificationRepository notificationRepository,
                               UserSettingsRepository settingsRepository,
                               UserRepository userRepository) {
        this.notificationRepository = notificationRepository;
        this.settingsRepository = settingsRepository;
        this.userRepository = userRepository;
    }

    /**
     * CREATE: called by other services (ApplicationService now, badges and jobs later).
     * Does nothing if the user turned that kind of notification off in Settings.
     */
    @Transactional
    public void notify(User user, NotificationType type, String message) {
        UserSettings s = settingsRepository.findByUserId(user.getId()).orElse(null);
            boolean enabled = switch (type) {
            case APPLICATION_UPDATE -> s == null || s.isNotifyApplicationUpdates();
            case BADGE -> s == null || s.isNotifyBadges();
            case NEW_JOB -> s == null || s.isNotifyNewJobs();
            case VERIFICATION -> true;
        };
        if (!enabled) {
            return;
        }
        Notification n = new Notification();
        n.setUser(user);
        n.setType(type);
        n.setMessage(message);
        n.setSeen(false);
        n.setCreatedAt(LocalDateTime.now());
        notificationRepository.save(n);
    }

    /** READ: my notifications, newest first. */
    @Transactional(readOnly = true)
    public List<NotificationResponse> list(String email, boolean unreadOnly) {
        User user = findUser(email);
        List<Notification> list = unreadOnly
                ? notificationRepository.findByUserIdAndSeenFalseOrderByCreatedAtDesc(user.getId())
                : notificationRepository.findByUserIdOrderByCreatedAtDesc(user.getId());
        return list.stream().map(this::toResponse).toList();
    }

    /** READ: how many are unread (for the bell icon later). */
    @Transactional(readOnly = true)
    public long unreadCount(String email) {
        return notificationRepository.countByUserIdAndSeenFalse(findUser(email).getId());
    }

    /** UPDATE: mark one as read. */
    @Transactional
    public NotificationResponse markRead(String email, Long id) {
        Notification n = findOwned(email, id);
        n.setSeen(true);
        return toResponse(notificationRepository.save(n));
    }

    /** UPDATE: mark all of mine as read. */
    @Transactional
    public void markAllRead(String email) {
        User user = findUser(email);
        List<Notification> unread = notificationRepository.findByUserIdAndSeenFalseOrderByCreatedAtDesc(user.getId());
        unread.forEach(n -> n.setSeen(true));
        notificationRepository.saveAll(unread);
    }

    /** DELETE */
    @Transactional
    public void delete(String email, Long id) {
        notificationRepository.delete(findOwned(email, id));
    }

    // ---------- helpers ----------

    private User findUser(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Account no longer exists"));
    }

    private Notification findOwned(String email, Long id) {
        User user = findUser(email);
        Notification n = notificationRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Notification not found"));
        if (!n.getUser().getId().equals(user.getId())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "This is not your notification");
        }
        return n;
    }

    private NotificationResponse toResponse(Notification n) {
        return new NotificationResponse(n.getNotificationId(), n.getType(), n.getMessage(),
                n.isSeen(), n.getCreatedAt());
    }
}