import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AbstractControl, FormBuilder, FormsModule, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
import { ClaimDocumentService } from '../services/claim-document.service';
import { ClaimService } from '../services/claim.service';
import { Claim, ClaimDocument, VerificationStatus } from '../models/insurance.models';
import { AlertBannerComponent } from '../shared/alert-banner.component';
import { StatusBadgeComponent } from '../shared/status-badge.component';
import { ConfirmDialogComponent } from '../shared/confirm-dialog.component';

function documentStatusValidator(group: AbstractControl): ValidationErrors | null {
  const status = group.get('verificationStatus')?.value as VerificationStatus;
  const receivedDate = group.get('receivedDate')?.value;
  if ((status === 'RECEIVED' || status === 'VERIFIED') && !receivedDate) {
    return { receivedDateRequired: true };
  }
  return null;
}

@Component({
  selector: 'app-claim-documents',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, AlertBannerComponent, StatusBadgeComponent, ConfirmDialogComponent],
  template: `
    <div class="mb-3">
      <h3 class="mb-0 fw-semibold">Claim Document Checklist &amp; Metadata</h3>
      <small class="text-muted">Track required claim document references, receipt dates, and verification states (files remain external)</small>
    </div>

    <app-alert-banner
      [loading]="loading"
      [errorMessage]="errorMessage"
      [successMessage]="successMessage"
      (dismissError)="errorMessage = ''"
      (dismissSuccess)="successMessage = ''">
    </app-alert-banner>

    <div class="row g-3">
      <div [class]="showForm ? 'col-lg-8' : 'col-12'">
        <div class="ops-card p-3">
          <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
            <div class="btn-group" role="group">
              <button
                type="button"
                class="btn btn-sm"
                [class.btn-primary]="!pendingOnly"
                [class.btn-outline-primary]="pendingOnly"
                (click)="setPendingFilter(false)">
                All Documents
              </button>
              <button
                type="button"
                class="btn btn-sm"
                [class.btn-warning]="pendingOnly"
                [class.btn-outline-warning]="!pendingOnly"
                (click)="setPendingFilter(true)">
                Pending &amp; Rejected Only
              </button>
            </div>

            <div class="d-flex flex-wrap gap-2 align-items-center">
              <select class="form-select form-select-sm" style="width: 220px;" [(ngModel)]="filterClaimId" (change)="loadDocuments()">
                <option [ngValue]="undefined">All Claims</option>
                @for (c of claims; track c.claimId) {
                  <option [ngValue]="c.claimId">{{ c.claimNumber }} ({{ c.customerName }})</option>
                }
              </select>

              <input
                type="text"
                class="form-control form-control-sm"
                style="width: 200px;"
                placeholder="Search reference or type..."
                [(ngModel)]="searchQuery"
                (keyup.enter)="loadDocuments()" />
              <button class="btn btn-sm btn-outline-secondary" (click)="loadDocuments()">Search</button>
              <button class="btn btn-sm btn-primary" (click)="openCreate()">+ Add Document</button>
            </div>
          </div>

          <div class="table-responsive">
            <table class="table table-hover align-middle mb-0">
              <thead>
                <tr>
                  <th>Claim #</th>
                  <th>Policy #</th>
                  <th>Document Type</th>
                  <th>Reference</th>
                  <th>Received Date</th>
                  <th>Verification</th>
                  <th class="text-end">Actions</th>
                </tr>
              </thead>
              <tbody>
                @for (d of documents; track d.documentId) {
                  <tr>
                    <td class="fw-medium">{{ d.claimNumber }}</td>
                    <td>{{ d.policyNumber }}</td>
                    <td>{{ d.documentType }}</td>
                    <td><code>{{ d.documentReference }}</code></td>
                    <td>{{ d.receivedDate || '—' }}</td>
                    <td><app-status-badge [status]="d.verificationStatus"></app-status-badge></td>
                    <td class="text-end text-nowrap">
                      @if (d.verificationStatus !== 'VERIFIED') {
                        <button class="btn btn-sm btn-outline-success me-1" (click)="quickVerify(d, 'VERIFIED')">Verify</button>
                      }
                      <button class="btn btn-sm btn-outline-primary me-1" (click)="openEdit(d)">Edit</button>
                      <button class="btn btn-sm btn-outline-danger" (click)="confirmDelete(d)">Delete</button>
                    </td>
                  </tr>
                } @empty {
                  <tr>
                    <td colspan="7" class="text-center text-muted py-4">No document metadata records found.</td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        </div>
      </div>

      @if (showForm) {
        <div class="col-lg-4">
          <div class="ops-card p-3">
            <div class="d-flex justify-content-between align-items-center mb-3">
              <h5 class="mb-0">{{ editingId ? 'Edit Document Metadata' : 'Add Document Metadata' }}</h5>
              <button type="button" class="btn-close" (click)="showForm = false"></button>
            </div>

            <form [formGroup]="form" (ngSubmit)="submit()">
              <div class="mb-2">
                <label class="form-label required">Claim</label>
                <select class="form-select" formControlName="claimId">
                  <option [ngValue]="0" disabled>-- Select Claim --</option>
                  @for (c of claims; track c.claimId) {
                    <option [ngValue]="c.claimId">{{ c.claimNumber }} - {{ c.customerName }}</option>
                  }
                </select>
                @if (invalid('claimId')) {
                  <div class="invalid-feedback">Select an existing claim.</div>
                }
              </div>

              <div class="mb-2">
                <label class="form-label required">Document Type</label>
                <select class="form-select" formControlName="documentType">
                  @for (t of commonDocTypes; track t) {
                    <option [value]="t">{{ t }}</option>
                  }
                </select>
              </div>

              <div class="mb-2">
                <label class="form-label required">Document Reference</label>
                <input type="text" class="form-control" formControlName="documentReference" placeholder="DOC-REF-2026-9010" />
                @if (invalid('documentReference')) {
                  <div class="invalid-feedback">3-100 valid reference characters required.</div>
                }
              </div>

              <div class="mb-2">
                <label class="form-label required">Verification Status</label>
                <select class="form-select" formControlName="verificationStatus">
                  @for (s of verificationStatuses; track s) {
                    <option [value]="s">{{ s }}</option>
                  }
                </select>
              </div>

              <div class="mb-2">
                <label class="form-label">Received Date</label>
                <input type="date" class="form-control" formControlName="receivedDate" [max]="today" />
                @if (form.errors?.['receivedDateRequired'] && (form.dirty || form.touched)) {
                  <div class="invalid-feedback">Received date is required when status is RECEIVED or VERIFIED.</div>
                }
              </div>

              <div class="mb-3">
                <label class="form-label">Remarks</label>
                <textarea class="form-control" rows="2" formControlName="remarks" placeholder="Physical file or verification notes"></textarea>
              </div>

              <div class="d-flex gap-2">
                <button type="submit" class="btn btn-primary flex-grow-1" [disabled]="saving">
                  {{ saving ? 'Saving...' : (editingId ? 'Update Metadata' : 'Save Metadata') }}
                </button>
                <button type="button" class="btn btn-outline-secondary" (click)="showForm = false">Cancel</button>
              </div>
            </form>
          </div>
        </div>
      }
    </div>

    <app-confirm-dialog
      [visible]="!!deleteTarget"
      title="Delete Document Metadata"
      [message]="'Delete document metadata record ' + (deleteTarget?.documentReference ?? '') + '?'"
      confirmLabel="Delete"
      (confirmed)="executeDelete()"
      (cancelled)="deleteTarget = null">
    </app-confirm-dialog>
  `
})
export class ClaimDocumentsComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly documentService = inject(ClaimDocumentService);
  private readonly claimService = inject(ClaimService);

  documents: ClaimDocument[] = [];
  claims: Claim[] = [];
  deleteTarget: ClaimDocument | null = null;

  verificationStatuses: VerificationStatus[] = ['PENDING', 'RECEIVED', 'VERIFIED', 'REJECTED'];
  commonDocTypes = ['CLAIM_FORM', 'ID_PROOF', 'POLICY_COPY', 'INCIDENT_REPORT', 'HOSPITAL_BILL', 'DISCHARGE_SUMMARY', 'REPAIR_ESTIMATE', 'PROPERTY_DAMAGE_PHOTOS'];

  pendingOnly = false;
  filterClaimId: number | undefined = undefined;
  searchQuery = '';
  showForm = false;
  editingId: number | null = null;
  loading = false;
  saving = false;
  errorMessage = '';
  successMessage = '';
  today = new Date().toISOString().split('T')[0];

  form = this.fb.group(
    {
      claimId: [0, [Validators.required, Validators.min(1)]],
      documentType: ['CLAIM_FORM', [Validators.required, Validators.minLength(2), Validators.maxLength(80)]],
      documentReference: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(100), Validators.pattern(/^[A-Za-z0-9_./-]+$/)]],
      receivedDate: [null as string | null],
      verificationStatus: ['PENDING' as VerificationStatus, [Validators.required]],
      remarks: ['', [Validators.maxLength(500)]]
    },
    { validators: documentStatusValidator }
  );

  ngOnInit(): void {
    this.loadDocuments();
    this.claimService.getAll().subscribe((data) => (this.claims = data));
  }

  setPendingFilter(pending: boolean): void {
    this.pendingOnly = pending;
    this.loadDocuments();
  }

  loadDocuments(): void {
    this.loading = true;
    this.documentService
      .getAll({
        claimId: this.filterClaimId,
        pendingOnly: this.pendingOnly,
        search: this.searchQuery
      })
      .subscribe({
        next: (data) => {
          this.documents = data;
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
    this.form.reset({
      claimId: this.filterClaimId ?? 0,
      documentType: 'CLAIM_FORM',
      documentReference: '',
      receivedDate: null,
      verificationStatus: 'PENDING',
      remarks: ''
    });
    this.showForm = true;
  }

  openEdit(doc: ClaimDocument): void {
    this.editingId = doc.documentId ?? null;
    this.form.patchValue({
      claimId: doc.claimId,
      documentType: doc.documentType,
      documentReference: doc.documentReference,
      receivedDate: doc.receivedDate ?? null,
      verificationStatus: doc.verificationStatus,
      remarks: doc.remarks ?? ''
    });
    this.showForm = true;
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
    const payload: ClaimDocument = {
      claimId: Number(raw.claimId),
      documentType: raw.documentType ?? 'CLAIM_FORM',
      documentReference: raw.documentReference ?? '',
      receivedDate: raw.receivedDate || null,
      verificationStatus: raw.verificationStatus ?? 'PENDING',
      remarks: raw.remarks ?? ''
    };

    const obs$ = this.editingId
      ? this.documentService.update(this.editingId, payload)
      : this.documentService.create(payload);

    obs$.subscribe({
      next: (saved) => {
        this.saving = false;
        this.showForm = false;
        this.successMessage = `Document metadata ${saved.documentReference} saved successfully.`;
        this.loadDocuments();
      },
      error: (err: Error) => {
        this.saving = false;
        this.errorMessage = err.message;
      }
    });
  }

  quickVerify(doc: ClaimDocument, status: VerificationStatus): void {
    if (!doc.documentId) return;
    this.documentService.updateVerification(doc.documentId, status, doc.receivedDate || this.today, 'Verified via checklist').subscribe({
      next: (updated) => {
        this.successMessage = `Document ${updated.documentReference} marked ${updated.verificationStatus}.`;
        this.loadDocuments();
      },
      error: (err: Error) => {
        this.errorMessage = err.message;
      }
    });
  }

  confirmDelete(doc: ClaimDocument): void {
    this.deleteTarget = doc;
  }

  executeDelete(): void {
    if (!this.deleteTarget?.documentId) return;
    const target = this.deleteTarget;
    this.deleteTarget = null;
    this.documentService.delete(target.documentId!).subscribe({
      next: () => {
        this.successMessage = `Document metadata ${target.documentReference} deleted.`;
        this.loadDocuments();
      },
      error: (err: Error) => {
        this.errorMessage = err.message;
      }
    });
  }
}
