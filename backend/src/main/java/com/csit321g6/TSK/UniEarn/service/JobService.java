package com.csit321g6.TSK.UniEarn.service;

import java.time.DayOfWeek;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.time.format.DateTimeFormatter;
import java.time.format.TextStyle;
import java.util.Comparator;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import java.util.TreeSet;
import java.util.stream.Collectors;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.csit321g6.TSK.UniEarn.dto.JobRequest;
import com.csit321g6.TSK.UniEarn.dto.JobResponse;
import com.csit321g6.TSK.UniEarn.model.ClassSchedule;
import com.csit321g6.TSK.UniEarn.model.Employer;
import com.csit321g6.TSK.UniEarn.model.Job;
import com.csit321g6.TSK.UniEarn.model.JobStatus;
import com.csit321g6.TSK.UniEarn.model.NotificationType;
import com.csit321g6.TSK.UniEarn.model.Role;
import com.csit321g6.TSK.UniEarn.model.Student;
import com.csit321g6.TSK.UniEarn.model.User;
import com.csit321g6.TSK.UniEarn.repository.ApplicationRepository;
import com.csit321g6.TSK.UniEarn.repository.ClassScheduleRepository;
import com.csit321g6.TSK.UniEarn.repository.EmployerRepository;
import com.csit321g6.TSK.UniEarn.repository.JobRepository;
import com.csit321g6.TSK.UniEarn.repository.SavedJobRepository;
import com.csit321g6.TSK.UniEarn.repository.StudentRepository;
import com.csit321g6.TSK.UniEarn.repository.UserRepository;

@Service
public class JobService {

    // used when there is no maxPay, so null never reaches the query
    private static final double MAX_PAY = 999_999_999.0;

    private final JobRepository jobRepository;
    private final UserRepository userRepository;
    private final EmployerRepository employerRepository;
    private final ApplicationRepository applicationRepository;
    private final StudentRepository studentRepository;
    private final ClassScheduleRepository classScheduleRepository;
    private final NotificationService notificationService;
    private final SavedJobRepository savedJobRepository;

    public JobService(JobRepository jobRepository,
                      UserRepository userRepository,
                      EmployerRepository employerRepository,
                      ApplicationRepository applicationRepository,
                      StudentRepository studentRepository,
                      ClassScheduleRepository classScheduleRepository,
                      NotificationService notificationService,
                      SavedJobRepository savedJobRepository) {
        this.jobRepository = jobRepository;
        this.userRepository = userRepository;
        this.employerRepository = employerRepository;
        this.applicationRepository = applicationRepository;
        this.studentRepository = studentRepository;
        this.classScheduleRepository = classScheduleRepository;
        this.notificationService = notificationService;
        this.savedJobRepository = savedJobRepository;
    }

    /** CREATE */
    @Transactional
    public JobResponse create(String email, JobRequest req) {
        Employer employer = currentEmployer(email);
        Job job = new Job();
        job.setEmployer(employer);
        applyRequest(job, req);
        job.setStatus(JobStatus.OPEN);
        job.setPostedAt(LocalDateTime.now());
        Job saved = jobRepository.save(job);
        notifyMatchingStudents(saved);
        return toResponse(saved, null);
    }

