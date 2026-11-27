package com.csit321g6.TSK.UniEarn.service;

import com.csit321g6.TSK.UniEarn.dto.JobRequest;
import com.csit321g6.TSK.UniEarn.dto.JobResponse;
import com.csit321g6.TSK.UniEarn.model.Employer;
import com.csit321g6.TSK.UniEarn.model.Job;
import com.csit321g6.TSK.UniEarn.model.JobStatus;
import com.csit321g6.TSK.UniEarn.model.User;
import com.csit321g6.TSK.UniEarn.repository.EmployerRepository;
import com.csit321g6.TSK.UniEarn.repository.JobRepository;
import com.csit321g6.TSK.UniEarn.repository.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import com.csit321g6.TSK.UniEarn.repository.ApplicationRepository;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class JobService {

    private final JobRepository jobRepository;
    private final UserRepository userRepository;
    private final EmployerRepository employerRepository;
    private final ApplicationRepository applicationRepository;

    public JobService(JobRepository jobRepository,
                  UserRepository userRepository,
                  EmployerRepository employerRepository,
                  ApplicationRepository applicationRepository) {
    this.jobRepository = jobRepository;
    this.userRepository = userRepository;
    this.employerRepository = employerRepository;
    this.applicationRepository = applicationRepository;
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
        return toResponse(jobRepository.save(job));
    }

    /** READ (list): open jobs only, newest first, optional keyword and skill filters. */
    @Transactional(readOnly = true)
    public List<JobResponse> search(String keyword, String skill) {
        String k = keyword == null ? "" : keyword.trim();
        String s = skill == null ? "" : skill.trim();
        return jobRepository.search(JobStatus.OPEN, k, s).stream().map(this::toResponse).toList();
    }

    /** READ (one) */
    @Transactional(readOnly = true)
    public JobResponse get(Long id) {
        return toResponse(findJob(id));
    }

    /** READ (an employer's own jobs, open and closed) */
    @Transactional(readOnly = true)
    public List<JobResponse> mine(String email) {
        Employer employer = currentEmployer(email);
        return jobRepository.findByEmployerOrderByPostedAtDesc(employer).stream().map(this::toResponse).toList();
    }

    /** UPDATE */
    @Transactional
    public JobResponse update(String email, Long id, JobRequest req) {
        Job job = findOwnedJob(email, id);
        applyRequest(job, req);
        return toResponse(jobRepository.save(job));
    }

    /** UPDATE (status): close a job so students no longer see it in the list. */
    @Transactional
    public JobResponse close(String email, Long id) {
        Job job = findOwnedJob(email, id);
        job.setStatus(JobStatus.CLOSED);
        return toResponse(jobRepository.save(job));
    }

    /** DELETE */
    @Transactional
    public void delete(String email, Long id) {
        Job job = findOwnedJob(email, id);
        if (applicationRepository.existsByJob(job)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
            "This job already has applications. Close it instead of deleting it.");
}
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
        job.setTitle(req.title().trim());
        job.setDescription(req.description().trim());
        job.setPay(req.pay());
        job.setLocation(req.location().trim());
        job.setSchedule(req.schedule().trim());
        job.setSkill(req.skill().trim());
    }

    private JobResponse toResponse(Job j) {
        Employer e = j.getEmployer();
        return new JobResponse(j.getJobId(), j.getTitle(), j.getDescription(), j.getPay(),
                j.getLocation(), j.getSchedule(), j.getSkill(), j.getStatus(), j.getPostedAt(),
                e.getEmployerId(), e.getCompanyName(), e.isVerified());
    }
}