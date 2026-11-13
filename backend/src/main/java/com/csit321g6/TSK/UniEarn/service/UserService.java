package com.csit321g6.TSK.UniEarn.service;

import com.csit321g6.TSK.UniEarn.dto.ChangePasswordRequest;
import com.csit321g6.TSK.UniEarn.dto.UpdateProfileRequest;
import com.csit321g6.TSK.UniEarn.dto.UserResponse;
import com.csit321g6.TSK.UniEarn.model.Employer;
import com.csit321g6.TSK.UniEarn.model.Role;
import com.csit321g6.TSK.UniEarn.model.Student;
import com.csit321g6.TSK.UniEarn.model.User;
import com.csit321g6.TSK.UniEarn.repository.EmployerRepository;
import com.csit321g6.TSK.UniEarn.repository.StudentRepository;
import com.csit321g6.TSK.UniEarn.repository.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class UserService {

    private final UserRepository userRepository;
    private final StudentRepository studentRepository;
    private final EmployerRepository employerRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthService authService;

    public UserService(UserRepository userRepository,
                       StudentRepository studentRepository,
                       EmployerRepository employerRepository,
                       PasswordEncoder passwordEncoder,
                       AuthService authService) {
        this.userRepository = userRepository;
        this.studentRepository = studentRepository;
        this.employerRepository = employerRepository;
        this.passwordEncoder = passwordEncoder;
        this.authService = authService;
    }

    @Transactional
    public UserResponse updateProfile(String email, UpdateProfileRequest req) {
        User user = findUser(email);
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

    @Transactional
    public void deleteAccount(String email) {
        User user = findUser(email);
        studentRepository.findByUserId(user.getId()).ifPresent(studentRepository::delete);
        employerRepository.findByUserId(user.getId()).ifPresent(employerRepository::delete);
        studentRepository.flush();
        userRepository.delete(user);
    }

    private User findUser(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Account no longer exists"));
    }

    private boolean isBlank(String s) {
        return s == null || s.isBlank();
    }
}