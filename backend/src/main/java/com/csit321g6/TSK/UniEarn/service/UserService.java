package com.csit321g6.TSK.UniEarn.service;

import com.csit321g6.TSK.UniEarn.dto.ChangePasswordRequest;
import com.csit321g6.TSK.UniEarn.dto.UpdateProfileRequest;
import com.csit321g6.TSK.UniEarn.dto.UserResponse;
import com.csit321g6.TSK.UniEarn.model.Application;
import com.csit321g6.TSK.UniEarn.model.Employer;
import com.csit321g6.TSK.UniEarn.model.Job;
import com.csit321g6.TSK.UniEarn.model.Rating;
import com.csit321g6.TSK.UniEarn.model.Role;
import com.csit321g6.TSK.UniEarn.model.Student;
import com.csit321g6.TSK.UniEarn.model.User;
import com.csit321g6.TSK.UniEarn.repository.ApplicationRepository;
import com.csit321g6.TSK.UniEarn.repository.BadgeRepository;
import com.csit321g6.TSK.UniEarn.repository.ClassScheduleRepository;
import com.csit321g6.TSK.UniEarn.repository.EmployerRepository;
import com.csit321g6.TSK.UniEarn.repository.ExperienceRepository;
import com.csit321g6.TSK.UniEarn.repository.JobRepository;
import com.csit321g6.TSK.UniEarn.repository.RatingRepository;
import com.csit321g6.TSK.UniEarn.repository.SavedJobRepository;
import com.csit321g6.TSK.UniEarn.repository.StudentRepository;
import com.csit321g6.TSK.UniEarn.repository.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@Service
public class UserService {

    private final UserRepository userRepository;
    private final StudentRepository studentRepository;
    private final EmployerRepository employerRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthService authService;
    private final ApplicationRepository applicationRepository;
    private final RatingRepository ratingRepository;
    private final ExperienceRepository experienceRepository;
    private final SavedJobRepository savedJobRepository;
    private final ClassScheduleRepository classScheduleRepository;
    private final BadgeRepository badgeRepository;
    private final JobRepository jobRepository;
    private final BadgeService badgeService;

    public UserService(UserRepository userRepository,
                       StudentRepository studentRepository,
                       EmployerRepository employerRepository,
                       PasswordEncoder passwordEncoder,
                       AuthService authService,
                       ApplicationRepository applicationRepository,
                       RatingRepository ratingRepository,
                       ExperienceRepository experienceRepository,
                       SavedJobRepository savedJobRepository,
                       ClassScheduleRepository classScheduleRepository,
                       BadgeRepository badgeRepository,
                       JobRepository jobRepository,
                       BadgeService badgeService) {
        this.userRepository = userRepository;
        this.studentRepository = studentRepository;
        this.employerRepository = employerRepository;
        this.passwordEncoder = passwordEncoder;
        this.authService = authService;
        this.applicationRepository = applicationRepository;
        this.ratingRepository = ratingRepository;
        this.experienceRepository = experienceRepository;
        this.savedJobRepository = savedJobRepository;
        this.classScheduleRepository = classScheduleRepository;
        this.badgeRepository = badgeRepository;
        this.jobRepository = jobRepository;
        this.badgeService = badgeService;
    }

    @Transactional
    public UserResponse updateProfile(String email, UpdateProfileRequest req) {
        User user = findUser(email);
        if (user.getRole() == Role.ADMIN) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Admin accounts have no profile to edit");
        }
        user.setName(req.name().trim());

