package com.csit321g6.TSK.UniEarn.repository;

import com.csit321g6.TSK.UniEarn.model.Employer;
import com.csit321g6.TSK.UniEarn.model.VerificationRequest;
import com.csit321g6.TSK.UniEarn.model.VerificationStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface VerificationRequestRepository extends JpaRepository<VerificationRequest, Long> {

    List<VerificationRequest> findByEmployerOrderByRequestedAtDescRequestIdDesc(Employer employer);

    List<VerificationRequest> findAllByOrderByRequestedAtDescRequestIdDesc();

    List<VerificationRequest> findByStatusOrderByRequestedAtDescRequestIdDesc(VerificationStatus status);

    boolean existsByEmployerAndStatus(Employer employer, VerificationStatus status);
}