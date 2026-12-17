package com.insurance.ops.service;

import com.insurance.ops.dto.DashboardSummaryDto;
import com.insurance.ops.enums.ClaimStatus;
import com.insurance.ops.enums.PolicyStatus;
import com.insurance.ops.enums.VerificationStatus;
import com.insurance.ops.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.LinkedHashMap;
import java.util.Map;

@Service
@Transactional(readOnly = true)
public class DashboardService {

    private final CustomerRepository customerRepository;
    private final InsuranceProductRepository productRepository;
    private final PolicyRepository policyRepository;
    private final ClaimRepository claimRepository;
    private final ClaimDocumentRepository documentRepository;
    private final EntityMapper mapper;

    public DashboardService(CustomerRepository customerRepository,
                            InsuranceProductRepository productRepository,
                            PolicyRepository policyRepository,
                            ClaimRepository claimRepository,
                            ClaimDocumentRepository documentRepository,
                            EntityMapper mapper) {
        this.customerRepository = customerRepository;
        this.productRepository = productRepository;
        this.policyRepository = policyRepository;
        this.claimRepository = claimRepository;
        this.documentRepository = documentRepository;
        this.mapper = mapper;
    }

    public DashboardSummaryDto getSummary() {
        DashboardSummaryDto summary = new DashboardSummaryDto();
        summary.setTotalCustomers(customerRepository.count());
        summary.setActiveProducts(productRepository.countByActiveTrue());
        summary.setTotalPolicies(policyRepository.count());
        summary.setActivePolicies(policyRepository.countByPolicyStatus(PolicyStatus.ACTIVE));
        summary.setTotalClaims(claimRepository.count());
        summary.setPendingDocuments(
                documentRepository.countByVerificationStatus(VerificationStatus.PENDING)
                + documentRepository.countByVerificationStatus(VerificationStatus.REJECTED)
        );

        Map<String, Long> policiesByStatus = new LinkedHashMap<>();
        for (PolicyStatus status : PolicyStatus.values()) {
            policiesByStatus.put(status.name(), policyRepository.countByPolicyStatus(status));
        }
        summary.setPoliciesByStatus(policiesByStatus);

        Map<String, Long> claimsByStatus = new LinkedHashMap<>();
        for (ClaimStatus status : ClaimStatus.values()) {
            claimsByStatus.put(status.name(), claimRepository.countByClaimStatus(status));
        }
        summary.setClaimsByStatus(claimsByStatus);

        Map<String, Long> docsByStatus = new LinkedHashMap<>();
        for (VerificationStatus status : VerificationStatus.values()) {
            docsByStatus.put(status.name(), documentRepository.countByVerificationStatus(status));
        }
        summary.setDocumentsByStatus(docsByStatus);

        LocalDate today = LocalDate.now();
        summary.setUpcomingRenewals(
                policyRepository.findExpiringBetween(today, today.plusDays(45)).stream()
                        .map(p -> mapper.toPolicyDto(p, claimRepository.countByPolicyPolicyId(p.getPolicyId())))
                        .toList()
        );

        summary.setPendingDocumentItems(
                documentRepository.findPendingOrRejectedWithDetails().stream()
                        .map(mapper::toClaimDocumentDto)
                        .toList()
        );

        return summary;
    }
}
