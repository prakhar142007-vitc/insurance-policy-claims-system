package com.insurance.ops.dto;

import com.insurance.ops.enums.PolicyStatus;
import jakarta.validation.constraints.*;
import java.math.BigDecimal;
import java.time.LocalDate;

public class PolicyDto {

    private Long policyId;

    @NotBlank(message = "Policy number is required")
    @Size(min = 4, max = 40, message = "Policy number must be 4 to 40 characters")
    @Pattern(regexp = "^[A-Za-z0-9_-]+$", message = "Policy number may contain only letters, digits, hyphens, and underscores")
    private String policyNumber;

    @NotNull(message = "Customer ID is required")
    private Long customerId;

    private String customerCode;
    private String customerName;

    @NotNull(message = "Product ID is required")
    private Long productId;

    private String productCode;
    private String productName;
    private String insuranceType;

    @NotNull(message = "Start date is required")
    private LocalDate startDate;

    @NotNull(message = "End date is required")
    private LocalDate endDate;

    @NotNull(message = "Premium amount is required")
    @DecimalMin(value = "0.01", message = "Premium amount must be greater than 0")
    @Digits(integer = 10, fraction = 2, message = "Premium amount must be a valid monetary amount")
    private BigDecimal premiumAmount;

    @NotNull(message = "Sum insured is required")
    @DecimalMin(value = "1.00", message = "Sum insured must be at least 1.00")
    @Digits(integer = 12, fraction = 2, message = "Sum insured must be a valid monetary amount")
    private BigDecimal sumInsured;

    @NotNull(message = "Policy status is required")
    private PolicyStatus policyStatus;

    private long claimCount;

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

    public Long getCustomerId() {
        return customerId;
    }

    public void setCustomerId(Long customerId) {
        this.customerId = customerId;
    }

    public String getCustomerCode() {
        return customerCode;
    }

    public void setCustomerCode(String customerCode) {
        this.customerCode = customerCode;
    }

    public String getCustomerName() {
        return customerName;
    }

    public void setCustomerName(String customerName) {
        this.customerName = customerName;
    }

    public Long getProductId() {
        return productId;
    }

    public void setProductId(Long productId) {
        this.productId = productId;
    }

    public String getProductCode() {
        return productCode;
    }

    public void setProductCode(String productCode) {
        this.productCode = productCode;
    }

    public String getProductName() {
        return productName;
    }

    public void setProductName(String productName) {
        this.productName = productName;
    }

    public String getInsuranceType() {
        return insuranceType;
    }

    public void setInsuranceType(String insuranceType) {
        this.insuranceType = insuranceType;
    }

    public LocalDate getStartDate() {
        return startDate;
    }

    public void setStartDate(LocalDate startDate) {
        this.startDate = startDate;
    }

    public LocalDate getEndDate() {
        return endDate;
    }

    public void setEndDate(LocalDate endDate) {
        this.endDate = endDate;
    }

    public BigDecimal getPremiumAmount() {
        return premiumAmount;
    }

    public void setPremiumAmount(BigDecimal premiumAmount) {
        this.premiumAmount = premiumAmount;
    }

    public BigDecimal getSumInsured() {
        return sumInsured;
    }

    public void setSumInsured(BigDecimal sumInsured) {
        this.sumInsured = sumInsured;
    }

    public PolicyStatus getPolicyStatus() {
        return policyStatus;
    }

    public void setPolicyStatus(PolicyStatus policyStatus) {
        this.policyStatus = policyStatus;
    }

    public long getClaimCount() {
        return claimCount;
    }

    public void setClaimCount(long claimCount) {
        this.claimCount = claimCount;
    }
}
