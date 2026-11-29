package com.csit321g6.TSK.UniEarn.service;

import com.csit321g6.TSK.UniEarn.dto.ExperienceRequest;
import com.csit321g6.TSK.UniEarn.dto.ExperienceResponse;
import com.csit321g6.TSK.UniEarn.model.Application;
import com.csit321g6.TSK.UniEarn.model.Experience;
import com.csit321g6.TSK.UniEarn.model.Student;
import com.csit321g6.TSK.UniEarn.repository.ApplicationRepository;
import com.csit321g6.TSK.UniEarn.repository.ExperienceRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDate;
import java.util.List;

/** The student's auto-updating resume. */
@Service
public class ExperienceService {

    private final ExperienceRepository experienceRepository;
    private final ApplicationRepository applicationRepository;
    private final ProfileAccessService access;

    public ExperienceService(ExperienceRepository experienceRepository,
                             ApplicationRepository applicationRepository,
                             ProfileAccessService access) {
        this.experienceRepository = experienceRepository;
        this.applicationRepository = applicationRepository;
        this.access = access;
    }

    /**
     * CREATE (automatic): called by ApplicationService.complete() when a gig is marked COMPLETED.
     * Safe to call twice: one application only ever gives one experience entry.
     */
    @Transactional
    public void createForCompletedApplication(Long applicationId) {
        Application application = applicationRepository.findById(applicationId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Application not found"));
        if (experienceRepository.existsByApplication(application)) {
            return;
        }
        Experience e = new Experience();
        e.setStudent(application.getStudent());
        e.setApplication(application);
        e.setJobTitle(application.getJob().getTitle());
        e.setCompanyName(application.getJob().getEmployer().getCompanyName());
        e.setStartDate(application.getAppliedDate());
        e.setEndDate(LocalDate.now());
        experienceRepository.save(e);
    }

    /** CREATE (manual): a student adds past work by hand. */
    @Transactional
    public ExperienceResponse create(String email, ExperienceRequest req) {
        Student student = access.currentStudent(email);
        checkDates(req);
        Experience e = new Experience();
        e.setStudent(student);
        apply(e, req);
        return toResponse(experienceRepository.save(e));
    }

    /** READ (students only): my own resume entries. */
    @Transactional(readOnly = true)
    public List<ExperienceResponse> mine(String email) {
        Student student = access.currentStudent(email);
        return experienceRepository.findByStudentOrderByStartDateDescExperienceIdDesc(student).stream()
                .map(this::toResponse).toList();
    }

    /** READ: a student's resume, for the student or an employer they applied to. */
    @Transactional(readOnly = true)
    public List<ExperienceResponse> forStudent(String email, Long studentId) {
        Student student = access.studentForViewing(email, studentId);
        return experienceRepository.findByStudentOrderByStartDateDescExperienceIdDesc(student).stream()
                .map(this::toResponse).toList();
    }

    /** READ one (owner only). */
    @Transactional(readOnly = true)
    public ExperienceResponse get(String email, Long id) {
        Student student = access.currentStudent(email);
        return toResponse(findOwned(student, id));
    }

    /** UPDATE (owner only): "Edit experience" on the resume. */
    @Transactional
    public ExperienceResponse update(String email, Long id, ExperienceRequest req) {
        Student student = access.currentStudent(email);
        Experience e = findOwned(student, id);
        checkDates(req);
        apply(e, req);
        return toResponse(experienceRepository.save(e));
    }

    /** DELETE (owner only): remove an entry from the resume. */
    @Transactional
    public void delete(String email, Long id) {
        Student student = access.currentStudent(email);
        experienceRepository.delete(findOwned(student, id));
    }

    // ---------- helpers ----------

    private Experience findOwned(Student student, Long id) {
        Experience e = experienceRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Experience not found"));
        if (!e.getStudent().getStudentId().equals(student.getStudentId())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "You can only change your own experience");
        }
        return e;
    }

    private void checkDates(ExperienceRequest req) {
        if (req.endDate() != null && req.endDate().isBefore(req.startDate())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "End date cannot be before start date");
        }
    }

    private void apply(Experience e, ExperienceRequest req) {
        e.setJobTitle(req.jobTitle().trim());
        e.setCompanyName(req.companyName().trim());
        e.setStartDate(req.startDate());
        e.setEndDate(req.endDate());
    }

    private ExperienceResponse toResponse(Experience e) {
        Application a = e.getApplication();
        return new ExperienceResponse(e.getExperienceId(), e.getJobTitle(), e.getCompanyName(),
                e.getStartDate(), e.getEndDate(),
                a == null ? null : a.getApplicationId(),
                a != null);
    }
}
