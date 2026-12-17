package com.insurance.ops.repository;

import com.insurance.ops.entity.ClaimDocument;
import com.insurance.ops.enums.VerificationStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;

public interface ClaimDocumentRepository extends JpaRepository<ClaimDocument, Long> {

    boolean existsByDocumentReferenceIgnoreCase(String documentReference);

    boolean existsByDocumentReferenceIgnoreCaseAndDocumentIdNot(String documentReference, Long documentId);

    boolean existsByClaimClaimId(Long claimId);

    long countByClaimClaimId(Long claimId);

    long countByVerificationStatus(VerificationStatus status);

    @Query("SELECT d FROM ClaimDocument d JOIN FETCH d.claim c JOIN FETCH c.policy p ORDER BY d.documentId DESC")
    List<ClaimDocument> findAllWithDetails();

    @Query("SELECT d FROM ClaimDocument d JOIN FETCH d.claim c JOIN FETCH c.policy p WHERE c.claimId = :claimId ORDER BY d.documentId DESC")
    List<ClaimDocument> findByClaimIdWithDetails(@Param("claimId") Long claimId);

    @Query("SELECT d FROM ClaimDocument d JOIN FETCH d.claim c JOIN FETCH c.policy p " +
           "WHERE d.verificationStatus IN ('PENDING', 'REJECTED') ORDER BY d.documentId DESC")
    List<ClaimDocument> findPendingOrRejectedWithDetails();

    @Query("SELECT d FROM ClaimDocument d JOIN FETCH d.claim c JOIN FETCH c.policy p " +
           "WHERE LOWER(d.documentReference) LIKE LOWER(CONCAT('%', :q, '%')) OR " +
           "LOWER(d.documentType) LIKE LOWER(CONCAT('%', :q, '%')) OR " +
           "LOWER(c.claimNumber) LIKE LOWER(CONCAT('%', :q, '%')) " +
           "ORDER BY d.documentId DESC")
    List<ClaimDocument> searchWithDetails(@Param("q") String query);
}
