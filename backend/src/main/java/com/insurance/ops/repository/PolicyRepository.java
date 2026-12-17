package com.insurance.ops.repository;

import com.insurance.ops.entity.Policy;
import com.insurance.ops.enums.PolicyStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.time.LocalDate;
import java.util.List;

public interface PolicyRepository extends JpaRepository<Policy, Long> {

    boolean existsByPolicyNumberIgnoreCase(String policyNumber);

    boolean existsByPolicyNumberIgnoreCaseAndPolicyIdNot(String policyNumber, Long policyId);

    boolean existsByCustomerCustomerId(Long customerId);

    boolean existsByProductProductId(Long productId);

    long countByPolicyStatus(PolicyStatus status);

    @Query("SELECT p FROM Policy p JOIN FETCH p.customer c JOIN FETCH p.product pr ORDER BY p.policyId DESC")
    List<Policy> findAllWithDetails();

    @Query("SELECT p FROM Policy p JOIN FETCH p.customer c JOIN FETCH p.product pr " +
           "WHERE LOWER(p.policyNumber) LIKE LOWER(CONCAT('%', :q, '%')) OR " +
           "LOWER(c.fullName) LIKE LOWER(CONCAT('%', :q, '%')) OR " +
           "LOWER(pr.productName) LIKE LOWER(CONCAT('%', :q, '%')) " +
           "ORDER BY p.policyId DESC")
    List<Policy> searchWithDetails(@Param("q") String query);

    @Query("SELECT p FROM Policy p JOIN FETCH p.customer c JOIN FETCH p.product pr " +
           "WHERE p.endDate BETWEEN :start AND :end AND p.policyStatus IN ('ACTIVE', 'PENDING_RENEWAL') " +
           "ORDER BY p.endDate ASC")
    List<Policy> findExpiringBetween(@Param("start") LocalDate start, @Param("end") LocalDate end);
}
