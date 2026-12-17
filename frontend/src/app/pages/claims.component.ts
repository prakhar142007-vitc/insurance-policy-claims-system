import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AbstractControl, FormBuilder, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
import { ClaimService } from '../services/claim.service';
import { PolicyService } from '../services/policy.service';
import { Claim, ClaimStatus, Policy } from '../models/insurance.models';
import { AlertBannerComponent } from '../shared/alert-banner.component';
import { SearchToolbarComponent } from '../shared/search-toolbar.component';
import { StatusBadgeComponent } from '../shared/status-badge.component';
import { ConfirmDialogComponent } from '../shared/confirm-dialog.component';

function claimDateCrossValidator(group: AbstractControl): ValidationErrors | null {
  const incidentDate = group.get('incidentDate')?.value;
  const claimDate = group.get('claimDate')?.value;
  const claimed = Number(group.get('claimedAmount')?.value ?? 0);
  const approvedRaw = group.get('approvedAmount')?.value;
  const approved = approvedRaw !== null && approvedRaw !== '' ? Number(approvedRaw) : null;

  const errors: ValidationErrors = {};
  if (incidentDate && claimDate && claimDate < incidentDate) {
    errors['claimBeforeIncident'] = true;
  }
  if (approved !== null && approved > claimed) {
    errors['approvedExceedsClaimed'] = true;
  }
  return Object.keys(errors).length ? errors : null;
}

