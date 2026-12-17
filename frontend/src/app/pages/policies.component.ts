import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AbstractControl, FormBuilder, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
import { PolicyService } from '../services/policy.service';
import { CustomerService } from '../services/customer.service';
import { ProductService } from '../services/product.service';
import { Customer, InsuranceProduct, Policy, PolicyStatus } from '../models/insurance.models';
import { AlertBannerComponent } from '../shared/alert-banner.component';
import { SearchToolbarComponent } from '../shared/search-toolbar.component';
import { StatusBadgeComponent } from '../shared/status-badge.component';
import { ConfirmDialogComponent } from '../shared/confirm-dialog.component';

function policyCrossValidator(group: AbstractControl): ValidationErrors | null {
  const start = group.get('startDate')?.value;
  const end = group.get('endDate')?.value;
  const premium = Number(group.get('premiumAmount')?.value ?? 0);
  const sumInsured = Number(group.get('sumInsured')?.value ?? 0);

  const errors: ValidationErrors = {};
  if (start && end && end <= start) {
    errors['endBeforeStart'] = true;
  }
  if (premium > 0 && sumInsured > 0 && sumInsured < premium) {
    errors['sumBelowPremium'] = true;
  }
  return Object.keys(errors).length ? errors : null;
}

@Component({
  selector: 'app-policies',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, AlertBannerComponent, SearchToolbarComponent, StatusBadgeComponent, ConfirmDialogComponent],
  template: `
    <div class="mb-3">
      <h3 class="mb-0 fw-semibold">Policy Administration</h3>
      <small class="text-muted">Issue policies, track validity windows, renew expiring coverage, or cancel policies</small>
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
            placeholder="Search by policy #, customer, or product..."
            addLabel="Issue Policy"
            (searchSubmit)="loadPolicies($event)"
            (refresh)="loadPolicies(currentSearch)"
            (addNew)="openCreate()">
          </app-search-toolbar>

          <div class="table-responsive">
            <table class="table table-hover align-middle mb-0">
              <thead>
                <tr>
                  <th>Policy #</th>
                  <th>Customer</th>
                  <th>Product</th>
                  <th>Validity Period</th>
                  <th class="text-end">Sum Insured</th>
                  <th>Status</th>
                  <th>Claims</th>
                  <th class="text-end">Actions</th>
                </tr>
              </thead>
              <tbody>
                @for (p of policies; track p.policyId) {
                  <tr>
                    <td><code>{{ p.policyNumber }}</code></td>
                    <td class="fw-medium">{{ p.customerName }}</td>
                    <td>{{ p.productName }}</td>
                    <td class="small text-nowrap">{{ p.startDate }} to {{ p.endDate }}</td>
                    <td class="text-end">{{ p.sumInsured | number:'1.2-2' }}</td>
                    <td><app-status-badge [status]="p.policyStatus"></app-status-badge></td>
                    <td><span class="badge text-bg-light border">{{ p.claimCount ?? 0 }}</span></td>
                    <td class="text-end text-nowrap">
                      <button class="btn btn-sm btn-outline-secondary me-1" (click)="viewDetails(p)">Details</button>
                      <button class="btn btn-sm btn-outline-primary me-1" (click)="openEdit(p)">Edit</button>
                      @if (p.policyStatus !== 'CANCELLED') {
                        <button class="btn btn-sm btn-outline-success me-1" (click)="openRenew(p)">Renew</button>
                      }
                      <button class="btn btn-sm btn-outline-danger" (click)="confirmDelete(p)">Delete</button>
                    </td>
                  </tr>
                } @empty {
                  <tr>
                    <td colspan="8" class="text-center text-muted py-4">No policies found.</td>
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
              <h5 class="mb-0">{{ editingId ? 'Edit Policy' : 'Issue New Policy' }}</h5>
              <button type="button" class="btn-close" (click)="panelMode = 'none'"></button>
            </div>

            <form [formGroup]="form" (ngSubmit)="submit()">
              <div class="mb-2">
                <label class="form-label required">Policy Number</label>
                <input type="text" class="form-control" formControlName="policyNumber" placeholder="POL-2026-0010" />
                @if (invalid('policyNumber')) {
                  <div class="invalid-feedback">4-40 alphanumeric characters, hyphens, or underscores required.</div>
                }
              </div>

              <div class="mb-2">
                <label class="form-label required">Customer</label>
                <select class="form-select" formControlName="customerId">
                  <option [ngValue]="0" disabled>-- Select Customer --</option>
                  @for (c of customers; track c.customerId) {
                    <option [ngValue]="c.customerId">{{ c.customerCode }} - {{ c.fullName }}</option>
                  }
                </select>
                @if (invalid('customerId')) {
                  <div class="invalid-feedback">Select a customer.</div>
                }
              </div>

              <div class="mb-2">
                <label class="form-label required">Insurance Product</label>
                <select class="form-select" formControlName="productId" (change)="onProductSelect()">
                  <option [ngValue]="0" disabled>-- Select Product --</option>
                  @for (pr of products; track pr.productId) {
                    <option [ngValue]="pr.productId">
                      {{ pr.productCode }} - {{ pr.productName }} {{ pr.active ? '' : '(INACTIVE)' }}
                    </option>
                  }
                </select>
                @if (invalid('productId')) {
                  <div class="invalid-feedback">Select an insurance product.</div>
                }
              </div>

              <div class="row g-2 mb-2">
                <div class="col-6">
                  <label class="form-label required">Start Date</label>
                  <input type="date" class="form-control" formControlName="startDate" />
                </div>
                <div class="col-6">
                  <label class="form-label required">End Date</label>
                  <input type="date" class="form-control" formControlName="endDate" />
                </div>
                @if (form.errors?.['endBeforeStart'] && (form.dirty || form.touched)) {
                  <div class="invalid-feedback">End date must be after start date.</div>
                }
              </div>

              <div class="row g-2 mb-2">
                <div class="col-6">
                  <label class="form-label required">Premium Amount</label>
                  <input type="number" step="0.01" class="form-control" formControlName="premiumAmount" />
                </div>
                <div class="col-6">
                  <label class="form-label required">Sum Insured</label>
                  <input type="number" step="0.01" class="form-control" formControlName="sumInsured" />
                </div>
                @if (form.errors?.['sumBelowPremium'] && (form.dirty || form.touched)) {
                  <div class="invalid-feedback">Sum insured must be at least equal to premium amount.</div>
                }
              </div>

              <div class="mb-3">
                <label class="form-label required">Policy Status</label>
                <select class="form-select" formControlName="policyStatus">
                  @for (s of policyStatuses; track s) {
                    <option [value]="s">{{ s }}</option>
                  }
                </select>
              </div>

              <div class="d-flex gap-2">
                <button type="submit" class="btn btn-primary flex-grow-1" [disabled]="saving">
                  {{ saving ? 'Saving...' : (editingId ? 'Update Policy' : 'Issue Policy') }}
                </button>
                <button type="button" class="btn btn-outline-secondary" (click)="panelMode = 'none'">Cancel</button>
              </div>
            </form>
          </div>
        </div>
      } @else if (panelMode === 'renew' && selectedPolicy) {
        <div class="col-lg-4">
          <div class="ops-card p-3">
            <div class="d-flex justify-content-between align-items-center mb-3">
              <h5 class="mb-0">Renew Policy</h5>
              <button type="button" class="btn-close" (click)="panelMode = 'none'"></button>
            </div>
            <p class="small text-muted">
              Renewing <strong>{{ selectedPolicy.policyNumber }}</strong> (current end date: {{ selectedPolicy.endDate }}).
            </p>
            <form [formGroup]="renewForm" (ngSubmit)="submitRenew()">
              <div class="mb-2">
                <label class="form-label required">New End Date</label>
                <input type="date" class="form-control" formControlName="newEndDate" />
              </div>
              <div class="mb-3">
                <label class="form-label required">Renewal Premium Amount</label>
                <input type="number" step="0.01" class="form-control" formControlName="newPremiumAmount" />
              </div>
              <div class="d-flex gap-2">
                <button type="submit" class="btn btn-success flex-grow-1" [disabled]="saving">Confirm Renewal</button>
                <button type="button" class="btn btn-outline-secondary" (click)="panelMode = 'none'">Cancel</button>
              </div>
            </form>
          </div>
        </div>
      } @else if (panelMode === 'detail' && selectedPolicy) {
        <div class="col-lg-4">
          <div class="ops-card p-3">
            <div class="d-flex justify-content-between align-items-center mb-3">
              <h5 class="mb-0">Policy Details</h5>
              <button type="button" class="btn-close" (click)="panelMode = 'none'"></button>
            </div>
            <dl class="detail-dl">
              <dt>Policy Number</dt>
              <dd><code>{{ selectedPolicy.policyNumber }}</code></dd>
              <dt>Customer</dt>
              <dd>{{ selectedPolicy.customerName }} ({{ selectedPolicy.customerCode }})</dd>
              <dt>Product</dt>
              <dd>{{ selectedPolicy.productName }} [{{ selectedPolicy.insuranceType }}]</dd>
              <dt>Validity</dt>
              <dd>{{ selectedPolicy.startDate }} to {{ selectedPolicy.endDate }}</dd>
              <dt>Premium / Sum Insured</dt>
              <dd>{{ selectedPolicy.premiumAmount | number:'1.2-2' }} / {{ selectedPolicy.sumInsured | number:'1.2-2' }}</dd>
              <dt>Status</dt>
              <dd><app-status-badge [status]="selectedPolicy.policyStatus"></app-status-badge></dd>
              <dt>Linked Claims</dt>
              <dd class="mb-0">{{ selectedPolicy.claimCount ?? 0 }}</dd>
            </dl>
            @if (selectedPolicy.policyStatus !== 'CANCELLED') {
              <button class="btn btn-outline-warning btn-sm w-100 mt-2" (click)="cancelPolicy(selectedPolicy)">
                Cancel Policy (Retain History)
              </button>
            }
          </div>
        </div>
      }
    </div>

    <app-confirm-dialog
      [visible]="!!deleteTarget"
      title="Delete Policy"
      [message]="'Attempt to delete policy ' + (deleteTarget?.policyNumber ?? '') + '? Note: Policies with registered claims are protected and must be cancelled instead.'"
      confirmLabel="Delete"
      (confirmed)="executeDelete()"
      (cancelled)="deleteTarget = null">
    </app-confirm-dialog>
  `
})
export class PoliciesComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly policyService = inject(PolicyService);
  private readonly customerService = inject(CustomerService);
  private readonly productService = inject(ProductService);

  policies: Policy[] = [];
  customers: Customer[] = [];
  products: InsuranceProduct[] = [];
  selectedPolicy: Policy | null = null;
  deleteTarget: Policy | null = null;
  policyStatuses: PolicyStatus[] = ['ACTIVE', 'PENDING_RENEWAL', 'EXPIRED', 'CANCELLED'];

  panelMode: 'none' | 'form' | 'detail' | 'renew' = 'none';
  editingId: number | null = null;
  loading = false;
  saving = false;
  currentSearch = '';
  errorMessage = '';
  successMessage = '';

  form = this.fb.nonNullable.group(
    {
      policyNumber: ['', [Validators.required, Validators.minLength(4), Validators.maxLength(40), Validators.pattern(/^[A-Za-z0-9_-]+$/)]],
      customerId: [0, [Validators.required, Validators.min(1)]],
      productId: [0, [Validators.required, Validators.min(1)]],
      startDate: ['', [Validators.required]],
      endDate: ['', [Validators.required]],
      premiumAmount: [1000, [Validators.required, Validators.min(0.01)]],
      sumInsured: [100000, [Validators.required, Validators.min(1)]],
      policyStatus: ['ACTIVE' as PolicyStatus, [Validators.required]]
    },
    { validators: policyCrossValidator }
  );

  renewForm = this.fb.nonNullable.group({
    newEndDate: ['', [Validators.required]],
    newPremiumAmount: [1000, [Validators.required, Validators.min(0.01)]]
  });

  ngOnInit(): void {
    this.loadPolicies();
    this.customerService.getAll().subscribe((data) => (this.customers = data));
    this.productService.getAll().subscribe((data) => (this.products = data));
  }

  loadPolicies(search = ''): void {
    this.currentSearch = search;
    this.loading = true;
    this.policyService.getAll(search).subscribe({
      next: (data) => {
        this.policies = data;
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
    this.selectedPolicy = null;
    const today = new Date().toISOString().split('T')[0];
    const nextYear = new Date();
    nextYear.setFullYear(nextYear.getFullYear() + 1);
    this.form.reset({
      policyNumber: '',
      customerId: 0,
      productId: 0,
      startDate: today,
      endDate: nextYear.toISOString().split('T')[0],
      premiumAmount: 5000,
      sumInsured: 500000,
      policyStatus: 'ACTIVE'
    });
    this.panelMode = 'form';
  }

  openEdit(policy: Policy): void {
    this.editingId = policy.policyId ?? null;
    this.selectedPolicy = null;
    this.form.patchValue({
      policyNumber: policy.policyNumber,
      customerId: policy.customerId,
      productId: policy.productId,
      startDate: policy.startDate,
      endDate: policy.endDate,
      premiumAmount: policy.premiumAmount,
      sumInsured: policy.sumInsured,
      policyStatus: policy.policyStatus
    });
    this.panelMode = 'form';
  }

  openRenew(policy: Policy): void {
    this.selectedPolicy = policy;
    const currentEnd = new Date(policy.endDate);
    currentEnd.setFullYear(currentEnd.getFullYear() + 1);
    this.renewForm.reset({
      newEndDate: currentEnd.toISOString().split('T')[0],
      newPremiumAmount: policy.premiumAmount
    });
    this.panelMode = 'renew';
  }

  viewDetails(policy: Policy): void {
    this.selectedPolicy = policy;
    this.panelMode = 'detail';
  }

  onProductSelect(): void {
    const productId = this.form.get('productId')?.value;
    const prod = this.products.find((p) => p.productId === productId);
    if (prod && !this.editingId) {
      this.form.patchValue({ premiumAmount: prod.basePremium });
    }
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
    const payload: Policy = this.form.getRawValue();

    const obs$ = this.editingId
      ? this.policyService.update(this.editingId, payload)
      : this.policyService.create(payload);

    obs$.subscribe({
      next: (saved) => {
        this.saving = false;
        this.selectedPolicy = saved;
        this.panelMode = 'detail';
        this.successMessage = `Policy ${saved.policyNumber} saved successfully.`;
        this.loadPolicies(this.currentSearch);
      },
      error: (err: Error) => {
        this.saving = false;
        this.errorMessage = err.message;
      }
    });
  }

  submitRenew(): void {
    if (!this.selectedPolicy?.policyId || this.renewForm.invalid) return;
    this.saving = true;
    const { newEndDate, newPremiumAmount } = this.renewForm.getRawValue();
    this.policyService.renew(this.selectedPolicy.policyId, newEndDate, newPremiumAmount).subscribe({
      next: (updated) => {
        this.saving = false;
        this.selectedPolicy = updated;
        this.panelMode = 'detail';
        this.successMessage = `Policy ${updated.policyNumber} renewed through ${updated.endDate}.`;
        this.loadPolicies(this.currentSearch);
      },
      error: (err: Error) => {
        this.saving = false;
        this.errorMessage = err.message;
      }
    });
  }

  cancelPolicy(policy: Policy): void {
    if (!policy.policyId) return;
    this.policyService.updateStatus(policy.policyId, 'CANCELLED').subscribe({
      next: (updated) => {
        this.selectedPolicy = updated;
        this.successMessage = `Policy ${updated.policyNumber} status updated to CANCELLED.`;
        this.loadPolicies(this.currentSearch);
      },
      error: (err: Error) => {
        this.errorMessage = err.message;
      }
    });
  }

  confirmDelete(policy: Policy): void {
    this.deleteTarget = policy;
  }

  executeDelete(): void {
    if (!this.deleteTarget?.policyId) return;
    const target = this.deleteTarget;
    this.deleteTarget = null;
    this.policyService.delete(target.policyId!).subscribe({
      next: () => {
        this.successMessage = `Policy ${target.policyNumber} deleted.`;
        if (this.selectedPolicy?.policyId === target.policyId) {
          this.panelMode = 'none';
          this.selectedPolicy = null;
        }
        this.loadPolicies(this.currentSearch);
      },
      error: (err: Error) => {
        this.errorMessage = err.message;
      }
    });
  }
}
