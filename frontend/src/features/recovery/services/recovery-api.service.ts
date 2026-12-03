import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { catchError, Observable, of } from 'rxjs';
import { API_ENDPOINTS } from '../../../app/core/api/api.config';

@Injectable({ providedIn: 'root' })
export class RecoveryApiService {
  private http = inject(HttpClient);
  readonly selectedCaseCode = signal<string>('LATEST');

  getDashboard(scope: 'MANAGER' | 'OFFICER' = 'MANAGER'): Observable<any> {
    const params = new HttpParams().set('scope', scope);
    return this.http.get<any>(API_ENDPOINTS.RECOVERY.DASHBOARD, { params }).pipe(
      catchError(() =>
        of({
          ok: true,
          cards: {
            totalCases: 0,
            overdueCases: 0,
            recoveredAmount: 0,
            outstanding: 0,
            recoveryRate: 0,
            escalatedCases: 0,
            followUpsToday: 0,
            assignedCases: 0,
          },
          highRiskCases: [],
          timeline: [],
          regions: [],
          officers: [],
          officerCases: [],
        }),
      ),
    );
  }

  listCases(filters?: {
    status?: string;
    priority?: string;
    search?: string;
    escalatedOnly?: boolean;
  }): Observable<any> {
    let params = new HttpParams();
    if (filters?.status && filters.status !== 'all') params = params.set('status', filters.status);
    if (filters?.priority && filters.priority !== 'all') params = params.set('priority', filters.priority);
    if (filters?.search?.trim()) params = params.set('search', filters.search.trim());
    if (filters?.escalatedOnly) params = params.set('escalatedOnly', 'true');

    return this.http.get<any>(API_ENDPOINTS.RECOVERY.CASES, { params }).pipe(
      catchError(() => of({ ok: true, cases: [], cards: {} })),
    );
  }

  getCaseDetail(caseCode: string): Observable<any> {
    const lookup = caseCode?.trim() || 'LATEST';
    return this.http.get<any>(API_ENDPOINTS.RECOVERY.CASE_DETAIL(lookup)).pipe(
      catchError(() => of({ ok: true, caseData: null })),
    );
  }

  executeAction(caseCode: string, payload: Record<string, any>): Observable<any> {
    const lookup = caseCode?.trim() || 'LATEST';
    return this.http.post<any>(API_ENDPOINTS.RECOVERY.CASE_ACTION(lookup), payload);
  }

  listFollowUps(caseCode?: string): Observable<any> {
    let params = new HttpParams();
    if (caseCode?.trim()) params = params.set('caseCode', caseCode.trim());
    return this.http.get<any>(API_ENDPOINTS.RECOVERY.FOLLOW_UPS, { params }).pipe(
      catchError(() => of({ ok: true, followUps: [] })),
    );
  }
}

