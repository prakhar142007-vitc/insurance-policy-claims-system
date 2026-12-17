package com.insurance.ops;

import com.insurance.ops.dto.ClaimDto;
import com.insurance.ops.entity.Claim;
import com.insurance.ops.entity.Customer;
import com.insurance.ops.entity.InsuranceProduct;
import com.insurance.ops.entity.Policy;
import com.insurance.ops.enums.ClaimStatus;
import com.insurance.ops.enums.InsuranceType;
import com.insurance.ops.enums.PolicyStatus;
import com.insurance.ops.exception.BusinessRuleException;
import com.insurance.ops.exception.ConflictException;
import com.insurance.ops.repository.ClaimDocumentRepository;
import com.insurance.ops.repository.ClaimRepository;
import com.insurance.ops.repository.PolicyRepository;
import com.insurance.ops.service.ClaimService;
import com.insurance.ops.service.EntityMapper;
import com.insurance.ops.service.PolicyService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.lang.reflect.Proxy;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.Optional;
import java.util.concurrent.atomic.AtomicBoolean;

import static org.junit.jupiter.api.Assertions.*;

class ClaimValidationServiceTest {

    private Policy activePolicy;
    private boolean claimExistsForPolicy;
    private AtomicBoolean policyDeleted;
    private PolicyService policyService;
    private ClaimService claimService;

    @BeforeEach
    void setUp() {
        claimExistsForPolicy = false;
        policyDeleted = new AtomicBoolean(false);

        Customer customer = new Customer();
        customer.setCustomerId(1L);
        customer.setCustomerCode("CUST-001");
        customer.setFullName("Aarav Sharma");

        InsuranceProduct product = new InsuranceProduct();
        product.setProductId(1L);
        product.setProductCode("PROD-HLT");
        product.setProductName("Comprehensive Health Shield");
        product.setInsuranceType(InsuranceType.HEALTH);
        product.setActive(true);

        activePolicy = new Policy();
        activePolicy.setPolicyId(10L);
        activePolicy.setPolicyNumber("POL-2026-001");
        activePolicy.setCustomer(customer);
        activePolicy.setProduct(product);
        activePolicy.setStartDate(LocalDate.of(2026, 1, 1));
        activePolicy.setEndDate(LocalDate.of(2026, 12, 31));
        activePolicy.setPremiumAmount(new BigDecimal("12500.00"));
        activePolicy.setSumInsured(new BigDecimal("500000.00"));
        activePolicy.setPolicyStatus(PolicyStatus.ACTIVE);

        PolicyRepository policyRepo = (PolicyRepository) Proxy.newProxyInstance(
                PolicyRepository.class.getClassLoader(),
                new Class<?>[]{PolicyRepository.class},
                (proxy, method, args) -> {
                    return switch (method.getName()) {
                        case "findById" -> Long.valueOf(10L).equals(args[0]) ? Optional.of(activePolicy) : Optional.empty();
                        case "delete" -> {
                            policyDeleted.set(true);
                            yield null;
                        }
                        default -> null;
                    };
                });

        ClaimRepository claimRepo = (ClaimRepository) Proxy.newProxyInstance(
                ClaimRepository.class.getClassLoader(),
                new Class<?>[]{ClaimRepository.class},
                (proxy, method, args) -> {
                    return switch (method.getName()) {
                        case "existsByClaimNumberIgnoreCase" -> false;
                        case "existsByPolicyPolicyId" -> claimExistsForPolicy;
                        case "save" -> {
                            Claim c = (Claim) args[0];
                            c.setClaimId(100L);
                            yield c;
                        }
                        default -> null;
                    };
                });

        ClaimDocumentRepository docRepo = (ClaimDocumentRepository) Proxy.newProxyInstance(
                ClaimDocumentRepository.class.getClassLoader(),
                new Class<?>[]{ClaimDocumentRepository.class},
                (proxy, method, args) -> 0L);

        EntityMapper mapper = new EntityMapper();
        policyService = new PolicyService(policyRepo, null, null, claimRepo, mapper);
        claimService = new ClaimService(claimRepo, policyService, docRepo, mapper);
    }

    @Test
    void createClaim_withinPolicyValidity_succeeds() {
        ClaimDto dto = new ClaimDto();
        dto.setClaimNumber("CLM-2026-001");
        dto.setPolicyId(10L);
        dto.setIncidentDate(LocalDate.of(2026, 6, 15));
        dto.setClaimDate(LocalDate.of(2026, 6, 18));
        dto.setClaimedAmount(new BigDecimal("45000.00"));
        dto.setClaimStatus(ClaimStatus.SUBMITTED);

        ClaimDto created = claimService.create(dto);
        assertEquals(100L, created.getClaimId());
        assertEquals("CLM-2026-001", created.getClaimNumber());
    }

    @Test
    void createClaim_outsidePolicyDates_throwsBusinessRuleException() {
        ClaimDto dto = new ClaimDto();
        dto.setClaimNumber("CLM-2026-002");
        dto.setPolicyId(10L);
        dto.setIncidentDate(LocalDate.of(2027, 1, 5));
        dto.setClaimDate(LocalDate.of(2027, 1, 6));
        dto.setClaimedAmount(new BigDecimal("15000.00"));
        dto.setClaimStatus(ClaimStatus.SUBMITTED);

        BusinessRuleException ex = assertThrows(BusinessRuleException.class, () -> claimService.create(dto));
        assertTrue(ex.getMessage().contains("policy validity period"));
    }

    @Test
    void deletePolicyWithClaims_throwsConflictException() {
        claimExistsForPolicy = true;

        ConflictException ex = assertThrows(ConflictException.class, () -> policyService.delete(10L));
        assertTrue(ex.getMessage().contains("Cannot delete policy with existing claims"));
        assertFalse(policyDeleted.get());
    }
}
