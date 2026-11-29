package com.csit321g6.TSK.UniEarn.service;

import com.csit321g6.TSK.UniEarn.dto.BadgeResponse;
import com.csit321g6.TSK.UniEarn.model.Badge;
import com.csit321g6.TSK.UniEarn.model.BadgeLevel;
import com.csit321g6.TSK.UniEarn.model.NotificationType;
import com.csit321g6.TSK.UniEarn.model.Rating;
import com.csit321g6.TSK.UniEarn.model.Student;
import com.csit321g6.TSK.UniEarn.repository.BadgeRepository;
import com.csit321g6.TSK.UniEarn.repository.RatingRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

/**
 * Class diagram: BadgeService (awardBadges, computeLevel).
 *
 * Badge rules (our project defaults):
 *  - A rating of 4 or 5 is a "good rating".
 *  - A student gets a BRONZE badge for a skill after the first good rating in that skill.
 *  - SILVER: at least 3 rated gigs in that skill and an average of 4.0 or higher.
 *  - GOLD:   at least 5 rated gigs in that skill and an average of 4.5 or higher.
 * Badges are created and changed only by this service, so the API only lets users READ them.
 */
@Service
public class BadgeService {

    public static final int GOOD_RATING_MIN = 4;

    private static final int SILVER_MIN_GIGS = 3;
    private static final double SILVER_MIN_AVERAGE = 4.0;
    private static final int GOLD_MIN_GIGS = 5;
    private static final double GOLD_MIN_AVERAGE = 4.5;

    private final BadgeRepository badgeRepository;
    private final RatingRepository ratingRepository;
    private final ProfileAccessService access;
    private final NotificationService notificationService;

    public BadgeService(BadgeRepository badgeRepository,
                        RatingRepository ratingRepository,
                        ProfileAccessService access,
                        NotificationService notificationService) {
        this.badgeRepository = badgeRepository;
        this.ratingRepository = ratingRepository;
        this.access = access;
        this.notificationService = notificationService;
    }

    // ---------- READ ----------

    /** READ: the logged-in student's own badges. */
    @Transactional(readOnly = true)
    public List<BadgeResponse> mine(String email) {
        Student student = access.currentStudent(email);
        return badgeRepository.findByStudentOrderByBadgeIdAsc(student).stream()
                .map(this::toResponse).toList();
    }

    /** READ: a student's badges, for the student or an employer they applied to. */
    @Transactional(readOnly = true)
    public List<BadgeResponse> forStudent(String email, Long studentId) {
        Student student = access.studentForViewing(email, studentId);
        return badgeRepository.findByStudentOrderByBadgeIdAsc(student).stream()
                .map(this::toResponse).toList();
    }

    /** READ one badge. */
    @Transactional(readOnly = true)
    public BadgeResponse get(String email, Long id) {
        Badge badge = badgeRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Badge not found"));
        access.studentForViewing(email, badge.getStudent().getStudentId());
        return toResponse(badge);
    }

    // ---------- AWARD (called by RatingService, not by a controller) ----------

    /**
     * Recalculates the student's badge for one skill after a rating was created, changed or deleted.
     * Creates the badge, changes its level, or removes it when no good rating is left.
     * When something changed, the student also gets a BADGE notification (it respects the
     * "notify badges" switch in Settings, which NotificationService checks).
     *
     * @return a short message such as "New badge earned: Tutoring (BRONZE)", or null if nothing changed
     */
    @Transactional
    public String refreshBadge(Student student, String skill) {
        String message = recalculate(student, skill);
        if (message != null) {
            notificationService.notify(student.getUser(), NotificationType.BADGE, message);
        }
        return message;
    }

    /** Does the actual work of refreshBadge (create, change or remove the badge). */
    private String recalculate(Student student, String skill) {
        String cleanSkill = skill.trim();
        List<Rating> ratings = ratingRepository.findAllForStudentSkill(student, cleanSkill);
        boolean hasGoodRating = ratings.stream().anyMatch(Rating::isGoodRating);
        Optional<Badge> existing = badgeRepository.findByStudentAndSkillIgnoreCase(student, cleanSkill);

        // No good rating (left): no badge for this skill.
        if (!hasGoodRating) {
            ratings.forEach(r -> r.setBadge(null));
            if (existing.isPresent()) {
                ratingRepository.flush();
                badgeRepository.delete(existing.get());
                return "Badge removed: " + cleanSkill + " (no rating of " + GOOD_RATING_MIN + " or higher left)";
            }
            return null;
        }

        BadgeLevel level = computeLevel(ratings.size(), average(ratings));
        Badge badge;
        String message = null;

        if (existing.isEmpty()) {
            badge = new Badge();
            badge.setStudent(student);
            badge.setSkill(cleanSkill);
            badge.setLevel(level);
            badge.setDateEarned(LocalDate.now());
            badge = badgeRepository.save(badge);
            message = "New badge earned: " + cleanSkill + " (" + level + ")";
        } else {
            badge = existing.get();
            if (badge.getLevel() != level) {
                boolean up = level.ordinal() > badge.getLevel().ordinal();
                message = (up ? "Badge upgraded: " : "Badge level changed: ") + cleanSkill + " (" + level + ")";
                badge.setLevel(level);
            }
        }

        for (Rating r : ratings) {
            r.setBadge(badge);   // ERD: the rating "counts toward" the badge
        }
        return message;
    }

    /** Class diagram: BadgeService.computeLevel(completedGigs, averageRating). */
    public BadgeLevel computeLevel(int completedGigs, double averageRating) {
        if (completedGigs >= GOLD_MIN_GIGS && averageRating >= GOLD_MIN_AVERAGE) {
            return BadgeLevel.GOLD;
        }
        if (completedGigs >= SILVER_MIN_GIGS && averageRating >= SILVER_MIN_AVERAGE) {
            return BadgeLevel.SILVER;
        }
        return BadgeLevel.BRONZE;
    }

    // ---------- helpers ----------

    private double average(List<Rating> ratings) {
        return ratings.stream().mapToInt(Rating::getScore).average().orElse(0);
    }

    private BadgeResponse toResponse(Badge b) {
        List<Rating> ratings = ratingRepository.findAllForStudentSkill(b.getStudent(), b.getSkill());
        int gigs = ratings.size();
        double avg = Math.round(average(ratings) * 100.0) / 100.0;

        BadgeLevel next = nextLevel(b.getLevel());
        int gigsToNext = (next == null) ? 0 : Math.max(0, minGigs(next) - gigs);
        Double nextMinAverage = (next == null) ? null : minAverage(next);

        return new BadgeResponse(b.getBadgeId(), b.getSkill(), b.getLevel(), b.getDateEarned(),
                gigs, avg, next, gigsToNext, nextMinAverage);
    }

    private BadgeLevel nextLevel(BadgeLevel level) {
        return switch (level) {
            case BRONZE -> BadgeLevel.SILVER;
            case SILVER -> BadgeLevel.GOLD;
            case GOLD -> null;
        };
    }

    private int minGigs(BadgeLevel level) {
        return level == BadgeLevel.GOLD ? GOLD_MIN_GIGS : SILVER_MIN_GIGS;
    }

    private double minAverage(BadgeLevel level) {
        return level == BadgeLevel.GOLD ? GOLD_MIN_AVERAGE : SILVER_MIN_AVERAGE;
    }
}
