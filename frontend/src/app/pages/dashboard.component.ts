import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { DashboardService } from '../services/dashboard.service';
import { DashboardSummary } from '../models/insurance.models';
import { AlertBannerComponent } from '../shared/alert-banner.component';
import { StatusBadgeComponent } from '../shared/status-badge.component';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink, AlertBannerComponent, StatusBadgeComponent],
  template: `
    <div class="d-flex justify-content-between align-items-center mb-3">
      <div>
        <h3 class="mb-0 fw-semibold">Operations Dashboard</h3>
        <small class="text-muted">Live summary of active policies, claim workflow states, and pending documentation</small>
      </div>
      <button class="btn btn-outline-primary btn-sm" (click)="loadSummary()">Refresh Summary</button>
    </div>

    <app-alert-banner [loading]="loading" [errorMessage]="errorMessage" (dismissError)="errorMessage = ''"></app-alert-banner>

    @if (summary) {
      <div class="row g-3 mb-4">
        <div class="col-6 col-md-4 col-xl-2">
          <div class="ops-card ops-kpi-card p-3 h-100">
            <div class="text-muted small">Customers</div>
            <div class="fs-3 fw-bold">{{ summary.totalCustomers }}</div>
            <a routerLink="/customers" class="small text-decoration-none">Manage &rarr;</a>
          </div>
        </div>
        <div class="col-6 col-md-4 col-xl-2">
          <div class="ops-card ops-kpi-card p-3 h-100" style="border-left-color: #0891b2;">
            <div class="text-muted small">Active Products</div>
            <div class="fs-3 fw-bold">{{ summary.activeProducts }}</div>
            <a routerLink="/products" class="small text-decoration-none">Catalog &rarr;</a>
          </div>
        </div>
        <div class="col-6 col-md-4 col-xl-2">
          <div class="ops-card ops-kpi-card p-3 h-100" style="border-left-color: #16a34a;">
            <div class="text-muted small">Active Policies</div>
            <div class="fs-3 fw-bold">{{ summary.activePolicies }}</div>
            <span class="small text-muted">of {{ summary.totalPolicies }} total</span>
          </div>
        </div>
        <div class="col-6 col-md-4 col-xl-2">
          <div class="ops-card ops-kpi-card p-3 h-100" style="border-left-color: #7c3aed;">
            <div class="text-muted small">Total Claims</div>
            <div class="fs-3 fw-bold">{{ summary.totalClaims }}</div>
            <a routerLink="/claims" class="small text-decoration-none">Claims Desk &rarr;</a>
          </div>
        </div>
        <div class="col-6 col-md-4 col-xl-2">
          <div class="ops-card ops-kpi-card p-3 h-100" style="border-left-color: #d97706;">
            <div class="text-muted small">Pending Docs</div>
            <div class="fs-3 fw-bold text-warning-emphasis">{{ summary.pendingDocuments }}</div>
            <a routerLink="/claim-documents" class="small text-decoration-none">Checklist &rarr;</a>
          </div>
        </div>
        <div class="col-6 col-md-4 col-xl-2">
          <div class="ops-card ops-kpi-card p-3 h-100" style="border-left-color: #dc2626;">
            <div class="text-muted small">Expiring (45d)</div>
            <div class="fs-3 fw-bold">{{ summary.upcomingRenewals.length }}</div>
            <a routerLink="/policies" class="small text-decoration-none">Renewals &rarr;</a>
          </div>
        </div>
      </div>

      <div class="row g-3 mb-4">
        <div class="col-md-4">
          <div class="ops-card p-3 h-100">
            <h6 class="fw-semibold mb-3">Policies by Status</h6>
            <div class="d-flex flex-column gap-2">
              @for (entry of statusEntries(summary.policiesByStatus); track entry.key) {
                <div class="d-flex justify-content-between align-items-center border-bottom pb-2">
                  <app-status-badge [status]="entry.key"></app-status-badge>
                  <span class="fw-semibold">{{ entry.value }}</span>
                </div>
              }
            </div>
          </div>
        </div>
        <div class="col-md-4">
          <div class="ops-card p-3 h-100">
            <h6 class="fw-semibold mb-3">Claims by Status</h6>
            <div class="d-flex flex-column gap-2">
              @for (entry of statusEntries(summary.claimsByStatus); track entry.key) {
                <div class="d-flex justify-content-between align-items-center border-bottom pb-2">
                  <app-status-badge [status]="entry.key"></app-status-badge>
                  <span class="fw-semibold">{{ entry.value }}</span>
                </div>
              }
            </div>
          </div>
        </div>
        <div class="col-md-4">
          <div class="ops-card p-3 h-100">
            <h6 class="fw-semibold mb-3">Documents by Verification</h6>
            <div class="d-flex flex-column gap-2">
              @for (entry of statusEntries(summary.documentsByStatus); track entry.key) {
                <div class="d-flex justify-content-between align-items-center border-bottom pb-2">
                  <app-status-badge [status]="entry.key"></app-status-badge>
                  <span class="fw-semibold">{{ entry.value }}</span>
                </div>
              }
            </div>
          </div>
        </div>
      </div>

      <div class="row g-3">
        <div class="col-lg-6">
          <div class="ops-card p-3 h-100">
            <div class="d-flex justify-content-between align-items-center mb-2">
              <h6 class="fw-semibold mb-0">Upcoming Policy Renewals (Next 45 Days)</h6>
              <a routerLink="/policies" class="btn btn-sm btn-outline-primary">Open Policies</a>
            </div>
            <div class="table-responsive">
              <table class="table table-sm align-middle mb-0">
                <thead>
                  <tr>
                    <th>Policy #</th>
                    <th>Customer</th>
                    <th>End Date</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  @for (p of summary.upcomingRenewals; track p.policyId) {
                    <tr>
                      <td class="fw-medium">{{ p.policyNumber }}</td>
                      <td>{{ p.customerName }}</td>
                      <td>{{ p.endDate }}</td>
                      <td><app-status-badge [status]="p.policyStatus"></app-status-badge></td>
                    </tr>
                  } @empty {
                    <tr>
                      <td colspan="4" class="text-muted text-center py-3">No policies expiring within 45 days.</td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div class="col-lg-6">
          <div class="ops-card p-3 h-100">
            <div class="d-flex justify-content-between align-items-center mb-2">
              <h6 class="fw-semibold mb-0">Pending / Rejected Claim Documents</h6>
              <a routerLink="/claim-documents" class="btn btn-sm btn-outline-primary">Review Checklist</a>
            </div>
            <div class="table-responsive">
              <table class="table table-sm align-middle mb-0">
                <thead>
                  <tr>
                    <th>Claim #</th>
                    <th>Document Type</th>
                    <th>Reference</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  @for (d of summary.pendingDocumentItems; track d.documentId) {
                    <tr>
                      <td class="fw-medium">{{ d.claimNumber }}</td>
                      <td>{{ d.documentType }}</td>
                      <td><code>{{ d.documentReference }}</code></td>
                      <td><app-status-badge [status]="d.verificationStatus"></app-status-badge></td>
                    </tr>
                  } @empty {
                    <tr>
                      <td colspan="4" class="text-muted text-center py-3">All claim documents are received or verified.</td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    }
  `
})
export class DashboardComponent implements OnInit {
  private readonly dashboardService = inject(DashboardService);

  summary: DashboardSummary | null = null;
  loading = false;
  errorMessage = '';

  ngOnInit(): void {
    this.loadSummary();
  }

  loadSummary(): void {
    this.loading = true;
    this.errorMessage = '';
    this.dashboardService.getSummary().subscribe({
      next: (data) => {
        this.summary = data;
        this.loading = false;
      },
      error: (err: Error) => {
        this.errorMessage = err.message;
        this.loading = false;
      }
    });
  }

  statusEntries(record: Record<string, number>): { key: string; value: number }[] {
    return Object.entries(record || {}).map(([key, value]) => ({ key, value }));
  }
}
