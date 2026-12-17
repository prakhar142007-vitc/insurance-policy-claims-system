package com.insurance.ops.dto;

import java.util.List;
import java.util.Map;

public class DashboardSummaryDto {
    private long totalCustomers;
    private long activeProducts;
    private long totalPolicies;
    private long activePolicies;
    private long totalClaims;
    private long pendingDocuments;
    private Map<String, Long> policiesByStatus;
    private Map<String, Long> claimsByStatus;
    private Map<String, Long> documentsByStatus;
    private List<PolicyDto> upcomingRenewals;
    private List<ClaimDocumentDto> pendingDocumentItems;

    public long getTotalCustomers() {
        return totalCustomers;
    }

    public void setTotalCustomers(long totalCustomers) {
        this.totalCustomers = totalCustomers;
    }

    public long getActiveProducts() {
        return activeProducts;
    }

    public void setActiveProducts(long activeProducts) {
        this.activeProducts = activeProducts;
    }

    public long getTotalPolicies() {
        return totalPolicies;
    }

    public void setTotalPolicies(long totalPolicies) {
        this.totalPolicies = totalPolicies;
    }

    public long getActivePolicies() {
        return activePolicies;
    }

    public void setActivePolicies(long activePolicies) {
        this.activePolicies = activePolicies;
    }

    public long getTotalClaims() {
        return totalClaims;
    }

    public void setTotalClaims(long totalClaims) {
        this.totalClaims = totalClaims;
    }

    public long getPendingDocuments() {
        return pendingDocuments;
    }

    public void setPendingDocuments(long pendingDocuments) {
        this.pendingDocuments = pendingDocuments;
    }

    public Map<String, Long> getPoliciesByStatus() {
        return policiesByStatus;
    }

    public void setPoliciesByStatus(Map<String, Long> policiesByStatus) {
        this.policiesByStatus = policiesByStatus;
    }

    public Map<String, Long> getClaimsByStatus() {
        return claimsByStatus;
    }

    public void setClaimsByStatus(Map<String, Long> claimsByStatus) {
        this.claimsByStatus = claimsByStatus;
    }

    public Map<String, Long> getDocumentsByStatus() {
        return documentsByStatus;
    }

    public void setDocumentsByStatus(Map<String, Long> documentsByStatus) {
        this.documentsByStatus = documentsByStatus;
    }

    public List<PolicyDto> getUpcomingRenewals() {
        return upcomingRenewals;
    }

    public void setUpcomingRenewals(List<PolicyDto> upcomingRenewals) {
        this.upcomingRenewals = upcomingRenewals;
    }

    public List<ClaimDocumentDto> getPendingDocumentItems() {
        return pendingDocumentItems;
    }

    public void setPendingDocumentItems(List<ClaimDocumentDto> pendingDocumentItems) {
        this.pendingDocumentItems = pendingDocumentItems;
    }
}
