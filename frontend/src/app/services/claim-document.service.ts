import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, catchError } from 'rxjs';
import { environment } from '../../environments/environment';
import { ClaimDocument, VerificationStatus } from '../models/insurance.models';
import { handleHttpError } from './api-error.util';

@Injectable({ providedIn: 'root' })
export class ClaimDocumentService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiBaseUrl}/claim-documents`;

  getAll(options?: { claimId?: number; pendingOnly?: boolean; search?: string }): Observable<ClaimDocument[]> {
    let params = new HttpParams();
    if (options?.claimId) {
      params = params.set('claimId', options.claimId);
    }
    if (options?.pendingOnly) {
      params = params.set('pendingOnly', 'true');
    }
    if (options?.search?.trim()) {
      params = params.set('search', options.search.trim());
    }
    return this.http.get<ClaimDocument[]>(this.baseUrl, { params }).pipe(catchError(handleHttpError));
  }

  getById(id: number): Observable<ClaimDocument> {
    return this.http.get<ClaimDocument>(`${this.baseUrl}/${id}`).pipe(catchError(handleHttpError));
  }

  create(doc: ClaimDocument): Observable<ClaimDocument> {
    return this.http.post<ClaimDocument>(this.baseUrl, doc).pipe(catchError(handleHttpError));
  }

  update(id: number, doc: ClaimDocument): Observable<ClaimDocument> {
    return this.http.put<ClaimDocument>(`${this.baseUrl}/${id}`, doc).pipe(catchError(handleHttpError));
  }

  updateVerification(id: number, verificationStatus: VerificationStatus, receivedDate?: string | null, remarks?: string): Observable<ClaimDocument> {
    return this.http
      .patch<ClaimDocument>(`${this.baseUrl}/${id}/verify`, { verificationStatus, receivedDate, remarks })
      .pipe(catchError(handleHttpError));
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`).pipe(catchError(handleHttpError));
  }
}
