package com.insurance.ops.service;

import com.insurance.ops.dto.ClaimDto;
import com.insurance.ops.entity.Claim;
import com.insurance.ops.entity.Policy;
import com.insurance.ops.enums.ClaimStatus;
import com.insurance.ops.enums.PolicyStatus;
import com.insurance.ops.exception.BusinessRuleException;
import com.insurance.ops.exception.ConflictException;
import com.insurance.ops.exception.ResourceNotFoundException;
import com.insurance.ops.repository.ClaimDocumentRepository;
import com.insurance.ops.repository.ClaimRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

@Service
@Transactional
public class ClaimService {

    private final ClaimRepository claimRepository;
    private final PolicyService policyService;
    private final ClaimDocumentRepository documentRepository;
    private final EntityMapper mapper;

    public ClaimService(ClaimRepository claimRepository,
                        PolicyService policyService,
                        ClaimDocumentRepository documentRepository,
                        EntityMapper mapper) {
        this.claimRepository = claimRepository;
        this.policyService = policyService;
        this.documentRepository = documentRepository;
        this.mapper = mapper;
    }

    @Transactional(readOnly = true)
    public List<ClaimDto> getAll(String search) {
        List<Claim> claims = (search != null && !search.isBlank())
                ? claimRepository.searchWithDetails(search.trim())
                : claimRepository.findAllWithDetails();
        return claims.stream()
                .map(c -> mapper.toClaimDto(c, documentRepository.countByClaimClaimId(c.getClaimId())))
                .toList();
    }

    @Transactional(readOnly = true)
    public ClaimDto getById(Long id) {
        Claim entity = findEntity(id);
        return mapper.toClaimDto(entity, documentRepository.countByClaimClaimId(id));
    }

    public ClaimDto create(ClaimDto dto) {
        String claimNumber = dto.getClaimNumber().trim().toUpperCase();
        if (claimRepository.existsByClaimNumberIgnoreCase(claimNumber)) {
            throw new ConflictException("Claim number already exists: " + claimNumber);
        }

        Policy policy = policyService.findEntity(dto.getPolicyId());
        if (policy.getPolicyStatus() == PolicyStatus.CANCELLED) {
            throw new BusinessRuleException("Cannot register a claim against a CANCELLED policy (" + policy.getPolicyNumber() + ").");
        }

        validateClaimRules(dto, policy);

        Claim entity = new Claim();
        applyFields(entity, dto, claimNumber, policy);
        Claim saved = claimRepository.save(entity);
        return mapper.toClaimDto(saved, 0);
    }

    public ClaimDto update(Long id, ClaimDto dto) {
        Claim entity = findEntity(id);
        String claimNumber = dto.getClaimNumber().trim().toUpperCase();
        if (claimRepository.existsByClaimNumberIgnoreCaseAndClaimIdNot(claimNumber, id)) {
            throw new ConflictException("Claim number already exists: " + claimNumber);
        }

        Policy policy = policyService.findEntity(dto.getPolicyId());
        validateClaimRules(dto, policy);

        applyFields(entity, dto, claimNumber, policy);
        Claim saved = claimRepository.save(entity);
        return mapper.toClaimDto(saved, documentRepository.countByClaimClaimId(id));
    }

    public ClaimDto updateStatus(Long id, ClaimStatus newStatus, BigDecimal approvedAmount, String remarks) {
        Claim entity = findEntity(id);
        if (approvedAmount != null) {
            if (approvedAmount.compareTo(BigDecimal.ZERO) < 0) {
                throw new BusinessRuleException("Approved amount cannot be negative.");
            }
            if (approvedAmount.compareTo(entity.getClaimedAmount()) > 0) {
                throw new BusinessRuleException("Approved amount cannot exceed claimed amount (" + entity.getClaimedAmount() + ").");
            }
            entity.setApprovedAmount(approvedAmount);
        }
        if ((newStatus == ClaimStatus.APPROVED || newStatus == ClaimStatus.SETTLED)
                && (entity.getApprovedAmount() == null || entity.getApprovedAmount().compareTo(BigDecimal.ZERO) <= 0)) {
            throw new BusinessRuleException("Approved amount greater than 0 is required before setting status to " + newStatus + ".");
        }
        entity.setClaimStatus(newStatus);
        if (remarks != null && !remarks.isBlank()) {
            entity.setRemarks(remarks.trim());
        }
        Claim saved = claimRepository.save(entity);
        return mapper.toClaimDto(saved, documentRepository.countByClaimClaimId(id));
    }

    public void delete(Long id) {
        Claim entity = findEntity(id);
        if (entity.getClaimStatus() == ClaimStatus.SETTLED) {
            throw new ConflictException("Cannot delete a SETTLED claim; retain historical claim records.");
        }
        if (documentRepository.existsByClaimClaimId(id)) {
            throw new ConflictException("Cannot delete claim with linked document records. Remove or update documents first, or mark the claim REJECTED.");
        }
        claimRepository.delete(entity);
    }

    public Claim findEntity(Long id) {
        return claimRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Claim not found with ID: " + id));
    }

    private void validateClaimRules(ClaimDto dto, Policy policy) {
        if (dto.getIncidentDate().isBefore(policy.getStartDate()) || dto.getIncidentDate().isAfter(policy.getEndDate())) {
            throw new BusinessRuleException(
                    "Incident date (" + dto.getIncidentDate() + ") must fall within the policy validity period (" +
                    policy.getStartDate() + " to " + policy.getEndDate() + ")."
            );
        }
        if (dto.getClaimDate().isBefore(dto.getIncidentDate())) {
            throw new BusinessRuleException("Claim date cannot be earlier than the incident date.");
        }
        if (dto.getClaimedAmount().compareTo(policy.getSumInsured()) > 0) {
            throw new BusinessRuleException(
                    "Claimed amount (" + dto.getClaimedAmount() + ") exceeds policy sum insured (" + policy.getSumInsured() + ")."
            );
        }
        if (dto.getApprovedAmount() != null && dto.getApprovedAmount().compareTo(dto.getClaimedAmount()) > 0) {
            throw new BusinessRuleException("Approved amount cannot exceed claimed amount.");
        }
        if ((dto.getClaimStatus() == ClaimStatus.APPROVED || dto.getClaimStatus() == ClaimStatus.SETTLED)
                && (dto.getApprovedAmount() == null || dto.getApprovedAmount().compareTo(BigDecimal.ZERO) <= 0)) {
            throw new BusinessRuleException("Approved amount greater than 0 is required when claim status is " + dto.getClaimStatus() + ".");
        }
    }

    private void applyFields(Claim entity, ClaimDto dto, String claimNumber, Policy policy) {
        entity.setClaimNumber(claimNumber);
        entity.setPolicy(policy);
        entity.setIncidentDate(dto.getIncidentDate());
        entity.setClaimDate(dto.getClaimDate());
        entity.setClaimedAmount(dto.getClaimedAmount());
        entity.setApprovedAmount(dto.getApprovedAmount());
        entity.setClaimStatus(dto.getClaimStatus());
        entity.setRemarks(dto.getRemarks() != null ? dto.getRemarks().trim() : null);
    }
}
