package com.csit321g6.TSK.UniEarn.service;

import com.csit321g6.TSK.UniEarn.model.Employer;
import com.csit321g6.TSK.UniEarn.model.Role;
import com.csit321g6.TSK.UniEarn.model.Student;
import com.csit321g6.TSK.UniEarn.model.User;
import com.csit321g6.TSK.UniEarn.model.UserSettings;
import com.csit321g6.TSK.UniEarn.repository.ApplicationRepository;
import com.csit321g6.TSK.UniEarn.repository.EmployerRepository;
import com.csit321g6.TSK.UniEarn.repository.StudentRepository;
import com.csit321g6.TSK.UniEarn.repository.UserRepository;
import com.csit321g6.TSK.UniEarn.repository.UserSettingsRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

/**
 * Small helper used by the Experience, Rating and Badge services:
 * finds "who is logged in" and decides who may look at a student's profile data.
 */
@Service
public class ProfileAccessService {

    private final UserRepository userRepository;
    private final StudentRepository studentRepository;
    private final EmployerRepository employerRepository;
    private final ApplicationRepository applicationRepository;
    private final UserSettingsRepository settingsRepository;

    public ProfileAccessService(UserRepository userRepository,
                                StudentRepository studentRepository,
                                EmployerRepository employerRepository,
                                ApplicationRepository applicationRepository,
                                UserSettingsRepository settingsRepository) {
        this.userRepository = userRepository;
        this.studentRepository = studentRepository;
        this.employerRepository = employerRepository;
        this.applicationRepository = applicationRepository;
        this.settingsRepository = settingsRepository;
    }

    @Transactional(readOnly = true)
    public User currentUser(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Account no longer exists"));
    }

    @Transactional(readOnly = true)
    public Student currentStudent(String email) {
        User user = currentUser(email);
        return studentRepository.findByUserId(user.getId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.FORBIDDEN, "Only students can do this"));
    }

    @Transactional(readOnly = true)
    public Employer currentEmployer(String email) {
        User user = currentUser(email);
        return employerRepository.findByUserId(user.getId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.FORBIDDEN, "Only employers can do this"));
    }

    /**
     * Returns the student whose badges or experience are being viewed.
     * Allowed: the student themselves, or an employer the student has applied to
     * (unless the student turned off "show profile to employers" in Settings).
     */
    @Transactional(readOnly = true)
    public Student studentForViewing(String email, Long studentId) {
        Student target = studentRepository.findById(studentId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Student not found"));
        User user = currentUser(email);

        if (user.getRole() == Role.STUDENT) {
            if (!target.getUser().getId().equals(user.getId())) {
                throw new ResponseStatusException(HttpStatus.FORBIDDEN, "You can only view your own profile");
            }
            return target;
        }

        Employer employer = employerRepository.findByUserId(user.getId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.FORBIDDEN, "Only employers can do this"));
        boolean applied = applicationRepository.findByStudentOrderByApplicationIdDesc(target).stream()
                .anyMatch(a -> a.getJob().getEmployer().getEmployerId().equals(employer.getEmployerId()));
        if (!applied) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "This student has not applied to any of your jobs");
        }

        // Settings screen: the student can hide their profile (badges and experience) from employers.
        boolean visibleToEmployers = settingsRepository.findByUserId(target.getUser().getId())
                .map(UserSettings::isShowProfileToEmployers)
                .orElse(true);
        if (!visibleToEmployers) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "This student's profile is private");
        }
        return target;
    }
}
