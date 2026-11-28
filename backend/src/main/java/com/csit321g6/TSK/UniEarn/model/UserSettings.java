package com.csit321g6.TSK.UniEarn.model;

import jakarta.persistence.*;
import org.hibernate.annotations.OnDelete;
import org.hibernate.annotations.OnDeleteAction;

/** Per-user toggles for the Settings screen. Not in the original ERD: add it to your diagrams. */
@Entity
@Table(name = "user_settings")
public class UserSettings {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "settings_id")
    private Long settingsId;

    // ON DELETE CASCADE: deleting the user automatically deletes their settings row.
    @OneToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false, unique = true)
    @OnDelete(action = OnDeleteAction.CASCADE)
    private User user;

    @Column(name = "notify_new_jobs", nullable = false)
    private boolean notifyNewJobs = true;

    @Column(name = "notify_application_updates", nullable = false)
    private boolean notifyApplicationUpdates = true;

    @Column(name = "notify_badges", nullable = false)
    private boolean notifyBadges = true;

    @Column(name = "show_profile_to_employers", nullable = false)
    private boolean showProfileToEmployers = true;

    public Long getSettingsId() { return settingsId; }
    public void setSettingsId(Long settingsId) { this.settingsId = settingsId; }
    public User getUser() { return user; }
    public void setUser(User user) { this.user = user; }
    public boolean isNotifyNewJobs() { return notifyNewJobs; }
    public void setNotifyNewJobs(boolean notifyNewJobs) { this.notifyNewJobs = notifyNewJobs; }
    public boolean isNotifyApplicationUpdates() { return notifyApplicationUpdates; }
    public void setNotifyApplicationUpdates(boolean notifyApplicationUpdates) { this.notifyApplicationUpdates = notifyApplicationUpdates; }
    public boolean isNotifyBadges() { return notifyBadges; }
    public void setNotifyBadges(boolean notifyBadges) { this.notifyBadges = notifyBadges; }
    public boolean isShowProfileToEmployers() { return showProfileToEmployers; }
    public void setShowProfileToEmployers(boolean showProfileToEmployers) { this.showProfileToEmployers = showProfileToEmployers; }
}