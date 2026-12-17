package com.insurance.ops.service;

import com.insurance.ops.dto.PolicyDto;
import com.insurance.ops.entity.Customer;
import com.insurance.ops.entity.InsuranceProduct;
import com.insurance.ops.entity.Policy;
import com.insurance.ops.enums.PolicyStatus;
import com.insurance.ops.exception.BusinessRuleException;
import com.insurance.ops.exception.ConflictException;
import com.insurance.ops.exception.ResourceNotFoundException;
import com.insurance.ops.repository.ClaimRepository;
import com.insurance.ops.repository.PolicyRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@Service
@Transactional
public class PolicyService {

    private final PolicyRepository policyRepository;
    private final CustomerService customerService;
    private final InsuranceProductService productService;
    private final ClaimRepository claimRepository;
    private final EntityMapper mapper;

    public PolicyService(PolicyRepository policyRepository,
                         CustomerService customerService,
                         InsuranceProductService productService,
                         ClaimRepository claimRepository,
                         EntityMapper mapper) {
        this.policyRepository = policyRepository;
        this.customerService = customerService;
        this.productService = productService;
        this.claimRepository = claimRepository;
        this.mapper = mapper;
    }

    @Transactional(readOnly = true)
    public List<PolicyDto> getAll(String search) {
        List<Policy> policies = (search != null && !search.isBlank())
                ? policyRepository.searchWithDetails(search.trim())
                : policyRepository.findAllWithDetails();
        return policies.stream()
                .map(p -> mapper.toPolicyDto(p, claimRepository.countByPolicyPolicyId(p.getPolicyId())))
                .toList();
    }

    @Transactional(readOnly = true)
    public PolicyDto getById(Long id) {
        Policy entity = findEntity(id);
        return mapper.toPolicyDto(entity, claimRepository.countByPolicyPolicyId(id));
    }

    public PolicyDto create(PolicyDto dto) {
        String policyNumber = dto.getPolicyNumber().trim().toUpperCase();
        if (policyRepository.existsByPolicyNumberIgnoreCase(policyNumber)) {
            throw new ConflictException("Policy number already exists: " + policyNumber);
        }

        Customer customer = customerService.findEntity(dto.getCustomerId());
        InsuranceProduct product = productService.findEntity(dto.getProductId());

        if (!Boolean.TRUE.equals(product.getActive())) {
            throw new BusinessRuleException("Cannot issue a policy for an inactive insurance product: " + product.getProductCode());
        }

        validatePolicyDatesAndAmounts(dto.getStartDate(), dto.getEndDate(), dto.getPremiumAmount(), dto.getSumInsured());

        Policy entity = new Policy();
        applyFields(entity, dto, policyNumber, customer, product);
        Policy saved = policyRepository.save(entity);
        return mapper.toPolicyDto(saved, 0);
    }

    public PolicyDto update(Long id, PolicyDto dto) {
        Policy entity = findEntity(id);
        String policyNumber = dto.getPolicyNumber().trim().toUpperCase();
        if (policyRepository.existsByPolicyNumberIgnoreCaseAndPolicyIdNot(policyNumber, id)) {
            throw new ConflictException("Policy number already exists: " + policyNumber);
        }

        Customer customer = customerService.findEntity(dto.getCustomerId());
        InsuranceProduct product = productService.findEntity(dto.getProductId());
        validatePolicyDatesAndAmounts(dto.getStartDate(), dto.getEndDate(), dto.getPremiumAmount(), dto.getSumInsured());

        applyFields(entity, dto, policyNumber, customer, product);
        Policy saved = policyRepository.save(entity);
        return mapper.toPolicyDto(saved, claimRepository.countByPolicyPolicyId(id));
    }

    public PolicyDto updateStatus(Long id, PolicyStatus status) {
        Policy entity = findEntity(id);
        entity.setPolicyStatus(status);
        Policy saved = policyRepository.save(entity);
        return mapper.toPolicyDto(saved, claimRepository.countByPolicyPolicyId(id));
    }

    public PolicyDto renew(Long id, LocalDate newEndDate, BigDecimal newPremiumAmount) {
        Policy entity = findEntity(id);
        if (entity.getPolicyStatus() == PolicyStatus.CANCELLED) {
            throw new BusinessRuleException("Cancelled policies cannot be renewed directly. Issue a new policy instead.");
        }
        if (newEndDate == null || !newEndDate.isAfter(entity.getEndDate())) {
            throw new BusinessRuleException("Renewal end date must be after the current policy end date (" + entity.getEndDate() + ").");
        }
        if (newPremiumAmount != null) {
            if (newPremiumAmount.compareTo(BigDecimal.ZERO) <= 0) {
                throw new BusinessRuleException("Renewal premium amount must be greater than 0.");
            }
            if (entity.getSumInsured().compareTo(newPremiumAmount) < 0) {
                throw new BusinessRuleException("Sum insured must be greater than or equal to the premium amount.");
            }
            entity.setPremiumAmount(newPremiumAmount);
        }
        entity.setEndDate(newEndDate);
        entity.setPolicyStatus(PolicyStatus.ACTIVE);
        Policy saved = policyRepository.save(entity);
        return mapper.toPolicyDto(saved, claimRepository.countByPolicyPolicyId(id));
    }

    public void delete(Long id) {
        Policy entity = findEntity(id);
        if (claimRepository.existsByPolicyPolicyId(id)) {
            throw new ConflictException("Cannot delete policy with existing claims; update policy status to CANCELLED instead.");
        }
        policyRepository.delete(entity);
    }

    public Policy findEntity(Long id) {
        return policyRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Policy not found with ID: " + id));
    }

    private void validatePolicyDatesAndAmounts(LocalDate startDate, LocalDate endDate, BigDecimal premium, BigDecimal sumInsured) {
        if (!endDate.isAfter(startDate)) {
            throw new BusinessRuleException("Policy end date must be after the start date.");
        }
        if (sumInsured.compareTo(premium) < 0) {
            throw new BusinessRuleException("Sum insured must be greater than or equal to the premium amount.");
        }
    }

    private void applyFields(Policy entity, PolicyDto dto, String policyNumber, Customer customer, InsuranceProduct product) {
        entity.setPolicyNumber(policyNumber);
        entity.setCustomer(customer);
        entity.setProduct(product);
        entity.setStartDate(dto.getStartDate());
        entity.setEndDate(dto.getEndDate());
        entity.setPremiumAmount(dto.getPremiumAmount());
        entity.setSumInsured(dto.getSumInsured());
        entity.setPolicyStatus(dto.getPolicyStatus());
    }
}
