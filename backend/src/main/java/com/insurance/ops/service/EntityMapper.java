package com.insurance.ops.service;

import com.insurance.ops.dto.*;
import com.insurance.ops.entity.*;
import org.springframework.stereotype.Component;

@Component
public class EntityMapper {

    public CustomerDto toCustomerDto(Customer entity) {
        CustomerDto dto = new CustomerDto();
        dto.setCustomerId(entity.getCustomerId());
        dto.setCustomerCode(entity.getCustomerCode());
        dto.setFullName(entity.getFullName());
        dto.setDateOfBirth(entity.getDateOfBirth());
        dto.setPhone(entity.getPhone());
        dto.setEmail(entity.getEmail());
        dto.setAddress(entity.getAddress());
        return dto;
    }

    public InsuranceProductDto toProductDto(InsuranceProduct entity) {
        InsuranceProductDto dto = new InsuranceProductDto();
        dto.setProductId(entity.getProductId());
        dto.setProductCode(entity.getProductCode());
        dto.setProductName(entity.getProductName());
        dto.setInsuranceType(entity.getInsuranceType());
        dto.setDescription(entity.getDescription());
        dto.setBasePremium(entity.getBasePremium());
        dto.setActive(entity.getActive());
        return dto;
    }

    public PolicyDto toPolicyDto(Policy entity, long claimCount) {
        PolicyDto dto = new PolicyDto();
        dto.setPolicyId(entity.getPolicyId());
        dto.setPolicyNumber(entity.getPolicyNumber());
        dto.setCustomerId(entity.getCustomer().getCustomerId());
        dto.setCustomerCode(entity.getCustomer().getCustomerCode());
        dto.setCustomerName(entity.getCustomer().getFullName());
        dto.setProductId(entity.getProduct().getProductId());
        dto.setProductCode(entity.getProduct().getProductCode());
        dto.setProductName(entity.getProduct().getProductName());
        dto.setInsuranceType(entity.getProduct().getInsuranceType().name());
        dto.setStartDate(entity.getStartDate());
        dto.setEndDate(entity.getEndDate());
        dto.setPremiumAmount(entity.getPremiumAmount());
        dto.setSumInsured(entity.getSumInsured());
        dto.setPolicyStatus(entity.getPolicyStatus());
        dto.setClaimCount(claimCount);
        return dto;
    }

    public ClaimDto toClaimDto(Claim entity, long documentCount) {
        ClaimDto dto = new ClaimDto();
        dto.setClaimId(entity.getClaimId());
        dto.setClaimNumber(entity.getClaimNumber());
        dto.setPolicyId(entity.getPolicy().getPolicyId());
        dto.setPolicyNumber(entity.getPolicy().getPolicyNumber());
        dto.setCustomerName(entity.getPolicy().getCustomer().getFullName());
        dto.setPolicyStartDate(entity.getPolicy().getStartDate());
        dto.setPolicyEndDate(entity.getPolicy().getEndDate());
        dto.setPolicySumInsured(entity.getPolicy().getSumInsured());
        dto.setIncidentDate(entity.getIncidentDate());
        dto.setClaimDate(entity.getClaimDate());
        dto.setClaimedAmount(entity.getClaimedAmount());
        dto.setApprovedAmount(entity.getApprovedAmount());
        dto.setClaimStatus(entity.getClaimStatus());
        dto.setRemarks(entity.getRemarks());
        dto.setDocumentCount(documentCount);
        return dto;
    }

    public ClaimDocumentDto toClaimDocumentDto(ClaimDocument entity) {
        ClaimDocumentDto dto = new ClaimDocumentDto();
        dto.setDocumentId(entity.getDocumentId());
        dto.setClaimId(entity.getClaim().getClaimId());
        dto.setClaimNumber(entity.getClaim().getClaimNumber());
        dto.setPolicyNumber(entity.getClaim().getPolicy().getPolicyNumber());
        dto.setDocumentType(entity.getDocumentType());
        dto.setDocumentReference(entity.getDocumentReference());
        dto.setReceivedDate(entity.getReceivedDate());
        dto.setVerificationStatus(entity.getVerificationStatus());
        dto.setRemarks(entity.getRemarks());
        return dto;
    }
}
