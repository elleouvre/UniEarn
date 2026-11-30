package com.csit321g6.TSK.UniEarn.service;

import com.csit321g6.TSK.UniEarn.dto.VerificationResponse;
import com.csit321g6.TSK.UniEarn.dto.VerificationReviewRequest;
import com.csit321g6.TSK.UniEarn.dto.VerificationSubmitRequest;
import com.csit321g6.TSK.UniEarn.model.Employer;
import com.csit321g6.TSK.UniEarn.model.NotificationType;
import com.csit321g6.TSK.UniEarn.model.User;
import com.csit321g6.TSK.UniEarn.model.VerificationRequest;
import com.csit321g6.TSK.UniEarn.model.VerificationStatus;
import com.csit321g6.TSK.UniEarn.repository.EmployerRepository;
import com.csit321g6.TSK.UniEarn.repository.UserRepository;
import com.csit321g6.TSK.UniEarn.repository.VerificationRequestRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class VerificationService {

    private final VerificationRequestRepository requestRepository;
    private final EmployerRepository employerRepository;
    private final UserRepository userRepository;
    private final NotificationService notificationService;

    public VerificationService(VerificationRequestRepository requestRepository,
                               EmployerRepository employerRepository,
                               UserRepository userRepository,
                               NotificationService notificationService) {
        this.requestRepository = requestRepository;
        this.employerRepository = employerRepository;
        this.userRepository = userRepository;
        this.notificationService = notificationService;
    }

    /** CREATE: an employer asks to be verified. */
    @Transactional
    public VerificationResponse submit(String email, VerificationSubmitRequest req) {
        Employer employer = currentEmployer(email);
        if (employer.isVerified()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Your company is already verified");
        }
        if (requestRepository.existsByEmployerAndStatus(employer, VerificationStatus.PENDING)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "You already have a pending verification request");
        }
        VerificationRequest r = new VerificationRequest();
        r.setEmployer(employer);
        r.setBusinessInfo(req.businessInfo().trim());
        r.setStatus(VerificationStatus.PENDING);
        r.setRequestedAt(LocalDateTime.now());
        return toResponse(requestRepository.save(r));
    }

    /** READ: an employer's own requests, newest first. */
    @Transactional(readOnly = true)
    public List<VerificationResponse> mine(String email) {
        Employer employer = currentEmployer(email);
        return requestRepository.findByEmployerOrderByRequestedAtDescRequestIdDesc(employer)
                .stream().map(this::toResponse).toList();
    }

    /** READ (admin): all requests, optionally only one status. */
    @Transactional(readOnly = true)
    public List<VerificationResponse> list(VerificationStatus status) {
        List<VerificationRequest> list = (status == null)
                ? requestRepository.findAllByOrderByRequestedAtDescRequestIdDesc()
                : requestRepository.findByStatusOrderByRequestedAtDescRequestIdDesc(status);
        return list.stream().map(this::toResponse).toList();
    }

    /** UPDATE (admin): approve. The employer becomes verified. */
    @Transactional
    public VerificationResponse approve(Long id, VerificationReviewRequest req) {
        VerificationRequest r = findPending(id);
        finishReview(r, VerificationStatus.APPROVED, req);

        Employer employer = r.getEmployer();
        employer.setVerified(true);
        employerRepository.save(employer);

        notificationService.notify(employer.getUser(), NotificationType.VERIFICATION,
                "Your company " + employer.getCompanyName() + " is now verified."
                        + noteText(r.getAdminNote()));
        return toResponse(r);
    }

    /** UPDATE (admin): reject. The employer stays unverified and may submit again. */
    @Transactional
    public VerificationResponse reject(Long id, VerificationReviewRequest req) {
        VerificationRequest r = findPending(id);
        finishReview(r, VerificationStatus.REJECTED, req);

        notificationService.notify(r.getEmployer().getUser(), NotificationType.VERIFICATION,
                "Your verification request was rejected." + noteText(r.getAdminNote()));
        return toResponse(r);
    }

    // ---------- helpers ----------

    private VerificationRequest findPending(Long id) {
        VerificationRequest r = requestRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Verification request not found"));
        if (r.getStatus() != VerificationStatus.PENDING) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Only pending requests can be reviewed");
        }
        return r;
    }

    private void finishReview(VerificationRequest r, VerificationStatus status, VerificationReviewRequest req) {
        r.setStatus(status);
        r.setReviewedAt(LocalDateTime.now());
        String note = (req == null || req.adminNote() == null) ? null : req.adminNote().trim();
        r.setAdminNote((note == null || note.isEmpty()) ? null : note);
        requestRepository.save(r);
    }

    private String noteText(String note) {
        return note == null ? "" : " Note: " + note;
    }

    private Employer currentEmployer(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Account no longer exists"));
        return employerRepository.findByUserId(user.getId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.FORBIDDEN, "Only employers can do this"));
    }

    private VerificationResponse toResponse(VerificationRequest r) {
        Employer e = r.getEmployer();
        return new VerificationResponse(r.getRequestId(), e.getEmployerId(), e.getCompanyName(), e.getAddress(),
                r.getBusinessInfo(), r.getStatus(), r.getRequestedAt(), r.getReviewedAt(), r.getAdminNote());
    }
}