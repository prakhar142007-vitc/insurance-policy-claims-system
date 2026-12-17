import { Routes } from '@angular/router';
import { DashboardComponent } from './pages/dashboard.component';
import { CustomersComponent } from './pages/customers.component';
import { ProductsComponent } from './pages/products.component';
import { PoliciesComponent } from './pages/policies.component';
import { ClaimsComponent } from './pages/claims.component';
import { ClaimDocumentsComponent } from './pages/claim-documents.component';

export const routes: Routes = [
  { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
  { path: 'dashboard', component: DashboardComponent },
  { path: 'customers', component: CustomersComponent },
  { path: 'products', component: ProductsComponent },
  { path: 'policies', component: PoliciesComponent },
  { path: 'claims', component: ClaimsComponent },
  { path: 'claim-documents', component: ClaimDocumentsComponent },
  { path: '**', redirectTo: 'dashboard' }
];
