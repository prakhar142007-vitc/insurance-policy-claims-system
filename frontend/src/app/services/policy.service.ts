import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, catchError } from 'rxjs';
import { environment } from '../../environments/environment';
import { Policy, PolicyStatus } from '../models/insurance.models';
import { handleHttpError } from './api-error.util';

@Injectable({ providedIn: 'root' })
export class PolicyService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiBaseUrl}/policies`;

  getAll(search?: string): Observable<Policy[]> {
    let params = new HttpParams();
    if (search?.trim()) {
      params = params.set('search', search.trim());
    }
    return this.http.get<Policy[]>(this.baseUrl, { params }).pipe(catchError(handleHttpError));
  }

  getById(id: number): Observable<Policy> {
    return this.http.get<Policy>(`${this.baseUrl}/${id}`).pipe(catchError(handleHttpError));
  }

  create(policy: Policy): Observable<Policy> {
    return this.http.post<Policy>(this.baseUrl, policy).pipe(catchError(handleHttpError));
  }

  update(id: number, policy: Policy): Observable<Policy> {
    return this.http.put<Policy>(`${this.baseUrl}/${id}`, policy).pipe(catchError(handleHttpError));
  }

  updateStatus(id: number, policyStatus: PolicyStatus): Observable<Policy> {
    return this.http.patch<Policy>(`${this.baseUrl}/${id}/status`, { policyStatus }).pipe(catchError(handleHttpError));
  }

  renew(id: number, newEndDate: string, newPremiumAmount?: number): Observable<Policy> {
    return this.http.patch<Policy>(`${this.baseUrl}/${id}/renew`, { newEndDate, newPremiumAmount }).pipe(catchError(handleHttpError));
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`).pipe(catchError(handleHttpError));
  }
}
