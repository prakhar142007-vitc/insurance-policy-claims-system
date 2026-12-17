package com.insurance.ops.dto;

import com.insurance.ops.enums.ClaimStatus;
import jakarta.validation.constraints.*;
import java.math.BigDecimal;
import java.time.LocalDate;

public class ClaimDto {

    private Long claimId;

    @NotBlank(message = "Claim number is required")
    @Size(min = 4, max = 40, message = "Claim number must be 4 to 40 characters")
    @Pattern(regexp = "^[A-Za-z0-9_-]+$", message = "Claim number may contain only letters, digits, hyphens, and underscores")
    private String claimNumber;

    @NotNull(message = "Policy ID is required")
    private Long policyId;

    private String policyNumber;
    private String customerName;
    private LocalDate policyStartDate;
    private LocalDate policyEndDate;
    private BigDecimal policySumInsured;

    @NotNull(message = "Incident date is required")
    private LocalDate incidentDate;

    @NotNull(message = "Claim date is required")
    private LocalDate claimDate;

    @NotNull(message = "Claimed amount is required")
    @DecimalMin(value = "0.01", message = "Claimed amount must be greater than 0")
    @Digits(integer = 12, fraction = 2, message = "Claimed amount must be a valid monetary amount")
    private BigDecimal claimedAmount;

    @DecimalMin(value = "0.00", message = "Approved amount cannot be negative")
    @Digits(integer = 12, fraction = 2, message = "Approved amount must be a valid monetary amount")
    private BigDecimal approvedAmount;

    @NotNull(message = "Claim status is required")
    private ClaimStatus claimStatus;

    @Size(max = 500, message = "Remarks must not exceed 500 characters")
    private String remarks;

    private long documentCount;

    public Long getClaimId() {
        return claimId;
    }

    public void setClaimId(Long claimId) {
        this.claimId = claimId;
    }

    public String getClaimNumber() {
        return claimNumber;
    }

    public void setClaimNumber(String claimNumber) {
        this.claimNumber = claimNumber;
    }

    public Long getPolicyId() {
        return policyId;
    }

    public void setPolicyId(Long policyId) {
        this.policyId = policyId;
    }

    public String getPolicyNumber() {
        return policyNumber;
    }

    public void setPolicyNumber(String policyNumber) {
        this.policyNumber = policyNumber;
    }

    public String getCustomerName() {
        return customerName;
    }

    public void setCustomerName(String customerName) {
        this.customerName = customerName;
    }

    public LocalDate getPolicyStartDate() {
        return policyStartDate;
    }

    public void setPolicyStartDate(LocalDate policyStartDate) {
        this.policyStartDate = policyStartDate;
    }

    public LocalDate getPolicyEndDate() {
        return policyEndDate;
    }

    public void setPolicyEndDate(LocalDate policyEndDate) {
        this.policyEndDate = policyEndDate;
    }

    public BigDecimal getPolicySumInsured() {
        return policySumInsured;
    }

    public void setPolicySumInsured(BigDecimal policySumInsured) {
        this.policySumInsured = policySumInsured;
    }

    public LocalDate getIncidentDate() {
        return incidentDate;
    }

    public void setIncidentDate(LocalDate incidentDate) {
        this.incidentDate = incidentDate;
    }

    public LocalDate getClaimDate() {
        return claimDate;
    }

    public void setClaimDate(LocalDate claimDate) {
        this.claimDate = claimDate;
    }

    public BigDecimal getClaimedAmount() {
        return claimedAmount;
    }

    public void setClaimedAmount(BigDecimal claimedAmount) {
        this.claimedAmount = claimedAmount;
    }

    public BigDecimal getApprovedAmount() {
        return approvedAmount;
    }

    public void setApprovedAmount(BigDecimal approvedAmount) {
        this.approvedAmount = approvedAmount;
    }

    public ClaimStatus getClaimStatus() {
        return claimStatus;
    }

    public void setClaimStatus(ClaimStatus claimStatus) {
        this.claimStatus = claimStatus;
    }

    public String getRemarks() {
        return remarks;
    }

    public void setRemarks(String remarks) {
        this.remarks = remarks;
    }

    public long getDocumentCount() {
        return documentCount;
    }

    public void setDocumentCount(long documentCount) {
        this.documentCount = documentCount;
    }
}
