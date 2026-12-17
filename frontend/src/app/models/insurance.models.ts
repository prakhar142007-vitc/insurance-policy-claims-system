export type InsuranceType = 'HEALTH' | 'MOTOR' | 'LIFE' | 'PROPERTY' | 'TRAVEL';
export type PolicyStatus = 'ACTIVE' | 'PENDING_RENEWAL' | 'EXPIRED' | 'CANCELLED';
export type ClaimStatus = 'SUBMITTED' | 'UNDER_REVIEW' | 'DOCS_PENDING' | 'APPROVED' | 'REJECTED' | 'SETTLED';
export type VerificationStatus = 'PENDING' | 'RECEIVED' | 'VERIFIED' | 'REJECTED';

export interface Customer {
  customerId?: number;
  customerCode: string;
  fullName: string;
  dateOfBirth: string;
  phone: string;
  email: string;
  address: string;
}

export interface InsuranceProduct {
  productId?: number;
  productCode: string;
  productName: string;
  insuranceType: InsuranceType;
  description?: string;
  basePremium: number;
  active: boolean;
}

export interface Policy {
  policyId?: number;
  policyNumber: string;
  customerId: number;
  customerCode?: string;
  customerName?: string;
  productId: number;
  productCode?: string;
  productName?: string;
  insuranceType?: string;
  startDate: string;
  endDate: string;
  premiumAmount: number;
  sumInsured: number;
  policyStatus: PolicyStatus;
  claimCount?: number;
}

export interface Claim {
  claimId?: number;
  claimNumber: string;
  policyId: number;
  policyNumber?: string;
  customerName?: string;
  policyStartDate?: string;
  policyEndDate?: string;
  policySumInsured?: number;
  incidentDate: string;
  claimDate: string;
  claimedAmount: number;
  approvedAmount?: number | null;
  claimStatus: ClaimStatus;
  remarks?: string;
  documentCount?: number;
}

export interface ClaimDocument {
  documentId?: number;
  claimId: number;
  claimNumber?: string;
  policyNumber?: string;
  documentType: string;
  documentReference: string;
  receivedDate?: string | null;
  verificationStatus: VerificationStatus;
  remarks?: string;
}

export interface DashboardSummary {
  totalCustomers: number;
  activeProducts: number;
  totalPolicies: number;
  activePolicies: number;
  totalClaims: number;
  pendingDocuments: number;
  policiesByStatus: Record<string, number>;
  claimsByStatus: Record<string, number>;
  documentsByStatus: Record<string, number>;
  upcomingRenewals: Policy[];
  pendingDocumentItems: ClaimDocument[];
}

export interface ApiErrorPayload {
  timestamp?: string;
  status?: number;
  error?: string;
  message?: string;
  path?: string;
  fieldErrors?: Record<string, string>;
}
