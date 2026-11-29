package com.csit321g6.TSK.UniEarn.model;

import jakarta.persistence.*;

import java.time.LocalDate;

/**
 * ERD entity RATING. An employer rates a student once per COMPLETED application (score 1 to 5).
 * "badge" is the badge this rating counts toward; it is filled in by BadgeService.
 */
@Entity
@Table(name = "ratings")
public class Rating {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "rating_id")
    private Long ratingId;

    @OneToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "application_id", nullable = false, unique = true)
    private Application application;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "badge_id")
    private Badge badge;

    @Column(nullable = false)
    private int score;

    @Column(length = 1000)
    private String comment;

    @Column(name = "rated_date", nullable = false)
    private LocalDate ratedDate;

    /** Class diagram: Rating.isGoodRating(). */
    public boolean isGoodRating() { return score >= 4; }

    public Long getRatingId() { return ratingId; }
    public void setRatingId(Long ratingId) { this.ratingId = ratingId; }
    public Application getApplication() { return application; }
    public void setApplication(Application application) { this.application = application; }
    public Badge getBadge() { return badge; }
    public void setBadge(Badge badge) { this.badge = badge; }
    public int getScore() { return score; }
    public void setScore(int score) { this.score = score; }
    public String getComment() { return comment; }
    public void setComment(String comment) { this.comment = comment; }
    public LocalDate getRatedDate() { return ratedDate; }
    public void setRatedDate(LocalDate ratedDate) { this.ratedDate = ratedDate; }
}
