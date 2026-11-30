package com.csit321g6.TSK.UniEarn.service;

import java.time.DayOfWeek;
import java.time.LocalTime;
import java.util.List;
import java.util.Optional;
import java.util.Set;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import static org.mockito.ArgumentMatchers.anyDouble;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.eq;
import org.mockito.Mock;
import static org.mockito.Mockito.when;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.web.server.ResponseStatusException;

import com.csit321g6.TSK.UniEarn.dto.JobResponse;
import com.csit321g6.TSK.UniEarn.model.ClassSchedule;
import com.csit321g6.TSK.UniEarn.model.Employer;
import com.csit321g6.TSK.UniEarn.model.Job;
import com.csit321g6.TSK.UniEarn.model.JobStatus;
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

// tests for the job vs class schedule clash rule (JobService)
// student has one class: Algebra, Monday 08:00-10:00
@ExtendWith(MockitoExtension.class)
class JobServiceConflictTest {

    @Mock JobRepository jobRepository;
    @Mock UserRepository userRepository;
    @Mock EmployerRepository employerRepository;
    @Mock ApplicationRepository applicationRepository;
    @Mock StudentRepository studentRepository;
    @Mock ClassScheduleRepository classScheduleRepository;
    @Mock SavedJobRepository savedJobRepository;

    JobService jobService;

    private Employer employer;

        @BeforeEach
    void setUp() {
        employer = new Employer();
        employer.setEmployerId(1L);
        employer.setCompanyName("Test Co");

        // real NotificationService with null deps, the clash rule never calls it
        NotificationService notificationService = new NotificationService(null, null, null);
        jobService = new JobService(jobRepository, userRepository, employerRepository,
                applicationRepository, studentRepository, classScheduleRepository,
                notificationService, savedJobRepository);
    }

    // helpers

    private Job job(Long id, Set<DayOfWeek> days, LocalTime start, LocalTime end) {
        Job j = new Job();
        j.setJobId(id);
        j.setEmployer(employer);
        j.setTitle("Job " + id);
        j.setDescription("desc");
        j.setPay(100.0);
        j.setLocation("IT Park");
        j.setSchedule("text schedule");
        j.setSkill("Tutoring");
        j.setStatus(JobStatus.OPEN);
        if (days != null) {
            j.getWorkDays().addAll(days);
        }
        j.setStartTime(start);
        j.setEndTime(end);
        return j;
    }

    // logs in as a student with the Algebra class
    private void studentWithAlgebra() {
        User user = new User();
        user.setId(10L);
        user.setRole(Role.STUDENT);
        Student student = new Student();
        student.setStudentId(5L);
        student.setUser(user);

        ClassSchedule algebra = new ClassSchedule();
        algebra.setStudentId(5L);
        algebra.setSubject("Algebra");
        algebra.setDayOfWeek(DayOfWeek.MONDAY);
        algebra.setStartTime(LocalTime.of(8, 0));
        algebra.setEndTime(LocalTime.of(10, 0));

        when(userRepository.findByEmail("s@test.com")).thenReturn(Optional.of(user));
        when(studentRepository.findByUserId(10L)).thenReturn(Optional.of(student));
        when(classScheduleRepository.findByStudentId(5L)).thenReturn(List.of(algebra));
    }

    private void loggedInEmployer() {
        User user = new User();
        user.setId(20L);
        user.setRole(Role.EMPLOYER);
        when(userRepository.findByEmail("e@test.com")).thenReturn(Optional.of(user));
    }

    // ---- the rule ----

    @Test
    void jobOverlappingAClassIsAClash() {
        studentWithAlgebra();
        when(jobRepository.findById(1L)).thenReturn(Optional.of(
                job(1L, Set.of(DayOfWeek.MONDAY), LocalTime.of(9, 0), LocalTime.of(11, 0))));

        JobResponse r = jobService.get("s@test.com", 1L);

        assertTrue(r.conflictsWithMySchedule());
        assertEquals("Algebra", r.conflictingClass());
    }

    @Test
    void backToBackJobIsNotAClash() {
        studentWithAlgebra();
        when(jobRepository.findById(2L)).thenReturn(Optional.of(
                job(2L, Set.of(DayOfWeek.MONDAY), LocalTime.of(10, 0), LocalTime.of(12, 0))));

        JobResponse r = jobService.get("s@test.com", 2L);

        assertFalse(r.conflictsWithMySchedule());
        assertNull(r.conflictingClass());
    }

    @Test
    void jobOnADifferentDayIsNotAClash() {
        studentWithAlgebra();
        when(jobRepository.findById(3L)).thenReturn(Optional.of(
                job(3L, Set.of(DayOfWeek.TUESDAY), LocalTime.of(9, 0), LocalTime.of(11, 0))));

        JobResponse r = jobService.get("s@test.com", 3L);

        assertFalse(r.conflictsWithMySchedule());
    }

    @Test
    void jobWithManyDaysClashesIfAnyDayOverlaps() {
        studentWithAlgebra();
        when(jobRepository.findById(4L)).thenReturn(Optional.of(
                job(4L, Set.of(DayOfWeek.TUESDAY, DayOfWeek.MONDAY), LocalTime.of(9, 0), LocalTime.of(11, 0))));

        JobResponse r = jobService.get("s@test.com", 4L);

        assertTrue(r.conflictsWithMySchedule());
    }

    @Test
    void jobWithoutTimesHasNoConflictInfo() {
        studentWithAlgebra();
        when(jobRepository.findById(5L)).thenReturn(Optional.of(job(5L, null, null, null)));

        JobResponse r = jobService.get("s@test.com", 5L);

        assertNull(r.conflictsWithMySchedule());
        assertNull(r.conflictingClass());
    }

    @Test
    void employerDoesNotSeeConflictInfo() {
        loggedInEmployer();
        when(jobRepository.findById(1L)).thenReturn(Optional.of(
                job(1L, Set.of(DayOfWeek.MONDAY), LocalTime.of(9, 0), LocalTime.of(11, 0))));

        JobResponse r = jobService.get("e@test.com", 1L);

        assertNull(r.conflictsWithMySchedule());
        assertNull(r.conflictingClass());
    }

    // fitsMySchedule filter

    @Test
    void fitsMyScheduleKeepsOnlyJobsWithTimesThatDoNotClash() {
        studentWithAlgebra();
        Job clash = job(1L, Set.of(DayOfWeek.MONDAY), LocalTime.of(9, 0), LocalTime.of(11, 0));
        Job backToBack = job(2L, Set.of(DayOfWeek.MONDAY), LocalTime.of(10, 0), LocalTime.of(12, 0));
        Job noTimes = job(3L, null, null, null);
        when(jobRepository.search(eq(JobStatus.OPEN), anyString(), anyString(), anyDouble(), anyDouble(), anyString()))
                .thenReturn(List.of(clash, backToBack, noTimes));

        List<JobResponse> result = jobService.search("s@test.com", null, null, null, null, null, true);

        assertEquals(1, result.size());
        assertEquals(2L, result.get(0).id());
    }

    @Test
    void employerCannotUseFitsMySchedule() {
        loggedInEmployer();

        ResponseStatusException e = assertThrows(ResponseStatusException.class,
                () -> jobService.search("e@test.com", null, null, null, null, null, true));

        assertEquals(403, e.getStatusCode().value());
    }
}