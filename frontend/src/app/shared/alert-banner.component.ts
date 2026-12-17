import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-alert-banner',
  standalone: true,
  imports: [CommonModule],
  template: `
    @if (loading) {
      <div class="d-flex align-items-center gap-2 text-primary mb-3">
        <div class="spinner-border spinner-border-sm" role="status"></div>
        <span class="small fw-medium">{{ loadingMessage }}</span>
      </div>
    }
    @if (errorMessage) {
      <div class="alert alert-danger alert-dismissible fade show" role="alert">
        <strong>Error:</strong> {{ errorMessage }}
        <button type="button" class="btn-close" (click)="dismissError.emit()" aria-label="Close"></button>
      </div>
    }
    @if (successMessage) {
      <div class="alert alert-success alert-dismissible fade show" role="alert">
        {{ successMessage }}
        <button type="button" class="btn-close" (click)="dismissSuccess.emit()" aria-label="Close"></button>
      </div>
    }
  `
})
export class AlertBannerComponent {
  @Input() loading = false;
  @Input() loadingMessage = 'Loading data from Spring Boot API...';
  @Input() errorMessage = '';
  @Input() successMessage = '';
  @Output() dismissError = new EventEmitter<void>();
  @Output() dismissSuccess = new EventEmitter<void>();
}
