package com.csit321g6.TSK.UniEarn.service;

import com.csit321g6.TSK.UniEarn.dto.ApplicationResponse;
import com.csit321g6.TSK.UniEarn.dto.ApplyRequest;
import com.csit321g6.TSK.UniEarn.model.*;
import com.csit321g6.TSK.UniEarn.repository.*;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDate;
import java.util.List;

@Service
public class ApplicationService {

    private final ApplicationRepository applicationRepository;
    private final JobRepository jobRepository;
    private final StudentRepository studentRepository;
    private final EmployerRepository employerRepository;
    private final UserRepository userRepository;
    private final NotificationService notificationService;
    private final ExperienceService experienceService;

    public ApplicationService(ApplicationRepository applicationRepository,
                          JobRepository jobRepository,
                          StudentRepository studentRepository,
                          EmployerRepository employerRepository,
                          UserRepository userRepository,
                          NotificationService notificationService,
                          ExperienceService experienceService) {
    this.applicationRepository = applicationRepository;
    this.jobRepository = jobRepository;
    this.studentRepository = studentRepository;
    this.employerRepository = employerRepository;
    this.userRepository = userRepository;
    this.notificationService = notificationService;
    this.experienceService = experienceService;
}

    /** CREATE: a student applies to an open job. */
    @Transactional
    public ApplicationResponse apply(String email, ApplyRequest req) {
        Student student = currentStudent(email);
        Job job = findJob(req.jobId());
        if (job.getStatus() != JobStatus.OPEN) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "This job is closed");
        }
        if (applicationRepository.existsByStudentAndJob(student, job)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "You already applied to this job");
        }
        Application application = new Application();
        application.setStudent(student);
        application.setJob(job);
        application.setStatus(ApplicationStatus.PENDING);
        application.setAppliedDate(LocalDate.now());
        Application saved = applicationRepository.save(application);
        notificationService.notify(job.getEmployer().getUser(), NotificationType.APPLICATION_UPDATE,
                student.getUser().getName() + " applied to your job: " + job.getTitle());
        return toResponse(saved);
    }

    /** READ: the student's own applications, optionally filtered by status. */
    @Transactional(readOnly = true)
    public List<ApplicationResponse> mine(String email, ApplicationStatus status) {
        Student student = currentStudent(email);
        List<Application> list = (status == null)
                ? applicationRepository.findByStudentOrderByApplicationIdDesc(student)
                : applicationRepository.findByStudentAndStatusOrderByApplicationIdDesc(student, status);
        return list.stream().map(this::toResponse).toList();
    }

    /** READ: applicants of one job, for the employer who owns that job. */
    @Transactional(readOnly = true)
    public List<ApplicationResponse> forJob(String email, Long jobId, ApplicationStatus status) {
        Employer employer = currentEmployer(email);
        Job job = findJob(jobId);
        requireJobOwner(employer, job);
        List<Application> list = (status == null)
                ? applicationRepository.findByJobOrderByApplicationIdDesc(job)
                : applicationRepository.findByJobAndStatusOrderByApplicationIdDesc(job, status);
        return list.stream().map(this::toResponse).toList();
    }

    /** READ one: only the applicant or the job's employer may see it. */
    @Transactional(readOnly = true)
    public ApplicationResponse get(String email, Long id) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Account no longer exists"));
        Application a = findApplication(id);
        boolean isApplicant = a.getStudent().getUser().getId().equals(user.getId());
        boolean isJobOwner = a.getJob().getEmployer().getUser().getId().equals(user.getId());
        if (!isApplicant && !isJobOwner) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "You cannot view this application");
        }
        return toResponse(a);
    }

    /** UPDATE: PENDING -> ACCEPTED */
    @Transactional
    public ApplicationResponse accept(String email, Long id) {
        return changeStatus(email, id, ApplicationStatus.PENDING, ApplicationStatus.ACCEPTED,
                "Only pending applications can be accepted");
    }

    /** UPDATE: PENDING -> REJECTED */
    @Transactional
    public ApplicationResponse reject(String email, Long id) {
        return changeStatus(email, id, ApplicationStatus.PENDING, ApplicationStatus.REJECTED,
                "Only pending applications can be rejected");
    }

    /** UPDATE: ACCEPTED -> COMPLETED (this is where ratings, badges and experience start later). */
    @Transactional
    public ApplicationResponse complete(String email, Long id) {
    ApplicationResponse response = changeStatus(email, id, ApplicationStatus.ACCEPTED, ApplicationStatus.COMPLETED,
            "Only accepted applications can be marked completed");
    experienceService.createForCompletedApplication(id);   // NEW
    return response;
}

    /** DELETE: a student withdraws their own PENDING application. */
    @Transactional
    public void withdraw(String email, Long id) {
        Student student = currentStudent(email);
        Application a = findApplication(id);
        if (!a.getStudent().getStudentId().equals(student.getStudentId())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "You can only withdraw your own applications");
        }
        if (a.getStatus() != ApplicationStatus.PENDING) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Only pending applications can be withdrawn");
        }
        applicationRepository.delete(a);
    }

    // ---------- helpers ----------

    private ApplicationResponse changeStatus(String email, Long id,
                                             ApplicationStatus from, ApplicationStatus to, String errorMessage) {
        Employer employer = currentEmployer(email);
        Application a = findApplication(id);
        requireJobOwner(employer, a.getJob());
        if (a.getStatus() != from) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, errorMessage);
        }
        a.setStatus(to);
        Application saved = applicationRepository.save(a);
        notificationService.notify(a.getStudent().getUser(), NotificationType.APPLICATION_UPDATE,
                "Your application for " + a.getJob().getTitle() + " is now " + to.name());
        return toResponse(saved);
    }

    private void requireJobOwner(Employer employer, Job job) {
        if (!job.getEmployer().getEmployerId().equals(employer.getEmployerId())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "This is not your job");
        }
    }

    private Student currentStudent(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Account no longer exists"));
        return studentRepository.findByUserId(user.getId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.FORBIDDEN, "Only students can do this"));
    }

    private Employer currentEmployer(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Account no longer exists"));
        return employerRepository.findByUserId(user.getId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.FORBIDDEN, "Only employers can do this"));
    }

    private Job findJob(Long id) {
        return jobRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Job not found"));
    }

    private Application findApplication(Long id) {
        return applicationRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Application not found"));
    }

    private ApplicationResponse toResponse(Application a) {
        Job j = a.getJob();
        Student s = a.getStudent();
        return new ApplicationResponse(a.getApplicationId(), a.getStatus(), a.getAppliedDate(),
                j.getJobId(), j.getTitle(), j.getEmployer().getCompanyName(),
                s.getStudentId(), s.getUser().getName(), s.getSchool(), s.getCourse());
    }
}