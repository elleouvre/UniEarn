package com.csit321g6.TSK.UniEarn.model;

import jakarta.persistence.*;
import org.hibernate.annotations.OnDelete;
import org.hibernate.annotations.OnDeleteAction;

import java.time.LocalDate;

/**
 * ERD entity BADGE. One badge per student per skill (for example "Tutoring").
 * The level is worked out by BadgeService from the student's ratings for that skill.
 */
@Entity
@Table(name = "badges",
        uniqueConstraints = @UniqueConstraint(columnNames = {"student_id", "skill"}))
public class Badge {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "badge_id")
    private Long badgeId;

    /** If the student account is deleted, the database deletes their badges too. */
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "student_id", nullable = false)
    @OnDelete(action = OnDeleteAction.CASCADE)
    private Student student;

    @Column(nullable = false, length = 100)
    private String skill;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private BadgeLevel level = BadgeLevel.BRONZE;

    @Column(name = "date_earned", nullable = false)
    private LocalDate dateEarned;

    public Long getBadgeId() { return badgeId; }
    public void setBadgeId(Long badgeId) { this.badgeId = badgeId; }
    public Student getStudent() { return student; }
    public void setStudent(Student student) { this.student = student; }
    public String getSkill() { return skill; }
    public void setSkill(String skill) { this.skill = skill; }
    public BadgeLevel getLevel() { return level; }
    public void setLevel(BadgeLevel level) { this.level = level; }
    public LocalDate getDateEarned() { return dateEarned; }
    public void setDateEarned(LocalDate dateEarned) { this.dateEarned = dateEarned; }
}
