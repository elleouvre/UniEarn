package com.csit321g6.TSK.UniEarn.service;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.csit321g6.TSK.UniEarn.dto.SaveJobRequest;
import com.csit321g6.TSK.UniEarn.dto.SavedJobResponse;
import com.csit321g6.TSK.UniEarn.model.Job;
import com.csit321g6.TSK.UniEarn.model.SavedJob;
import com.csit321g6.TSK.UniEarn.model.Student;
import com.csit321g6.TSK.UniEarn.model.User;
import com.csit321g6.TSK.UniEarn.repository.JobRepository;
import com.csit321g6.TSK.UniEarn.repository.SavedJobRepository;
import com.csit321g6.TSK.UniEarn.repository.StudentRepository;
import com.csit321g6.TSK.UniEarn.repository.UserRepository;

/** Saved jobs rules: students only, own list only, a job can be saved once. Applying uses /api/applications. */
@Service
public class SavedJobService {

    private final SavedJobRepository savedJobRepository;
    private final JobRepository jobRepository;
    private final StudentRepository studentRepository;
    private final UserRepository userRepository;

    public SavedJobService(SavedJobRepository savedJobRepository,
                           JobRepository jobRepository,
                           StudentRepository studentRepository,
                           UserRepository userRepository) {
        this.savedJobRepository = savedJobRepository;
        this.jobRepository = jobRepository;
        this.studentRepository = studentRepository;
        this.userRepository = userRepository;
    }

    /** CREATE: save a job for later. */
    @Transactional
    public SavedJobResponse save(String email, SaveJobRequest req) {
        Student student = currentStudent(email);
        Job job = jobRepository.findById(req.jobId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Job not found"));
        if (savedJobRepository.existsByStudentIdAndJobId(student.getStudentId(), job.getJobId())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "You already saved this job");
        }
        SavedJob saved = new SavedJob();
        saved.setStudentId(student.getStudentId());
        saved.setJobId(job.getJobId());
        saved.setSavedDate(LocalDate.now());
        return toResponse(savedJobRepository.save(saved), job);
    }

    /**
     * READ: my saved jobs. sort = recent (default), oldest, pay (highest first) or title (A-Z).
     * A saved job whose job was deleted by its employer is cleaned up here instead of being shown.
     */
    @Transactional
    public List<SavedJobResponse> mine(String email, String sort) {
        Student student = currentStudent(email);
        Comparator<SavedJobResponse> order = orderFor(sort);

        List<SavedJob> saved = savedJobRepository.findByStudentId(student.getStudentId());
        Map<Long, Job> jobs = jobRepository.findAllById(saved.stream().map(SavedJob::getJobId).toList())
                .stream().collect(Collectors.toMap(Job::getJobId, Function.identity()));

        List<SavedJob> orphans = new ArrayList<>();
        List<SavedJobResponse> result = new ArrayList<>();
        for (SavedJob s : saved) {
            Job job = jobs.get(s.getJobId());
            if (job == null) {
                orphans.add(s);
            } else {
                result.add(toResponse(s, job));
            }
        }
        if (!orphans.isEmpty()) {
            savedJobRepository.deleteAll(orphans);
        }
        result.sort(order);
        return result;
    }

    /** DELETE: remove a saved job by its saved id. */
    @Transactional
    public void remove(String email, Long savedId) {
        Student student = currentStudent(email);
        SavedJob saved = savedJobRepository.findById(savedId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Saved job not found"));
        if (!saved.getStudentId().equals(student.getStudentId())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "You can only remove your own saved jobs");
        }
        savedJobRepository.delete(saved);
    }

    /** DELETE: un-save straight from a job page, using the job id. */
    @Transactional
    public void removeByJob(String email, Long jobId) {
        Student student = currentStudent(email);
        SavedJob saved = savedJobRepository.findByStudentIdAndJobId(student.getStudentId(), jobId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "This job is not in your saved list"));
        savedJobRepository.delete(saved);
    }

    // ---------- helpers ----------

    private Comparator<SavedJobResponse> orderFor(String sort) {
        String key = (sort == null || sort.isBlank()) ? "recent" : sort.trim().toLowerCase();
        return switch (key) {
            case "recent" -> Comparator.comparing(SavedJobResponse::id).reversed();
            case "oldest" -> Comparator.comparing(SavedJobResponse::id);
            case "pay" -> Comparator.comparing(SavedJobResponse::pay).reversed();
            case "title" -> Comparator.comparing(SavedJobResponse::title, String.CASE_INSENSITIVE_ORDER);
            default -> throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Sort must be recent, oldest, pay, or title");
        };
    }

    private Student currentStudent(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Account no longer exists"));
        return studentRepository.findByUserId(user.getId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.FORBIDDEN, "Only students can do this"));
    }

    private SavedJobResponse toResponse(SavedJob s, Job j) {
        return new SavedJobResponse(s.getSavedId(), s.getSavedDate(), j.getJobId(), j.getTitle(),
                j.getEmployer().getCompanyName(), j.getPay(), j.getLocation(), j.getSchedule(),
                j.getSkill(), j.getStatus());
    }
}
