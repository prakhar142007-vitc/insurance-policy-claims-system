import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, catchError } from 'rxjs';
import { environment } from '../../environments/environment';
import { InsuranceProduct } from '../models/insurance.models';
import { handleHttpError } from './api-error.util';

@Injectable({ providedIn: 'root' })
export class ProductService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiBaseUrl}/insurance-products`;

  getAll(search?: string): Observable<InsuranceProduct[]> {
    let params = new HttpParams();
    if (search?.trim()) {
      params = params.set('search', search.trim());
    }
    return this.http.get<InsuranceProduct[]>(this.baseUrl, { params }).pipe(catchError(handleHttpError));
  }

  getById(id: number): Observable<InsuranceProduct> {
    return this.http.get<InsuranceProduct>(`${this.baseUrl}/${id}`).pipe(catchError(handleHttpError));
  }

  create(product: InsuranceProduct): Observable<InsuranceProduct> {
    return this.http.post<InsuranceProduct>(this.baseUrl, product).pipe(catchError(handleHttpError));
  }

  update(id: number, product: InsuranceProduct): Observable<InsuranceProduct> {
    return this.http.put<InsuranceProduct>(`${this.baseUrl}/${id}`, product).pipe(catchError(handleHttpError));
  }

  updateActiveStatus(id: number, active: boolean): Observable<InsuranceProduct> {
    return this.http.patch<InsuranceProduct>(`${this.baseUrl}/${id}/status`, { active }).pipe(catchError(handleHttpError));
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`).pipe(catchError(handleHttpError));
  }
}
