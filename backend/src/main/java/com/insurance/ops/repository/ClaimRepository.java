package com.insurance.ops.repository;

import com.insurance.ops.entity.Claim;
import com.insurance.ops.enums.ClaimStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;

public interface ClaimRepository extends JpaRepository<Claim, Long> {

    boolean existsByClaimNumberIgnoreCase(String claimNumber);

    boolean existsByClaimNumberIgnoreCaseAndClaimIdNot(String claimNumber, Long claimId);

    boolean existsByPolicyPolicyId(Long policyId);

    long countByPolicyPolicyId(Long policyId);

    long countByClaimStatus(ClaimStatus status);

    @Query("SELECT c FROM Claim c JOIN FETCH c.policy p JOIN FETCH p.customer cust ORDER BY c.claimId DESC")
    List<Claim> findAllWithDetails();

    @Query("SELECT c FROM Claim c JOIN FETCH c.policy p JOIN FETCH p.customer cust " +
           "WHERE LOWER(c.claimNumber) LIKE LOWER(CONCAT('%', :q, '%')) OR " +
           "LOWER(p.policyNumber) LIKE LOWER(CONCAT('%', :q, '%')) OR " +
           "LOWER(cust.fullName) LIKE LOWER(CONCAT('%', :q, '%')) " +
           "ORDER BY c.claimId DESC")
    List<Claim> searchWithDetails(@Param("q") String query);
}