    // R-read list, open jobs only, newest first. filters are optional: keyword, skill, minPay, maxPay, location
    // fitsMySchedule=true is students only, only shows jobs with times that dont clash with their classes
    @Transactional(readOnly = true)
    public List<JobResponse> search(String email, String keyword, String skill,
                                    Double minPay, Double maxPay, String location,
                                    Boolean fitsMySchedule) {
        List<ClassSchedule> classes = studentClasses(email);
        boolean onlyFitting = Boolean.TRUE.equals(fitsMySchedule);
        if (onlyFitting && classes == null) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Only students can filter by their schedule");
        }
        if (minPay != null && maxPay != null && minPay > maxPay) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Minimum pay cannot be greater than maximum pay");
        }
        String k = keyword == null ? "" : keyword.trim();
        String s = skill == null ? "" : skill.trim();
        String l = location == null ? "" : location.trim();
        double min = minPay == null ? 0.0 : minPay;
        double max = maxPay == null ? MAX_PAY : maxPay;

        return jobRepository.search(JobStatus.OPEN, k, s, min, max, l).stream()
                .filter(j -> !onlyFitting || (hasStructuredTimes(j) && firstClash(j, classes) == null))
                .map(j -> toResponse(j, classes))
                .toList();
    }

    // R-read one, students also get conflictsWithMySchedule + conflictingClass
    @Transactional(readOnly = true)
    public JobResponse get(String email, Long id) {
        return toResponse(findJob(id), studentClasses(email));
    }

    /** READ (an employer's own jobs, open and closed) */
    @Transactional(readOnly = true)
    public List<JobResponse> mine(String email) {
        Employer employer = currentEmployer(email);
        return jobRepository.findByEmployerOrderByPostedAtDesc(employer).stream()
                .map(j -> toResponse(j, null))
                .toList();
    }

    /** UPDATE */
    @Transactional
    public JobResponse update(String email, Long id, JobRequest req) {
        Job job = findOwnedJob(email, id);
        applyRequest(job, req);
        return toResponse(jobRepository.save(job), null);
    }

    /** UPDATE (status): close a job so students no longer see it in the list. */
    @Transactional
    public JobResponse close(String email, Long id) {
        Job job = findOwnedJob(email, id);
        job.setStatus(JobStatus.CLOSED);
        return toResponse(jobRepository.save(job), null);
    }

    /** DELETE */
    @Transactional
    public void delete(String email, Long id) {
        Job job = findOwnedJob(email, id);
        if (applicationRepository.existsByJob(job)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "This job already has applications. Close it instead of deleting it.");
        }
        savedJobRepository.deleteByJobId(id);   // no leftover saved jobs when a job is deleted
        jobRepository.delete(job);
    }

    // ---------- helpers ----------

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

    /** Finds the job and makes sure it belongs to the logged-in employer. */
    private Job findOwnedJob(String email, Long id) {
        Employer employer = currentEmployer(email);
        Job job = findJob(id);
        if (!job.getEmployer().getEmployerId().equals(employer.getEmployerId())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "You can only change your own jobs");
        }
        return job;
    }

    private void applyRequest(Job job, JobRequest req) {
        validateWorkTime(req);
        job.setTitle(req.title().trim());
        job.setDescription(req.description().trim());
        job.setPay(req.pay());
        job.setLocation(req.location().trim());
        job.setSchedule(req.schedule().trim());
        job.setSkill(req.skill().trim());

        job.getWorkDays().clear();
        if (req.workDays() == null) {
            job.setStartTime(null);
            job.setEndTime(null);
        } else {
            job.getWorkDays().addAll(req.workDays());
            job.setStartTime(req.startTime());
            job.setEndTime(req.endTime());
        }
    }

    // workDays, startTime, endTime: all three or none. start must be before end, days cant be empty
    private void validateWorkTime(JobRequest req) {
        Set<DayOfWeek> days = req.workDays();
        LocalTime start = req.startTime();
        LocalTime end = req.endTime();
        if (days == null && start == null && end == null) {
            return;
        }
        if (days == null || start == null || end == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Work days, start time and end time must be given together");
        }
        if (days.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Work days must not be empty");
        }
        if (!start.isBefore(end)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Start time must be before end time");
        }
    }

    // task E: notify every student with no clash when a job with times is posted
    // notify() already skips students who turned off new job notifications
    private void notifyMatchingStudents(Job job) {
        if (!hasStructuredTimes(job)) {
            return;
        }
        DateTimeFormatter time = DateTimeFormatter.ofPattern("HH:mm");
        String days = new TreeSet<>(job.getWorkDays()).stream()
                .map(d -> d.getDisplayName(TextStyle.SHORT, Locale.ENGLISH))
                .collect(Collectors.joining(", "));
        String message = "New job that fits your schedule: " + job.getTitle() + " at "
                + job.getEmployer().getCompanyName() + " (" + days + " "
                + job.getStartTime().format(time) + "-" + job.getEndTime().format(time) + ")";

        Map<Long, List<ClassSchedule>> classesByStudent = classScheduleRepository.findAll().stream()
                .collect(Collectors.groupingBy(ClassSchedule::getStudentId));
        for (Student student : studentRepository.findAll()) {
            List<ClassSchedule> classes = classesByStudent.getOrDefault(student.getStudentId(), List.of());
            if (firstClash(job, classes) == null) {
                notificationService.notify(student.getUser(), NotificationType.NEW_JOB, message);
            }
        }
    }

    // the student's classes sorted by day then time, null if the viewer is not a student
    private List<ClassSchedule> studentClasses(String email) {
        if (email == null) {
            return null;
        }
        User user = userRepository.findByEmail(email).orElse(null);
        if (user == null || user.getRole() != Role.STUDENT) {
            return null;
        }
        Student student = studentRepository.findByUserId(user.getId()).orElse(null);
        if (student == null) {
            return null;
        }
        return classScheduleRepository.findByStudentId(student.getStudentId()).stream()
                .sorted(Comparator.comparing(ClassSchedule::getDayOfWeek).thenComparing(ClassSchedule::getStartTime))
                .toList();
    }

    private boolean hasStructuredTimes(Job j) {
        return j.getStartTime() != null && j.getEndTime() != null && !j.getWorkDays().isEmpty();
    }

    // clash = a class on one of the job's work days that shares time with the job. back-to-back is ok
    private ClassSchedule firstClash(Job j, List<ClassSchedule> classes) {
        for (ClassSchedule c : classes) {
            if (j.getWorkDays().contains(c.getDayOfWeek()) && c.overlaps(j.getStartTime(), j.getEndTime())) {
                return c;
            }
        }
        return null;
    }

    // studentClasses is null for employers so both conflict fields stay null
    private JobResponse toResponse(Job j, List<ClassSchedule> studentClasses) {
        Employer e = j.getEmployer();
        Boolean conflicts = null;
        String conflictingClass = null;
        if (studentClasses != null && hasStructuredTimes(j)) {
            ClassSchedule clash = firstClash(j, studentClasses);
            conflicts = clash != null;
            conflictingClass = clash == null ? null : clash.getSubject();
        }
        return new JobResponse(j.getJobId(), j.getTitle(), j.getDescription(), j.getPay(),
                j.getLocation(), j.getSchedule(), j.getSkill(), j.getStatus(), j.getPostedAt(),
                e.getEmployerId(), e.getCompanyName(), e.isVerified(),
                new TreeSet<>(j.getWorkDays()), j.getStartTime(), j.getEndTime(),
                conflicts, conflictingClass);
    }
}
