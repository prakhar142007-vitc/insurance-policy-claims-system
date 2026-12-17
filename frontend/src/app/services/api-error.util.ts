import { HttpErrorResponse } from '@angular/common/http';
import { throwError } from 'rxjs';
import { ApiErrorPayload } from '../models/insurance.models';

export function extractApiErrorMessage(err: unknown): string {
  if (err instanceof HttpErrorResponse) {
    if (err.status === 0) {
      return 'Unable to reach backend API (http://localhost:8080). Verify that Spring Boot is running.';
    }
    const payload = err.error as ApiErrorPayload | undefined;
    if (payload?.fieldErrors) {
      const details = Object.entries(payload.fieldErrors)
        .map(([field, msg]) => `${field}: ${msg}`)
        .join(' | ');
      return `${payload.message ?? 'Validation error'} (${details})`;
    }
    if (payload?.message) {
      return payload.message;
    }
    return `Request failed (${err.status} ${err.statusText})`;
  }
  return 'An unexpected error occurred.';
}

export function handleHttpError(err: unknown) {
  return throwError(() => new Error(extractApiErrorMessage(err)));
}
