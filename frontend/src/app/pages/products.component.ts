import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ProductService } from '../services/product.service';
import { InsuranceProduct, InsuranceType } from '../models/insurance.models';
import { AlertBannerComponent } from '../shared/alert-banner.component';
import { SearchToolbarComponent } from '../shared/search-toolbar.component';
import { StatusBadgeComponent } from '../shared/status-badge.component';
import { ConfirmDialogComponent } from '../shared/confirm-dialog.component';

@Component({
  selector: 'app-products',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, AlertBannerComponent, SearchToolbarComponent, StatusBadgeComponent, ConfirmDialogComponent],
  template: `
    <div class="mb-3">
      <h3 class="mb-0 fw-semibold">Insurance Product Master</h3>
      <small class="text-muted">Manage insurance plans, base premiums, and active availability for new policy issuance</small>
    </div>

    <app-alert-banner
      [loading]="loading"
      [errorMessage]="errorMessage"
      [successMessage]="successMessage"
      (dismissError)="errorMessage = ''"
      (dismissSuccess)="successMessage = ''">
    </app-alert-banner>

    <div class="row g-3">
      <div [class]="showForm || selectedProduct ? 'col-lg-8' : 'col-12'">
        <div class="ops-card p-3">
          <app-search-toolbar
            placeholder="Search by product code, name, or type..."
            addLabel="Add Product"
            (searchSubmit)="loadProducts($event)"
            (refresh)="loadProducts(currentSearch)"
            (addNew)="openCreate()">
          </app-search-toolbar>

          <div class="table-responsive">
            <table class="table table-hover align-middle mb-0">
              <thead>
                <tr>
                  <th>Code</th>
                  <th>Product Name</th>
                  <th>Type</th>
                  <th class="text-end">Base Premium</th>
                  <th>Status</th>
                  <th class="text-end">Actions</th>
                </tr>
              </thead>
              <tbody>
                @for (p of products; track p.productId) {
                  <tr>
                    <td><code>{{ p.productCode }}</code></td>
                    <td class="fw-medium">{{ p.productName }}</td>
                    <td>{{ p.insuranceType }}</td>
                    <td class="text-end">{{ p.basePremium | number:'1.2-2' }}</td>
                    <td><app-status-badge [status]="p.active"></app-status-badge></td>
                    <td class="text-end text-nowrap">
                      <button class="btn btn-sm btn-outline-secondary me-1" (click)="viewDetails(p)">Details</button>
                      <button class="btn btn-sm btn-outline-primary me-1" (click)="openEdit(p)">Edit</button>
                      <button
                        class="btn btn-sm me-1"
                        [class.btn-outline-warning]="p.active"
                        [class.btn-outline-success]="!p.active"
                        (click)="toggleActive(p)">
                        {{ p.active ? 'Deactivate' : 'Activate' }}
                      </button>
                      <button class="btn btn-sm btn-outline-danger" (click)="confirmDelete(p)">Delete</button>
                    </td>
                  </tr>
                } @empty {
                  <tr>
                    <td colspan="6" class="text-center text-muted py-4">No insurance products found.</td>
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
              <h5 class="mb-0">{{ editingId ? 'Edit Product' : 'New Insurance Product' }}</h5>
              <button type="button" class="btn-close" (click)="closePanels()"></button>
            </div>

            <form [formGroup]="form" (ngSubmit)="submit()">
              <div class="mb-2">
                <label class="form-label required">Product Code</label>
                <input type="text" class="form-control" formControlName="productCode" placeholder="e.g. PROD-HLT-03" />
                @if (invalid('productCode')) {
                  <div class="invalid-feedback">3-30 alphanumeric characters, hyphens, or underscores required.</div>
                }
              </div>

              <div class="mb-2">
                <label class="form-label required">Product Name</label>
                <input type="text" class="form-control" formControlName="productName" placeholder="Plan name" />
                @if (invalid('productName')) {
                  <div class="invalid-feedback">Product name must be 3 to 120 characters.</div>
                }
              </div>

              <div class="mb-2">
                <label class="form-label required">Insurance Type</label>
                <select class="form-select" formControlName="insuranceType">
                  @for (t of insuranceTypes; track t) {
                    <option [value]="t">{{ t }}</option>
                  }
                </select>
              </div>

              <div class="mb-2">
                <label class="form-label required">Base Premium</label>
                <input type="number" step="0.01" class="form-control" formControlName="basePremium" />
                @if (invalid('basePremium')) {
                  <div class="invalid-feedback">Base premium must be greater than 0.</div>
                }
              </div>

              <div class="mb-2">
                <label class="form-label">Description</label>
                <textarea class="form-control" rows="2" formControlName="description" placeholder="Coverage summary"></textarea>
                @if (invalid('description')) {
                  <div class="invalid-feedback">Description cannot exceed 500 characters.</div>
                }
              </div>

              <div class="form-check form-switch mb-3">
                <input class="form-check-input" type="checkbox" id="activeSwitch" formControlName="active" />
                <label class="form-check-label" for="activeSwitch">Active for new policy issuance</label>
              </div>

              <div class="d-flex gap-2">
                <button type="submit" class="btn btn-primary flex-grow-1" [disabled]="saving">
                  {{ saving ? 'Saving...' : (editingId ? 'Update Product' : 'Save Product') }}
                </button>
                <button type="button" class="btn btn-outline-secondary" (click)="closePanels()">Cancel</button>
              </div>
            </form>
          </div>
        </div>
      } @else if (selectedProduct) {
        <div class="col-lg-4">
          <div class="ops-card p-3">
            <div class="d-flex justify-content-between align-items-center mb-3">
              <h5 class="mb-0">Product Details</h5>
              <button type="button" class="btn-close" (click)="closePanels()"></button>
            </div>
            <dl class="detail-dl mb-0">
              <dt>Product ID</dt>
              <dd>#{{ selectedProduct.productId }}</dd>
              <dt>Product Code</dt>
              <dd><code>{{ selectedProduct.productCode }}</code></dd>
              <dt>Product Name</dt>
              <dd>{{ selectedProduct.productName }}</dd>
              <dt>Insurance Type</dt>
              <dd>{{ selectedProduct.insuranceType }}</dd>
              <dt>Base Premium</dt>
              <dd>{{ selectedProduct.basePremium | number:'1.2-2' }}</dd>
              <dt>Status</dt>
              <dd><app-status-badge [status]="selectedProduct.active"></app-status-badge></dd>
              <dt>Description</dt>
              <dd class="mb-0">{{ selectedProduct.description || '—' }}</dd>
            </dl>
          </div>
        </div>
      }
    </div>

    <app-confirm-dialog
      [visible]="!!deleteTarget"
      title="Delete Insurance Product"
      [message]="'Delete product ' + (deleteTarget?.productName ?? '') + '? Products referenced by policies cannot be deleted (deactivate instead).'"
      confirmLabel="Delete"
      (confirmed)="executeDelete()"
      (cancelled)="deleteTarget = null">
    </app-confirm-dialog>
  `
})
export class ProductsComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly productService = inject(ProductService);

  products: InsuranceProduct[] = [];
  selectedProduct: InsuranceProduct | null = null;
  deleteTarget: InsuranceProduct | null = null;
  insuranceTypes: InsuranceType[] = ['HEALTH', 'MOTOR', 'LIFE', 'PROPERTY', 'TRAVEL'];

  showForm = false;
  editingId: number | null = null;
  loading = false;
  saving = false;
  currentSearch = '';
  errorMessage = '';
  successMessage = '';

  form = this.fb.nonNullable.group({
    productCode: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(30), Validators.pattern(/^[A-Za-z0-9_-]+$/)]],
    productName: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(120)]],
    insuranceType: ['HEALTH' as InsuranceType, [Validators.required]],
    basePremium: [1000, [Validators.required, Validators.min(0.01)]],
    description: ['', [Validators.maxLength(500)]],
    active: [true]
  });

  ngOnInit(): void {
    this.loadProducts();
  }

  loadProducts(search = ''): void {
    this.currentSearch = search;
    this.loading = true;
    this.productService.getAll(search).subscribe({
      next: (data) => {
        this.products = data;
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
    this.selectedProduct = null;
    this.form.reset({
      productCode: '',
      productName: '',
      insuranceType: 'HEALTH',
      basePremium: 5000,
      description: '',
      active: true
    });
    this.showForm = true;
  }

  openEdit(product: InsuranceProduct): void {
    this.editingId = product.productId ?? null;
    this.selectedProduct = null;
    this.form.patchValue({
      productCode: product.productCode,
      productName: product.productName,
      insuranceType: product.insuranceType,
      basePremium: product.basePremium,
      description: product.description ?? '',
      active: product.active
    });
    this.showForm = true;
  }

  viewDetails(product: InsuranceProduct): void {
    this.showForm = false;
    this.selectedProduct = product;
  }

  closePanels(): void {
    this.showForm = false;
    this.selectedProduct = null;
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
    const payload: InsuranceProduct = this.form.getRawValue();

    const obs$ = this.editingId
      ? this.productService.update(this.editingId, payload)
      : this.productService.create(payload);

    obs$.subscribe({
      next: (saved) => {
        this.saving = false;
        this.showForm = false;
        this.selectedProduct = saved;
        this.successMessage = `Product ${saved.productCode} saved successfully.`;
        this.loadProducts(this.currentSearch);
      },
      error: (err: Error) => {
        this.saving = false;
        this.errorMessage = err.message;
      }
    });
  }

  toggleActive(product: InsuranceProduct): void {
    if (!product.productId) return;
    this.productService.updateActiveStatus(product.productId, !product.active).subscribe({
      next: (updated) => {
        this.successMessage = `Product ${updated.productCode} marked ${updated.active ? 'ACTIVE' : 'INACTIVE'}.`;
        this.loadProducts(this.currentSearch);
      },
      error: (err: Error) => {
        this.errorMessage = err.message;
      }
    });
  }

  confirmDelete(product: InsuranceProduct): void {
    this.deleteTarget = product;
  }

  executeDelete(): void {
    if (!this.deleteTarget?.productId) return;
    const target = this.deleteTarget;
    this.deleteTarget = null;
    this.productService.delete(target.productId!).subscribe({
      next: () => {
        this.successMessage = `Product ${target.productCode} deleted.`;
        if (this.selectedProduct?.productId === target.productId) {
          this.selectedProduct = null;
        }
        this.loadProducts(this.currentSearch);
      },
      error: (err: Error) => {
        this.errorMessage = err.message;
      }
    });
  }
}
