import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  template: `
    <nav class="navbar navbar-expand-lg navbar-dark shadow-sm" style="background-color: #14284b;">
      <div class="container-fluid px-3 px-lg-4">
        <a class="navbar-brand fw-semibold d-flex align-items-center gap-2" routerLink="/dashboard">
          <span class="badge bg-primary">OPS</span>
          <span>Insurance Policy &amp; Claims</span>
        </a>
        <button
          class="navbar-toggler"
          type="button"
          (click)="collapsed = !collapsed"
          aria-label="Toggle navigation">
          <span class="navbar-toggler-icon"></span>
        </button>
        <div class="collapse navbar-collapse" [class.show]="!collapsed">
          <ul class="navbar-nav me-auto mb-2 mb-lg-0 gap-lg-1">
            <li class="nav-item">
              <a class="nav-link" routerLink="/dashboard" routerLinkActive="active fw-semibold">Dashboard</a>
            </li>
            <li class="nav-item">
              <a class="nav-link" routerLink="/customers" routerLinkActive="active fw-semibold">Customers</a>
            </li>
            <li class="nav-item">
              <a class="nav-link" routerLink="/products" routerLinkActive="active fw-semibold">Products</a>
            </li>
            <li class="nav-item">
              <a class="nav-link" routerLink="/policies" routerLinkActive="active fw-semibold">Policies</a>
            </li>
            <li class="nav-item">
              <a class="nav-link" routerLink="/claims" routerLinkActive="active fw-semibold">Claims</a>
            </li>
            <li class="nav-item">
              <a class="nav-link" routerLink="/claim-documents" routerLinkActive="active fw-semibold">Claim Documents</a>
            </li>
          </ul>
          <span class="navbar-text small text-light opacity-75">
            Internal Operations Console
          </span>
        </div>
      </div>
    </nav>
  `
})
export class NavbarComponent {
  collapsed = true;
}
