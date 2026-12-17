package com.insurance.ops.dto;

import com.insurance.ops.enums.InsuranceType;
import jakarta.validation.constraints.*;
import java.math.BigDecimal;

public class InsuranceProductDto {

    private Long productId;

    @NotBlank(message = "Product code is required")
    @Size(min = 3, max = 30, message = "Product code must be 3 to 30 characters")
    @Pattern(regexp = "^[A-Za-z0-9_-]+$", message = "Product code may contain only letters, digits, hyphens, and underscores")
    private String productCode;

    @NotBlank(message = "Product name is required")
    @Size(min = 3, max = 120, message = "Product name must be 3 to 120 characters")
    private String productName;

    @NotNull(message = "Insurance type is required")
    private InsuranceType insuranceType;

    @Size(max = 500, message = "Description must not exceed 500 characters")
    private String description;

    @NotNull(message = "Base premium is required")
    @DecimalMin(value = "0.01", message = "Base premium must be greater than 0")
    @Digits(integer = 10, fraction = 2, message = "Base premium must be a valid monetary amount")
    private BigDecimal basePremium;

    @NotNull(message = "Active flag is required")
    private Boolean active = Boolean.TRUE;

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

    public InsuranceType getInsuranceType() {
        return insuranceType;
    }

    public void setInsuranceType(InsuranceType insuranceType) {
        this.insuranceType = insuranceType;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public BigDecimal getBasePremium() {
        return basePremium;
    }

    public void setBasePremium(BigDecimal basePremium) {
        this.basePremium = basePremium;
    }

    public Boolean getActive() {
        return active;
    }

    public void setActive(Boolean active) {
        this.active = active;
    }
}
