package com.csit321g6.TSK.UniEarn.service;

import com.csit321g6.TSK.UniEarn.dto.SettingsRequest;
import com.csit321g6.TSK.UniEarn.dto.SettingsResponse;
import com.csit321g6.TSK.UniEarn.model.User;
import com.csit321g6.TSK.UniEarn.model.UserSettings;
import com.csit321g6.TSK.UniEarn.repository.UserRepository;
import com.csit321g6.TSK.UniEarn.repository.UserSettingsRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class SettingsService {

    private final UserSettingsRepository settingsRepository;
    private final UserRepository userRepository;

    public SettingsService(UserSettingsRepository settingsRepository, UserRepository userRepository) {
        this.settingsRepository = settingsRepository;
        this.userRepository = userRepository;
    }

    /** READ: returns the user's settings, creating the defaults (all ON) the first time. */
    @Transactional
    public SettingsResponse get(String email) {
        return toResponse(getOrCreate(email));
    }

    /** UPDATE */
    @Transactional
    public SettingsResponse update(String email, SettingsRequest req) {
        UserSettings s = getOrCreate(email);
        s.setNotifyNewJobs(req.notifyNewJobs());
        s.setNotifyApplicationUpdates(req.notifyApplicationUpdates());
        s.setNotifyBadges(req.notifyBadges());
        s.setShowProfileToEmployers(req.showProfileToEmployers());
        return toResponse(settingsRepository.save(s));
    }

    private UserSettings getOrCreate(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Account no longer exists"));
        return settingsRepository.findByUserId(user.getId()).orElseGet(() -> {
            UserSettings s = new UserSettings();
            s.setUser(user);
            return settingsRepository.save(s);
        });
    }

    private SettingsResponse toResponse(UserSettings s) {
        return new SettingsResponse(s.isNotifyNewJobs(), s.isNotifyApplicationUpdates(),
                s.isNotifyBadges(), s.isShowProfileToEmployers());
    }
}