@Component({
  selector: 'app-claims',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, AlertBannerComponent, SearchToolbarComponent, StatusBadgeComponent, ConfirmDialogComponent],
  template: `
    <div class="mb-3">
      <h3 class="mb-0 fw-semibold">Claims Registration &amp; Tracking</h3>
      <small class="text-muted">Register claims against valid policies, enforce incident date checks, and update claim adjudication statuses</small>
    </div>

    <app-alert-banner
      [loading]="loading"
      [errorMessage]="errorMessage"
      [successMessage]="successMessage"
      (dismissError)="errorMessage = ''"
      (dismissSuccess)="successMessage = ''">
    </app-alert-banner>

    <div class="row g-3">
      <div [class]="panelMode !== 'none' ? 'col-lg-8' : 'col-12'">
        <div class="ops-card p-3">
          <app-search-toolbar
            placeholder="Search by claim #, policy #, or customer..."
            addLabel="Register Claim"
            (searchSubmit)="loadClaims($event)"
            (refresh)="loadClaims(currentSearch)"
            (addNew)="openCreate()">
          </app-search-toolbar>

          <div class="table-responsive">
            <table class="table table-hover align-middle mb-0">
              <thead>
                <tr>
                  <th>Claim #</th>
                  <th>Policy #</th>
                  <th>Customer</th>
                  <th>Incident Date</th>
                  <th class="text-end">Claimed</th>
                  <th class="text-end">Approved</th>
                  <th>Status</th>
                  <th class="text-end">Actions</th>
                </tr>
              </thead>
              <tbody>
                @for (c of claims; track c.claimId) {
                  <tr>
                    <td><code>{{ c.claimNumber }}</code></td>
                    <td>{{ c.policyNumber }}</td>
                    <td class="fw-medium">{{ c.customerName }}</td>
                    <td>{{ c.incidentDate }}</td>
                    <td class="text-end">{{ c.claimedAmount | number:'1.2-2' }}</td>
                    <td class="text-end">{{ c.approvedAmount != null ? (c.approvedAmount | number:'1.2-2') : '—' }}</td>
                    <td><app-status-badge [status]="c.claimStatus"></app-status-badge></td>
                    <td class="text-end text-nowrap">
                      <button class="btn btn-sm btn-outline-secondary me-1" (click)="viewDetails(c)">Details</button>
                      <button class="btn btn-sm btn-outline-primary me-1" (click)="openEdit(c)">Edit</button>
                      <button class="btn btn-sm btn-outline-success me-1" (click)="openStatusUpdate(c)">Status</button>
                      <button class="btn btn-sm btn-outline-danger" (click)="confirmDelete(c)">Delete</button>
                    </td>
                  </tr>
                } @empty {
                  <tr>
                    <td colspan="8" class="text-center text-muted py-4">No claims found.</td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        </div>
      </div>

      @if (panelMode === 'form') {
        <div class="col-lg-4">
          <div class="ops-card p-3">
            <div class="d-flex justify-content-between align-items-center mb-3">
              <h5 class="mb-0">{{ editingId ? 'Edit Claim' : 'Register New Claim' }}</h5>
              <button type="button" class="btn-close" (click)="panelMode = 'none'"></button>
            </div>

            <form [formGroup]="form" (ngSubmit)="submit()">
              <div class="mb-2">
                <label class="form-label required">Claim Number</label>
                <input type="text" class="form-control" formControlName="claimNumber" placeholder="CLM-2026-0110" />
                @if (invalid('claimNumber')) {
                  <div class="invalid-feedback">4-40 alphanumeric characters, hyphens, or underscores required.</div>
                }
              </div>

              <div class="mb-2">
                <label class="form-label required">Policy</label>
                <select class="form-select" formControlName="policyId">
                  <option [ngValue]="0" disabled>-- Select Policy --</option>
                  @for (p of policies; track p.policyId) {
                    <option [ngValue]="p.policyId">
                      {{ p.policyNumber }} - {{ p.customerName }} ({{ p.policyStatus }})
                    </option>
                  }
                </select>
                @if (selectedFormPolicy) {
                  <div class="form-text text-primary">
                    Valid: {{ selectedFormPolicy.startDate }} to {{ selectedFormPolicy.endDate }} | Sum Insured: {{ selectedFormPolicy.sumInsured | number:'1.2-2' }}
                  </div>
                }
              </div>

              <div class="row g-2 mb-2">
                <div class="col-6">
                  <label class="form-label required">Incident Date</label>
                  <input type="date" class="form-control" formControlName="incidentDate" />
                </div>
                <div class="col-6">
                  <label class="form-label required">Claim Date</label>
                  <input type="date" class="form-control" formControlName="claimDate" />
                </div>
                @if (form.errors?.['claimBeforeIncident'] && (form.dirty || form.touched)) {
                  <div class="invalid-feedback">Claim date cannot be earlier than incident date.</div>
                }
                @if (incidentOutsidePolicyWindow) {
                  <div class="text-warning-emphasis small">
                    Note: Incident date is outside the selected policy period; backend validation will reject this submission.
                  </div>
                }
              </div>

              <div class="row g-2 mb-2">
                <div class="col-6">
                  <label class="form-label required">Claimed Amount</label>
                  <input type="number" step="0.01" class="form-control" formControlName="claimedAmount" />
                </div>
                <div class="col-6">
                  <label class="form-label">Approved Amount</label>
                  <input type="number" step="0.01" class="form-control" formControlName="approvedAmount" />
                </div>
                @if (form.errors?.['approvedExceedsClaimed']) {
                  <div class="invalid-feedback">Approved amount cannot exceed claimed amount.</div>
                }
              </div>

              <div class="mb-2">
                <label class="form-label required">Claim Status</label>
                <select class="form-select" formControlName="claimStatus">
                  @for (s of claimStatuses; track s) {
                    <option [value]="s">{{ s }}</option>
                  }
                </select>
              </div>

              <div class="mb-3">
                <label class="form-label">Remarks</label>
                <textarea class="form-control" rows="2" formControlName="remarks" placeholder="Incident and assessment notes"></textarea>
              </div>

              <div class="d-flex gap-2">
                <button type="submit" class="btn btn-primary flex-grow-1" [disabled]="saving">
                  {{ saving ? 'Saving...' : (editingId ? 'Update Claim' : 'Register Claim') }}
                </button>
                <button type="button" class="btn btn-outline-secondary" (click)="panelMode = 'none'">Cancel</button>
              </div>
            </form>
          </div>
        </div>
      } @else if (panelMode === 'status' && selectedClaim) {
        <div class="col-lg-4">
          <div class="ops-card p-3">
            <div class="d-flex justify-content-between align-items-center mb-3">
              <h5 class="mb-0">Update Claim Status</h5>
              <button type="button" class="btn-close" (click)="panelMode = 'none'"></button>
            </div>
            <p class="small text-muted">
              Claim <strong>{{ selectedClaim.claimNumber }}</strong> (Claimed: {{ selectedClaim.claimedAmount | number:'1.2-2' }})
            </p>
            <form [formGroup]="statusForm" (ngSubmit)="submitStatusUpdate()">
              <div class="mb-2">
                <label class="form-label required">New Status</label>
                <select class="form-select" formControlName="claimStatus">
                  @for (s of claimStatuses; track s) {
                    <option [value]="s">{{ s }}</option>
                  }
                </select>
              </div>
              <div class="mb-2">
                <label class="form-label">Approved Amount</label>
                <input type="number" step="0.01" class="form-control" formControlName="approvedAmount" />
              </div>
              <div class="mb-3">
                <label class="form-label">Officer Remarks</label>
                <textarea class="form-control" rows="2" formControlName="remarks"></textarea>
              </div>
              <div class="d-flex gap-2">
                <button type="submit" class="btn btn-success flex-grow-1" [disabled]="saving">Apply Status</button>
                <button type="button" class="btn btn-outline-secondary" (click)="panelMode = 'none'">Cancel</button>
              </div>
            </form>
          </div>
        </div>
      } @else if (panelMode === 'detail' && selectedClaim) {
        <div class="col-lg-4">
          <div class="ops-card p-3">
            <div class="d-flex justify-content-between align-items-center mb-3">
              <h5 class="mb-0">Claim Details</h5>
              <button type="button" class="btn-close" (click)="panelMode = 'none'"></button>
            </div>
            <dl class="detail-dl mb-0">
              <dt>Claim Number</dt>
              <dd><code>{{ selectedClaim.claimNumber }}</code></dd>
              <dt>Policy Number</dt>
              <dd>{{ selectedClaim.policyNumber }} (Valid {{ selectedClaim.policyStartDate }} to {{ selectedClaim.policyEndDate }})</dd>
              <dt>Policyholder</dt>
              <dd>{{ selectedClaim.customerName }}</dd>
              <dt>Incident Date / Claim Date</dt>
              <dd>{{ selectedClaim.incidentDate }} / {{ selectedClaim.claimDate }}</dd>
              <dt>Claimed / Approved Amount</dt>
              <dd>
                {{ selectedClaim.claimedAmount | number:'1.2-2' }} /
                {{ selectedClaim.approvedAmount != null ? (selectedClaim.approvedAmount | number:'1.2-2') : 'Pending' }}
              </dd>
              <dt>Status</dt>
              <dd><app-status-badge [status]="selectedClaim.claimStatus"></app-status-badge></dd>
              <dt>Document Metadata Count</dt>
              <dd>{{ selectedClaim.documentCount ?? 0 }}</dd>
              <dt>Remarks</dt>
              <dd class="mb-0">{{ selectedClaim.remarks || '—' }}</dd>
            </dl>
          </div>
        </div>
      }
    </div>

    <app-confirm-dialog
      [visible]="!!deleteTarget"
      title="Delete Claim"
      [message]="'Delete claim ' + (deleteTarget?.claimNumber ?? '') + '? Claims with attached documents or SETTLED status cannot be deleted.'"
      confirmLabel="Delete"
      (confirmed)="executeDelete()"
      (cancelled)="deleteTarget = null">
    </app-confirm-dialog>
  `
})
export class ClaimsComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly claimService = inject(ClaimService);
  private readonly policyService = inject(PolicyService);

  claims: Claim[] = [];
  policies: Policy[] = [];
  selectedClaim: Claim | null = null;
  deleteTarget: Claim | null = null;
  claimStatuses: ClaimStatus[] = ['SUBMITTED', 'UNDER_REVIEW', 'DOCS_PENDING', 'APPROVED', 'REJECTED', 'SETTLED'];

  panelMode: 'none' | 'form' | 'detail' | 'status' = 'none';
  editingId: number | null = null;
  loading = false;
  saving = false;
  currentSearch = '';
  errorMessage = '';
  successMessage = '';

  form = this.fb.group(
    {
      claimNumber: ['', [Validators.required, Validators.minLength(4), Validators.maxLength(40), Validators.pattern(/^[A-Za-z0-9_-]+$/)]],
      policyId: [0, [Validators.required, Validators.min(1)]],
      incidentDate: ['', [Validators.required]],
      claimDate: ['', [Validators.required]],
      claimedAmount: [1000, [Validators.required, Validators.min(0.01)]],
      approvedAmount: [null as number | null],
      claimStatus: ['SUBMITTED' as ClaimStatus, [Validators.required]],
      remarks: ['', [Validators.maxLength(500)]]
    },
    { validators: claimDateCrossValidator }
  );

  statusForm = this.fb.group({
    claimStatus: ['UNDER_REVIEW' as ClaimStatus, [Validators.required]],
    approvedAmount: [null as number | null],
    remarks: ['']
  });

  get selectedFormPolicy(): Policy | undefined {
    const pid = this.form.get('policyId')?.value;
    return this.policies.find((p) => p.policyId === pid);
  }

  get incidentOutsidePolicyWindow(): boolean {
    const pol = this.selectedFormPolicy;
    const inc = this.form.get('incidentDate')?.value;
    if (!pol || !inc) return false;
    return inc < pol.startDate || inc > pol.endDate;
  }

  ngOnInit(): void {
    this.loadClaims();
    this.policyService.getAll().subscribe((data) => (this.policies = data));
  }

  loadClaims(search = ''): void {
    this.currentSearch = search;
    this.loading = true;
    this.claimService.getAll(search).subscribe({
      next: (data) => {
        this.claims = data;
        this.loading = false;
      },
      error: (err: Error) => {
        this.errorMessage = err.message;
        this.loading = false;
      }
    });
  }

  openCreate(): void {
    this.editingId = null;
    this.selectedClaim = null;
    const today = new Date().toISOString().split('T')[0];
    this.form.reset({
      claimNumber: '',
      policyId: 0,
      incidentDate: today,
      claimDate: today,
      claimedAmount: 10000,
      approvedAmount: null,
      claimStatus: 'SUBMITTED',
      remarks: ''
    });
    this.panelMode = 'form';
  }

  openEdit(claim: Claim): void {
    this.editingId = claim.claimId ?? null;
    this.selectedClaim = null;
    this.form.patchValue({
      claimNumber: claim.claimNumber,
      policyId: claim.policyId,
      incidentDate: claim.incidentDate,
      claimDate: claim.claimDate,
      claimedAmount: claim.claimedAmount,
      approvedAmount: claim.approvedAmount ?? null,
      claimStatus: claim.claimStatus,
      remarks: claim.remarks ?? ''
    });
    this.panelMode = 'form';
  }

  openStatusUpdate(claim: Claim): void {
    this.selectedClaim = claim;
    this.statusForm.reset({
      claimStatus: claim.claimStatus,
      approvedAmount: claim.approvedAmount ?? claim.claimedAmount,
      remarks: claim.remarks ?? ''
    });
    this.panelMode = 'status';
  }

  viewDetails(claim: Claim): void {
    this.selectedClaim = claim;
    this.panelMode = 'detail';
  }

  invalid(field: string): boolean {
    const ctrl = this.form.get(field);
    return !!ctrl && ctrl.invalid && (ctrl.dirty || ctrl.touched);
  }

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.saving = true;
    this.errorMessage = '';
    this.successMessage = '';
    const raw = this.form.getRawValue();
    const payload: Claim = {
      claimNumber: raw.claimNumber ?? '',
      policyId: Number(raw.policyId),
      incidentDate: raw.incidentDate ?? '',
      claimDate: raw.claimDate ?? '',
      claimedAmount: Number(raw.claimedAmount),
      approvedAmount: raw.approvedAmount !== null && raw.approvedAmount !== undefined ? Number(raw.approvedAmount) : null,
      claimStatus: raw.claimStatus ?? 'SUBMITTED',
      remarks: raw.remarks ?? ''
    };

    const obs$ = this.editingId
      ? this.claimService.update(this.editingId, payload)
      : this.claimService.create(payload);

    obs$.subscribe({
      next: (saved) => {
        this.saving = false;
        this.selectedClaim = saved;
        this.panelMode = 'detail';
        this.successMessage = `Claim ${saved.claimNumber} saved successfully.`;
        this.loadClaims(this.currentSearch);
      },
      error: (err: Error) => {
        this.saving = false;
        this.errorMessage = err.message;
      }
    });
  }

  submitStatusUpdate(): void {
    if (!this.selectedClaim?.claimId || this.statusForm.invalid) return;
    this.saving = true;
    const raw = this.statusForm.getRawValue();
    this.claimService
      .updateStatus(
        this.selectedClaim.claimId,
        raw.claimStatus ?? 'UNDER_REVIEW',
        raw.approvedAmount,
        raw.remarks ?? ''
      )
      .subscribe({
        next: (updated) => {
          this.saving = false;
          this.selectedClaim = updated;
          this.panelMode = 'detail';
          this.successMessage = `Claim ${updated.claimNumber} updated to ${updated.claimStatus}.`;
          this.loadClaims(this.currentSearch);
        },
        error: (err: Error) => {
          this.saving = false;
          this.errorMessage = err.message;
        }
      });
  }

  confirmDelete(claim: Claim): void {
    this.deleteTarget = claim;
  }

  executeDelete(): void {
    if (!this.deleteTarget?.claimId) return;
    const target = this.deleteTarget;
    this.deleteTarget = null;
    this.claimService.delete(target.claimId!).subscribe({
      next: () => {
        this.successMessage = `Claim ${target.claimNumber} deleted.`;
        if (this.selectedClaim?.claimId === target.claimId) {
          this.panelMode = 'none';
          this.selectedClaim = null;
        }
        this.loadClaims(this.currentSearch);
      },
      error: (err: Error) => {
        this.errorMessage = err.message;
      }
    });
  }
}
