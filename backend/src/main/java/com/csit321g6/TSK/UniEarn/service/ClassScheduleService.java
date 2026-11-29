package com.csit321g6.TSK.UniEarn.service;

import com.csit321g6.TSK.UniEarn.dto.ScheduleRequest;
import com.csit321g6.TSK.UniEarn.dto.ScheduleResponse;
import com.csit321g6.TSK.UniEarn.model.ClassSchedule;
import com.csit321g6.TSK.UniEarn.model.Student;
import com.csit321g6.TSK.UniEarn.model.User;
import com.csit321g6.TSK.UniEarn.repository.ClassScheduleRepository;
import com.csit321g6.TSK.UniEarn.repository.StudentRepository;
import com.csit321g6.TSK.UniEarn.repository.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.DayOfWeek;
import java.time.LocalTime;
import java.time.format.DateTimeFormatter;
import java.time.format.TextStyle;
import java.util.Comparator;
import java.util.List;
import java.util.Locale;

/** Class schedule rules: students only, own classes only, no two classes overlapping on the same day. */
@Service
public class ClassScheduleService {

    private static final DateTimeFormatter TIME = DateTimeFormatter.ofPattern("HH:mm");

    private final ClassScheduleRepository classScheduleRepository;
    private final StudentRepository studentRepository;
    private final UserRepository userRepository;

    public ClassScheduleService(ClassScheduleRepository classScheduleRepository,
                                StudentRepository studentRepository,
                                UserRepository userRepository) {
        this.classScheduleRepository = classScheduleRepository;
        this.studentRepository = studentRepository;
        this.userRepository = userRepository;
    }

    /** CREATE: add a class to my weekly schedule (rejected if it overlaps another class that day). */
    @Transactional
    public ScheduleResponse add(String email, ScheduleRequest req) {
        Student student = currentStudent(email);
        requireValidTimes(req.startTime(), req.endTime());
        requireNoOverlap(student.getStudentId(), req.dayOfWeek(), req.startTime(), req.endTime(), null);

        ClassSchedule c = new ClassSchedule();
        c.setStudentId(student.getStudentId());
        apply(c, req);
        return toResponse(classScheduleRepository.save(c));
    }

    /** READ: my weekly schedule, Monday first then by start time. Optional: only one day. */
    @Transactional(readOnly = true)
    public List<ScheduleResponse> mine(String email, DayOfWeek day) {
        Student student = currentStudent(email);
        List<ClassSchedule> list = (day == null)
                ? classScheduleRepository.findByStudentId(student.getStudentId())
                : classScheduleRepository.findByStudentIdAndDayOfWeek(student.getStudentId(), day);
        return list.stream()
                .sorted(Comparator.comparing(ClassSchedule::getDayOfWeek).thenComparing(ClassSchedule::getStartTime))
                .map(this::toResponse)
                .toList();
    }

    /** READ one of my classes. */
    @Transactional(readOnly = true)
    public ScheduleResponse get(String email, Long id) {
        Student student = currentStudent(email);
        return toResponse(findOwned(student, id, "You can only view your own classes"));
    }

    /** UPDATE: change one of my classes (it is not compared against itself for overlap). */
    @Transactional
    public ScheduleResponse update(String email, Long id, ScheduleRequest req) {
        Student student = currentStudent(email);
        ClassSchedule c = findOwned(student, id, "You can only edit your own classes");
        requireValidTimes(req.startTime(), req.endTime());
        requireNoOverlap(student.getStudentId(), req.dayOfWeek(), req.startTime(), req.endTime(), c.getScheduleId());

        apply(c, req);
        return toResponse(classScheduleRepository.save(c));
    }

    /** DELETE: remove one of my classes. */
    @Transactional
    public void delete(String email, Long id) {
        Student student = currentStudent(email);
        ClassSchedule c = findOwned(student, id, "You can only delete your own classes");
        classScheduleRepository.delete(c);
    }

    // ---------- helpers ----------

    private void apply(ClassSchedule c, ScheduleRequest req) {
        c.setSubject(req.subject().trim());
        c.setDayOfWeek(req.dayOfWeek());
        c.setStartTime(req.startTime());
        c.setEndTime(req.endTime());
    }

    private void requireValidTimes(LocalTime start, LocalTime end) {
        if (!end.isAfter(start)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "End time must be after start time");
        }
    }

    /** Activity diagram step "Check class overlap". Back-to-back classes (10:00 end, 10:00 start) are fine. */
    private void requireNoOverlap(Long studentId, DayOfWeek day, LocalTime start, LocalTime end, Long ignoreId) {
        for (ClassSchedule other : classScheduleRepository.findByStudentIdAndDayOfWeek(studentId, day)) {
            boolean sameClass = ignoreId != null && ignoreId.equals(other.getScheduleId());
            if (!sameClass && other.overlaps(start, end)) {
                throw new ResponseStatusException(HttpStatus.CONFLICT,
                        "This class overlaps with " + other.getSubject() + " ("
                                + day.getDisplayName(TextStyle.FULL, Locale.ENGLISH) + " "
                                + other.getStartTime().format(TIME) + "-" + other.getEndTime().format(TIME) + ")");
            }
        }
    }

    private ClassSchedule findOwned(Student student, Long id, String forbiddenMessage) {
        ClassSchedule c = classScheduleRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Class not found"));
        if (!c.getStudentId().equals(student.getStudentId())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, forbiddenMessage);
        }
        return c;
    }

    private Student currentStudent(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Account no longer exists"));
        return studentRepository.findByUserId(user.getId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.FORBIDDEN, "Only students can do this"));
    }

    private ScheduleResponse toResponse(ClassSchedule c) {
        return new ScheduleResponse(c.getScheduleId(), c.getSubject(), c.getDayOfWeek(),
                c.getStartTime(), c.getEndTime());
    }
}
