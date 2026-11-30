package com.csit321g6.TSK.UniEarn.service;

import com.csit321g6.TSK.UniEarn.dto.BadgeResponse;
import com.csit321g6.TSK.UniEarn.dto.ExperienceResponse;
import com.csit321g6.TSK.UniEarn.dto.ResumeResponse;
import com.csit321g6.TSK.UniEarn.model.ApplicationStatus;
import com.csit321g6.TSK.UniEarn.model.Rating;
import com.csit321g6.TSK.UniEarn.model.Student;
import com.csit321g6.TSK.UniEarn.repository.ApplicationRepository;
import com.csit321g6.TSK.UniEarn.repository.RatingRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

/**
 * Builds the auto-updating resume by putting together data that already exists:
 * badges, experience, completed gigs and ratings. Nothing is stored in a new table.
 */
@Service
public class ResumeService {

    private final ProfileAccessService access;
    private final BadgeService badgeService;
    private final ExperienceService experienceService;
    private final RatingRepository ratingRepository;
    private final ApplicationRepository applicationRepository;

    public ResumeService(ProfileAccessService access,
                         BadgeService badgeService,
                         ExperienceService experienceService,
                         RatingRepository ratingRepository,
                         ApplicationRepository applicationRepository) {
        this.access = access;
        this.badgeService = badgeService;
        this.experienceService = experienceService;
        this.ratingRepository = ratingRepository;
        this.applicationRepository = applicationRepository;
    }

    /** READ (students only): my own resume. */
    @Transactional(readOnly = true)
    public ResumeResponse mine(String email) {
        Student student = access.currentStudent(email);
        return build(email, student);
    }

    /**
     * READ: a student's resume. The student themselves, or an employer the student applied to
     * (unless the student hid their profile). ProfileAccessService enforces both rules.
     */
    @Transactional(readOnly = true)
    public ResumeResponse forStudent(String email, Long studentId) {
        Student student = access.studentForViewing(email, studentId);
        return build(email, student);
    }

    private ResumeResponse build(String email, Student student) {
        Long studentId = student.getStudentId();

        List<BadgeResponse> badges = badgeService.forStudent(email, studentId);
        List<ExperienceResponse> experiences = experienceService.forStudent(email, studentId);

        int completedGigs = applicationRepository
                .findByStudentAndStatusOrderByApplicationIdDesc(student, ApplicationStatus.COMPLETED)
                .size();

        List<Rating> ratings = ratingRepository.findAllForStudent(student);
        Double averageRating = null;
        if (!ratings.isEmpty()) {
            double avg = ratings.stream().mapToInt(Rating::getScore).average().orElse(0);
            averageRating = Math.round(avg * 100.0) / 100.0;
        }

        return new ResumeResponse(
                studentId,
                student.getUser().getName(),
                student.getUser().getEmail(),
                student.getSchool(),
                student.getCourse(),
                completedGigs,
                averageRating,
                badges,
                experiences);
    }
}