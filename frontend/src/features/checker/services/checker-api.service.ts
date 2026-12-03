import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { API_ENDPOINTS } from '../../../app/core/api/api.config';

@Injectable({ providedIn: 'root' })
export class CheckerApiService {
  private http = inject(HttpClient);

  getDashboard(): Observable<any> {
    return this.http.get<any>(API_ENDPOINTS.CHECKER.DASHBOARD);
  }

  getApplicationDetail(applicationId: string): Observable<any> {
    return this.http.get<any>(API_ENDPOINTS.CHECKER.APPLICATION_DETAIL(applicationId));
  }

  submitDecision(applicationId: string, payload: Record<string, any>): Observable<any> {
    return this.http.post<any>(API_ENDPOINTS.CHECKER.DECISION(applicationId), payload);
  }

  updateVerification(applicationId: string, payload: Record<string, any>): Observable<any> {
    return this.http.post<any>(API_ENDPOINTS.CHECKER.VERIFICATIONS(applicationId), payload);
  }
}

