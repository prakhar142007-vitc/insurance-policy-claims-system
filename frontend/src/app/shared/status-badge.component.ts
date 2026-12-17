import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-status-badge',
  standalone: true,
  imports: [CommonModule],
  template: `
    <span class="badge rounded-pill" [ngClass]="badgeClass">
      {{ label }}
    </span>
  `
})
export class StatusBadgeComponent {
  @Input() status: string | boolean | undefined = '';

  get label(): string {
    if (typeof this.status === 'boolean') {
      return this.status ? 'ACTIVE' : 'INACTIVE';
    }
    return (this.status ?? 'UNKNOWN').replace(/_/g, ' ');
  }

  get badgeClass(): string {
    const val = typeof this.status === 'boolean' ? (this.status ? 'ACTIVE' : 'INACTIVE') : (this.status ?? '');
    switch (val) {
      case 'ACTIVE':
      case 'APPROVED':
      case 'VERIFIED':
      case 'SETTLED':
        return 'text-bg-success';
      case 'PENDING_RENEWAL':
      case 'DOCS_PENDING':
      case 'PENDING':
      case 'UNDER_REVIEW':
        return 'text-bg-warning';
      case 'SUBMITTED':
      case 'RECEIVED':
        return 'text-bg-info';
      case 'CANCELLED':
      case 'REJECTED':
      case 'EXPIRED':
      case 'INACTIVE':
        return 'text-bg-danger';
      default:
        return 'text-bg-secondary';
    }
  }
}