        if (user.getRole() == Role.STUDENT) {
            if (isBlank(req.school()) || isBlank(req.course())) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "School and course are required for students");
            }
            Student student = studentRepository.findByUserId(user.getId())
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Student profile not found"));
            student.setSchool(req.school().trim());
            student.setCourse(req.course().trim());
            studentRepository.save(student);
        } else {
            if (isBlank(req.companyName())) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Company name is required for employers");
            }
            Employer employer = employerRepository.findByUserId(user.getId())
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Employer profile not found"));
            employer.setCompanyName(req.companyName().trim());
            employer.setAddress(isBlank(req.address()) ? null : req.address().trim());
            employerRepository.save(employer);
        }

        userRepository.save(user);
        return authService.currentUser(email);
    }

    @Transactional
    public void changePassword(String email, ChangePasswordRequest req) {
        User user = findUser(email);
        if (!passwordEncoder.matches(req.currentPassword(), user.getPassword())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Current password is incorrect");
        }
        user.setPassword(passwordEncoder.encode(req.newPassword()));
        userRepository.save(user);
    }

    /**
     * DELETE the account and everything that points at it. One transaction: if any step fails,
     * nothing is deleted. Settings and notifications are removed by the database (ON DELETE CASCADE).
     */
    @Transactional
    public void deleteAccount(String email) {
        User user = findUser(email);

        studentRepository.findByUserId(user.getId()).ifPresent(student -> {
            deleteStudentData(student);
            studentRepository.delete(student);
        });

        employerRepository.findByUserId(user.getId()).ifPresent(employer -> {
            deleteEmployerData(employer);
            employerRepository.delete(employer);
        });

        studentRepository.flush();
        userRepository.delete(user);
    }

    /** Order matters: things that point at other things are deleted first. */
    private void deleteStudentData(Student student) {
        List<Application> applications = applicationRepository.findByStudentOrderByApplicationIdDesc(student);

        // 1. ratings of the student's applications
        for (Application a : applications) {
            ratingRepository.findByApplication(a).ifPresent(ratingRepository::delete);
        }
        ratingRepository.flush();

        // 2. the student's experiences (they point at applications)
        experienceRepository.deleteAll(experienceRepository.findByStudentOrderByStartDateDescExperienceIdDesc(student));
        experienceRepository.flush();

        // 3. the applications
        applicationRepository.deleteAll(applications);
        applicationRepository.flush();

        // 4. rows that only store plain ids (no database foreign key)
        savedJobRepository.deleteByStudentId(student.getStudentId());
        classScheduleRepository.deleteByStudentId(student.getStudentId());

        // 5. badges (their ratings are already gone)
        badgeRepository.deleteAll(badgeRepository.findByStudentOrderByBadgeIdAsc(student));
        badgeRepository.flush();
    }

    private void deleteEmployerData(Employer employer) {
        // Students whose badges depend on ratings we are about to delete.
        Map<String, AffectedBadge> affected = new LinkedHashMap<>();

        List<Job> jobs = jobRepository.findByEmployerOrderByPostedAtDesc(employer);
        for (Job job : jobs) {
            List<Application> applications = applicationRepository.findByJobOrderByApplicationIdDesc(job);

            for (Application a : applications) {
                Optional<Rating> rating = ratingRepository.findByApplication(a);
                if (rating.isPresent()) {
                    ratingRepository.delete(rating.get());
                    String key = a.getStudent().getStudentId() + "|" + job.getSkill().toLowerCase();
                    affected.putIfAbsent(key, new AffectedBadge(a.getStudent(), job.getSkill()));
                }
                // The student keeps the experience (it stores the job title and company as text);
                // only the link to the application is removed.
                experienceRepository.findByApplication(a).ifPresent(e -> e.setApplication(null));
            }
            ratingRepository.flush();
            experienceRepository.flush();

            applicationRepository.deleteAll(applications);
            applicationRepository.flush();

            savedJobRepository.deleteByJobId(job.getJobId());
            jobRepository.delete(job);
        }
        jobRepository.flush();

        // Badges must match the ratings that are left.
        for (AffectedBadge ab : affected.values()) {
            badgeService.refreshBadge(ab.student(), ab.skill());
        }
    }

    private record AffectedBadge(Student student, String skill) {}

    private User findUser(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Account no longer exists"));
    }

    private boolean isBlank(String s) {
        return s == null || s.isBlank();
    }
}