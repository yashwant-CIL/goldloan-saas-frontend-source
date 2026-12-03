import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { CompleteLoanSchemePayload } from './loan-wizard-state.service';
import { API_ENDPOINTS } from '../../../app/core/api/api.config';
import { getAppEnv } from '../../../app/core/config/app-env';

@Injectable({
  providedIn: 'root',
})
export class LoanApiService {
  private readonly apiBase = getAppEnv().apiBaseUrl;
  private http = inject(HttpClient);

  saveFinalLoanScheme(
    payload: CompleteLoanSchemePayload,
    configKind: 'LOAN_PRODUCT' | 'LOAN_SCHEME' = 'LOAN_PRODUCT'
  ): Observable<Record<string, any>> {
    return this.http.post<Record<string, any>>(`${this.apiBase}${API_ENDPOINTS.LOAN_SCHEMES.BASE}`, {
      ...payload,
      configKind,
    });
  }

  listSchemes(
    configKind?: 'LOAN_PRODUCT' | 'LOAN_SCHEME',
    status?: string,
    search?: string
  ): Observable<Record<string, any>> {
    let params = new HttpParams();
    if (configKind) params = params.set('config_kind', configKind);
    if (status) params = params.set('status', status);
    if (search) params = params.set('search', search);
    return this.http.get<Record<string, any>>(`${this.apiBase}${API_ENDPOINTS.LOAN_SCHEMES.BASE}`, {
      params,
    });
  }

  getScheme(schemeId: string): Observable<Record<string, any>> {
    return this.http.get<Record<string, any>>(
      `${this.apiBase}${API_ENDPOINTS.LOAN_SCHEMES.BY_ID(schemeId)}`
    );
  }

  decideScheme(
    schemeId: string,
    decision: 'APPROVED' | 'ACTIVE' | 'REJECTED' | 'SUSPENDED',
    reason?: string
  ): Observable<Record<string, any>> {
    return this.http.post<Record<string, any>>(
      `${this.apiBase}${API_ENDPOINTS.LOAN_SCHEMES.DECISION(schemeId)}`,
      { decision, reason }
    );
  }

  getLatestGoldRate(): Observable<Record<string, any>> {
    return this.http.get<Record<string, any>>(`${this.apiBase}${API_ENDPOINTS.GOLD_RATES.LATEST}`);
  }

  upsertGoldRate(payload: Record<string, unknown>): Observable<Record<string, any>> {
    return this.http.post<Record<string, any>>(
      `${this.apiBase}${API_ENDPOINTS.GOLD_RATES.BASE}`,
      payload
    );
  }
}
