package com.csit321g6.TSK.UniEarn.service;

import com.csit321g6.TSK.UniEarn.dto.CreateRatingRequest;
import com.csit321g6.TSK.UniEarn.dto.RatingResponse;
import com.csit321g6.TSK.UniEarn.dto.UpdateRatingRequest;
import com.csit321g6.TSK.UniEarn.model.*;
import com.csit321g6.TSK.UniEarn.repository.ApplicationRepository;
import com.csit321g6.TSK.UniEarn.repository.RatingRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDate;
import java.util.List;

/** Employers rate students for COMPLETED gigs; every change recalculates the student's badge. */
@Service
public class RatingService {

    private final RatingRepository ratingRepository;
    private final ApplicationRepository applicationRepository;
    private final BadgeService badgeService;
    private final ProfileAccessService access;

    public RatingService(RatingRepository ratingRepository,
                         ApplicationRepository applicationRepository,
                         BadgeService badgeService,
                         ProfileAccessService access) {
        this.ratingRepository = ratingRepository;
        this.applicationRepository = applicationRepository;
        this.badgeService = badgeService;
        this.access = access;
    }

    /** CREATE (employer who owns the job): rate a completed gig once. */
    @Transactional
    public RatingResponse create(String email, CreateRatingRequest req) {
        Employer employer = access.currentEmployer(email);
        Application application = applicationRepository.findById(req.applicationId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Application not found"));
        requireJobOwner(employer, application);

        if (application.getStatus() != ApplicationStatus.COMPLETED) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Only completed gigs can be rated");
        }
        if (ratingRepository.existsByApplication(application)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "This gig is already rated");
        }

        Rating rating = new Rating();
        rating.setApplication(application);
        rating.setScore(req.score());
        rating.setComment(clean(req.comment()));
        rating.setRatedDate(LocalDate.now());
        rating = ratingRepository.save(rating);

        String badgeMessage = badgeService.refreshBadge(application.getStudent(), application.getJob().getSkill());
        return toResponse(rating, badgeMessage);
    }

    /** READ (students only): the ratings I received. */
    @Transactional(readOnly = true)
    public List<RatingResponse> mine(String email) {
        Student student = access.currentStudent(email);
        return ratingRepository.findAllForStudent(student).stream()
                .map(r -> toResponse(r, null)).toList();
    }

    /** READ one: only the rated student or the employer who gave it. */
    @Transactional(readOnly = true)
    public RatingResponse get(String email, Long id) {
        Rating rating = findRating(id);
        requireParticipant(email, rating);
        return toResponse(rating, null);
    }

    /** READ: the rating of one application (404 if the gig has not been rated yet). */
    @Transactional(readOnly = true)
    public RatingResponse forApplication(String email, Long applicationId) {
        Application application = applicationRepository.findById(applicationId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Application not found"));
        Rating rating = ratingRepository.findByApplication(application)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "This gig has not been rated yet"));
        requireParticipant(email, rating);
        return toResponse(rating, null);
    }

    /** UPDATE (employer who gave it): change score or comment. The badge is recalculated. */
    @Transactional
    public RatingResponse update(String email, Long id, UpdateRatingRequest req) {
        Employer employer = access.currentEmployer(email);
        Rating rating = findRating(id);
        requireJobOwner(employer, rating.getApplication());

        rating.setScore(req.score());
        rating.setComment(clean(req.comment()));
        ratingRepository.save(rating);

        Application application = rating.getApplication();
        String badgeMessage = badgeService.refreshBadge(application.getStudent(), application.getJob().getSkill());
        return toResponse(rating, badgeMessage);
    }

    /** DELETE (employer who gave it): remove the rating. The badge is recalculated. */
    @Transactional
    public void delete(String email, Long id) {
        Employer employer = access.currentEmployer(email);
        Rating rating = findRating(id);
        requireJobOwner(employer, rating.getApplication());

        Application application = rating.getApplication();
        ratingRepository.delete(rating);
        badgeService.refreshBadge(application.getStudent(), application.getJob().getSkill());
    }

    // ---------- helpers ----------

    private void requireJobOwner(Employer employer, Application application) {
        Long ownerId = application.getJob().getEmployer().getEmployerId();
        if (!ownerId.equals(employer.getEmployerId())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "This is not your job");
        }
    }

    private void requireParticipant(String email, Rating rating) {
        User user = access.currentUser(email);
        Application a = rating.getApplication();
        boolean isStudent = a.getStudent().getUser().getId().equals(user.getId());
        boolean isEmployer = a.getJob().getEmployer().getUser().getId().equals(user.getId());
        if (!isStudent && !isEmployer) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "You cannot view this rating");
        }
    }

    private Rating findRating(Long id) {
        return ratingRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Rating not found"));
    }

    private String clean(String comment) {
        return (comment == null || comment.isBlank()) ? null : comment.trim();
    }

    private RatingResponse toResponse(Rating r, String badgeMessage) {
        Application a = r.getApplication();
        Badge badge = r.getBadge();
        return new RatingResponse(
                r.getRatingId(), a.getApplicationId(), r.getScore(), r.getComment(), r.getRatedDate(),
                a.getJob().getTitle(), a.getJob().getEmployer().getCompanyName(),
                a.getStudent().getStudentId(), a.getStudent().getUser().getName(),
                badge == null ? null : badge.getSkill(),
                badge == null ? null : badge.getLevel(),
                badgeMessage);
    }
}
