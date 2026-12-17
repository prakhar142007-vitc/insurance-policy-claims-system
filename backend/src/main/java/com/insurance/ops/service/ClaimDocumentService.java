package com.insurance.ops.service;

import com.insurance.ops.dto.ClaimDocumentDto;
import com.insurance.ops.entity.Claim;
import com.insurance.ops.entity.ClaimDocument;
import com.insurance.ops.enums.VerificationStatus;
import com.insurance.ops.exception.BusinessRuleException;
import com.insurance.ops.exception.ConflictException;
import com.insurance.ops.exception.ResourceNotFoundException;
import com.insurance.ops.repository.ClaimDocumentRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;

@Service
@Transactional
public class ClaimDocumentService {

    private final ClaimDocumentRepository documentRepository;
    private final ClaimService claimService;
    private final EntityMapper mapper;

    public ClaimDocumentService(ClaimDocumentRepository documentRepository,
                                ClaimService claimService,
                                EntityMapper mapper) {
        this.documentRepository = documentRepository;
        this.claimService = claimService;
        this.mapper = mapper;
    }

    @Transactional(readOnly = true)
    public List<ClaimDocumentDto> getAll(Long claimId, Boolean pendingOnly, String search) {
        List<ClaimDocument> docs;
        if (claimId != null) {
            docs = documentRepository.findByClaimIdWithDetails(claimId);
        } else if (Boolean.TRUE.equals(pendingOnly)) {
            docs = documentRepository.findPendingOrRejectedWithDetails();
        } else if (search != null && !search.isBlank()) {
            docs = documentRepository.searchWithDetails(search.trim());
        } else {
            docs = documentRepository.findAllWithDetails();
        }
        return docs.stream().map(mapper::toClaimDocumentDto).toList();
    }

    @Transactional(readOnly = true)
    public ClaimDocumentDto getById(Long id) {
        return mapper.toClaimDocumentDto(findEntity(id));
    }

    public ClaimDocumentDto create(ClaimDocumentDto dto) {
        String ref = dto.getDocumentReference().trim().toUpperCase();
        if (documentRepository.existsByDocumentReferenceIgnoreCase(ref)) {
            throw new ConflictException("Document reference already exists: " + ref);
        }

        Claim claim = claimService.findEntity(dto.getClaimId());
        validateDocumentRules(dto.getVerificationStatus(), dto.getReceivedDate());

        ClaimDocument entity = new ClaimDocument();
        applyFields(entity, dto, ref, claim);
        return mapper.toClaimDocumentDto(documentRepository.save(entity));
    }

    public ClaimDocumentDto update(Long id, ClaimDocumentDto dto) {
        ClaimDocument entity = findEntity(id);
        String ref = dto.getDocumentReference().trim().toUpperCase();
        if (documentRepository.existsByDocumentReferenceIgnoreCaseAndDocumentIdNot(ref, id)) {
            throw new ConflictException("Document reference already exists: " + ref);
        }

        Claim claim = claimService.findEntity(dto.getClaimId());
        validateDocumentRules(dto.getVerificationStatus(), dto.getReceivedDate());

        applyFields(entity, dto, ref, claim);
        return mapper.toClaimDocumentDto(documentRepository.save(entity));
    }

    public ClaimDocumentDto updateVerificationStatus(Long id, VerificationStatus status, LocalDate receivedDate, String remarks) {
        ClaimDocument entity = findEntity(id);
        LocalDate effectiveDate = receivedDate != null ? receivedDate : entity.getReceivedDate();
        if ((status == VerificationStatus.RECEIVED || status == VerificationStatus.VERIFIED) && effectiveDate == null) {
            effectiveDate = LocalDate.now();
        }
        validateDocumentRules(status, effectiveDate);
        entity.setVerificationStatus(status);
        entity.setReceivedDate(effectiveDate);
        if (remarks != null && !remarks.isBlank()) {
            entity.setRemarks(remarks.trim());
        }
        return mapper.toClaimDocumentDto(documentRepository.save(entity));
    }

    public void delete(Long id) {
        ClaimDocument entity = findEntity(id);
        documentRepository.delete(entity);
    }

    public ClaimDocument findEntity(Long id) {
        return documentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Claim document not found with ID: " + id));
    }

    private void validateDocumentRules(VerificationStatus status, LocalDate receivedDate) {
        if ((status == VerificationStatus.RECEIVED || status == VerificationStatus.VERIFIED) && receivedDate == null) {
            throw new BusinessRuleException("Received date is required when verification status is " + status + ".");
        }
        if (receivedDate != null && receivedDate.isAfter(LocalDate.now())) {
            throw new BusinessRuleException("Received date cannot be in the future.");
        }
    }

    private void applyFields(ClaimDocument entity, ClaimDocumentDto dto, String ref, Claim claim) {
        entity.setClaim(claim);
        entity.setDocumentType(dto.getDocumentType().trim());
        entity.setDocumentReference(ref);
        entity.setReceivedDate(dto.getReceivedDate());
        entity.setVerificationStatus(dto.getVerificationStatus());
        entity.setRemarks(dto.getRemarks() != null ? dto.getRemarks().trim() : null);
    }
}
