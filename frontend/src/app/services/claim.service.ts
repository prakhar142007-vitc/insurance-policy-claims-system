import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, catchError } from 'rxjs';
import { environment } from '../../environments/environment';
import { Claim, ClaimStatus } from '../models/insurance.models';
import { handleHttpError } from './api-error.util';

@Injectable({ providedIn: 'root' })
export class ClaimService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiBaseUrl}/claims`;

  getAll(search?: string): Observable<Claim[]> {
    let params = new HttpParams();
    if (search?.trim()) {
      params = params.set('search', search.trim());
    }
    return this.http.get<Claim[]>(this.baseUrl, { params }).pipe(catchError(handleHttpError));
  }

  getById(id: number): Observable<Claim> {
    return this.http.get<Claim>(`${this.baseUrl}/${id}`).pipe(catchError(handleHttpError));
  }

  create(claim: Claim): Observable<Claim> {
    return this.http.post<Claim>(this.baseUrl, claim).pipe(catchError(handleHttpError));
  }

  update(id: number, claim: Claim): Observable<Claim> {
    return this.http.put<Claim>(`${this.baseUrl}/${id}`, claim).pipe(catchError(handleHttpError));
  }

  updateStatus(id: number, claimStatus: ClaimStatus, approvedAmount?: number | null, remarks?: string): Observable<Claim> {
    return this.http
      .patch<Claim>(`${this.baseUrl}/${id}/status`, { claimStatus, approvedAmount, remarks })
      .pipe(catchError(handleHttpError));
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`).pipe(catchError(handleHttpError));
  }
}
