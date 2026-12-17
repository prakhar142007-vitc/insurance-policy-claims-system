import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { CustomerService } from '../services/customer.service';
import { Customer } from '../models/insurance.models';
import { AlertBannerComponent } from '../shared/alert-banner.component';
import { SearchToolbarComponent } from '../shared/search-toolbar.component';
import { ConfirmDialogComponent } from '../shared/confirm-dialog.component';

@Component({
  selector: 'app-customers',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, AlertBannerComponent, SearchToolbarComponent, ConfirmDialogComponent],
  template: `
    <div class="mb-3">
      <h3 class="mb-0 fw-semibold">Customer Master</h3>
      <small class="text-muted">Maintain policyholder profiles, contact details, and unique customer identifiers</small>
    </div>

    <app-alert-banner
      [loading]="loading"
      [errorMessage]="errorMessage"
      [successMessage]="successMessage"
      (dismissError)="errorMessage = ''"
      (dismissSuccess)="successMessage = ''">
    </app-alert-banner>

    <div class="row g-3">
      <div [class]="showForm || selectedCustomer ? 'col-lg-8' : 'col-12'">
        <div class="ops-card p-3">
          <app-search-toolbar
            placeholder="Search by code, name, email, or phone..."
            addLabel="Add Customer"
            (searchSubmit)="loadCustomers($event)"
            (refresh)="loadCustomers(currentSearch)"
            (addNew)="openCreate()">
          </app-search-toolbar>

          <div class="table-responsive">
            <table class="table table-hover align-middle mb-0">
              <thead>
                <tr>
                  <th>Code</th>
                  <th>Full Name</th>
                  <th>DOB</th>
                  <th>Phone</th>
                  <th>Email</th>
                  <th class="text-end">Actions</th>
                </tr>
              </thead>
              <tbody>
                @for (c of customers; track c.customerId) {
                  <tr>
                    <td><code>{{ c.customerCode }}</code></td>
                    <td class="fw-medium">{{ c.fullName }}</td>
                    <td>{{ c.dateOfBirth }}</td>
                    <td>{{ c.phone }}</td>
                    <td>{{ c.email }}</td>
                    <td class="text-end text-nowrap">
                      <button class="btn btn-sm btn-outline-secondary me-1" (click)="viewDetails(c)">Details</button>
                      <button class="btn btn-sm btn-outline-primary me-1" (click)="openEdit(c)">Edit</button>
                      <button class="btn btn-sm btn-outline-danger" (click)="confirmDelete(c)">Delete</button>
                    </td>
                  </tr>
                } @empty {
                  <tr>
                    <td colspan="6" class="text-center text-muted py-4">No customer records found.</td>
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
              <h5 class="mb-0">{{ editingId ? 'Edit Customer' : 'Register Customer' }}</h5>
              <button type="button" class="btn-close" (click)="closePanels()"></button>
            </div>

            <form [formGroup]="form" (ngSubmit)="submit()">
              <div class="mb-2">
                <label class="form-label required">Customer Code</label>
                <input type="text" class="form-control" formControlName="customerCode" placeholder="e.g. CUST-1006" />
                @if (invalid('customerCode')) {
                  <div class="invalid-feedback">3-30 alphanumeric characters, hyphens, or underscores required.</div>
                }
              </div>

              <div class="mb-2">
                <label class="form-label required">Full Name</label>
                <input type="text" class="form-control" formControlName="fullName" placeholder="Full legal name" />
                @if (invalid('fullName')) {
                  <div class="invalid-feedback">Full name must be 2 to 120 characters.</div>
                }
              </div>

              <div class="mb-2">
                <label class="form-label required">Date of Birth</label>
                <input type="date" class="form-control" formControlName="dateOfBirth" [max]="today" />
                @if (invalid('dateOfBirth')) {
                  <div class="invalid-feedback">Valid past date of birth is required.</div>
                }
              </div>

              <div class="mb-2">
                <label class="form-label required">Phone</label>
                <input type="text" class="form-control" formControlName="phone" placeholder="+91-9876543210" />
                @if (invalid('phone')) {
                  <div class="invalid-feedback">Enter a valid 7-20 character phone number.</div>
                }
              </div>

              <div class="mb-2">
                <label class="form-label required">Email</label>
                <input type="email" class="form-control" formControlName="email" placeholder="name@example.com" />
                @if (invalid('email')) {
                  <div class="invalid-feedback">Enter a valid email address.</div>
                }
              </div>

              <div class="mb-3">
                <label class="form-label required">Address</label>
                <textarea class="form-control" rows="2" formControlName="address" placeholder="Residential address"></textarea>
                @if (invalid('address')) {
                  <div class="invalid-feedback">Address must be 5 to 255 characters.</div>
                }
              </div>

              <div class="d-flex gap-2">
                <button type="submit" class="btn btn-primary flex-grow-1" [disabled]="saving">
                  {{ saving ? 'Saving...' : (editingId ? 'Update Customer' : 'Save Customer') }}
                </button>
                <button type="button" class="btn btn-outline-secondary" (click)="closePanels()">Cancel</button>
              </div>
            </form>
          </div>
        </div>
      } @else if (selectedCustomer) {
        <div class="col-lg-4">
          <div class="ops-card p-3">
            <div class="d-flex justify-content-between align-items-center mb-3">
              <h5 class="mb-0">Customer Details</h5>
              <button type="button" class="btn-close" (click)="closePanels()"></button>
            </div>
            <dl class="detail-dl mb-0">
              <dt>Customer ID</dt>
              <dd>#{{ selectedCustomer.customerId }}</dd>
              <dt>Customer Code</dt>
              <dd><code>{{ selectedCustomer.customerCode }}</code></dd>
              <dt>Full Name</dt>
              <dd>{{ selectedCustomer.fullName }}</dd>
              <dt>Date of Birth</dt>
              <dd>{{ selectedCustomer.dateOfBirth }}</dd>
              <dt>Phone</dt>
              <dd>{{ selectedCustomer.phone }}</dd>
              <dt>Email</dt>
              <dd>{{ selectedCustomer.email }}</dd>
              <dt>Address</dt>
              <dd class="mb-0">{{ selectedCustomer.address }}</dd>
            </dl>
          </div>
        </div>
      }
    </div>

    <app-confirm-dialog
      [visible]="!!deleteTarget"
      title="Delete Customer"
      [message]="'Delete customer ' + (deleteTarget?.fullName ?? '') + ' (' + (deleteTarget?.customerCode ?? '') + ')? Customers with existing policies cannot be deleted.'"
      confirmLabel="Delete"
      (confirmed)="executeDelete()"
      (cancelled)="deleteTarget = null">
    </app-confirm-dialog>
  `
})
export class CustomersComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly customerService = inject(CustomerService);

  customers: Customer[] = [];
  selectedCustomer: Customer | null = null;
  deleteTarget: Customer | null = null;

  showForm = false;
  editingId: number | null = null;
  loading = false;
  saving = false;
  currentSearch = '';
  errorMessage = '';
  successMessage = '';
  today = new Date().toISOString().split('T')[0];

  form = this.fb.nonNullable.group({
    customerCode: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(30), Validators.pattern(/^[A-Za-z0-9_-]+$/)]],
    fullName: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(120)]],
    dateOfBirth: ['', [Validators.required]],
    phone: ['', [Validators.required, Validators.pattern(/^[0-9+()\-\s]{7,20}$/)]],
    email: ['', [Validators.required, Validators.email, Validators.maxLength(120)]],
    address: ['', [Validators.required, Validators.minLength(5), Validators.maxLength(255)]]
  });

  ngOnInit(): void {
    this.loadCustomers();
  }

  loadCustomers(search = ''): void {
    this.currentSearch = search;
    this.loading = true;
    this.customerService.getAll(search).subscribe({
      next: (data) => {
        this.customers = data;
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
    this.selectedCustomer = null;
    this.form.reset({
      customerCode: '',
      fullName: '',
      dateOfBirth: '',
      phone: '',
      email: '',
      address: ''
    });
    this.showForm = true;
  }

  openEdit(customer: Customer): void {
    this.editingId = customer.customerId ?? null;
    this.selectedCustomer = null;
    this.form.patchValue(customer);
    this.showForm = true;
  }

  viewDetails(customer: Customer): void {
    this.showForm = false;
    this.selectedCustomer = customer;
  }

  closePanels(): void {
    this.showForm = false;
    this.selectedCustomer = null;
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
    const payload: Customer = this.form.getRawValue();

    const obs$ = this.editingId
      ? this.customerService.update(this.editingId, payload)
      : this.customerService.create(payload);

    obs$.subscribe({
      next: (saved) => {
        this.saving = false;
        this.showForm = false;
        this.selectedCustomer = saved;
        this.successMessage = this.editingId
          ? `Customer ${saved.customerCode} updated successfully.`
          : `Customer ${saved.customerCode} created successfully.`;
        this.loadCustomers(this.currentSearch);
      },
      error: (err: Error) => {
        this.saving = false;
        this.errorMessage = err.message;
      }
    });
  }

  confirmDelete(customer: Customer): void {
    this.deleteTarget = customer;
  }

  executeDelete(): void {
    if (!this.deleteTarget?.customerId) return;
    const target = this.deleteTarget;
    this.deleteTarget = null;
    this.customerService.delete(target.customerId!).subscribe({
      next: () => {
        this.successMessage = `Customer ${target.customerCode} deleted.`;
        if (this.selectedCustomer?.customerId === target.customerId) {
          this.selectedCustomer = null;
        }
        this.loadCustomers(this.currentSearch);
      },
      error: (err: Error) => {
        this.errorMessage = err.message;
      }
    });
  }
}
