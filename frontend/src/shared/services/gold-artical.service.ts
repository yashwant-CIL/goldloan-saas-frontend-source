import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { catchError, map, Observable, of } from 'rxjs';
import { API_ENDPOINTS } from '../../app/core/api/api.config';
import {
  ApiResponse,
  CardApiResponse,
  ColumnConfig,
  DashboardApiResponse,
} from '../../features/gold-artical/gold-artical.module';

export interface GoldAppraisalDashboardFull extends DashboardApiResponse {
  cards: CardApiResponse;
  recentApplications: any[];
}

@Injectable({ providedIn: 'root' })
export class GoldArticalService {
  private http = inject(HttpClient);
  readonly latestAppraisalCode = signal<string | null>(null);

  fetch(status: ColumnConfig['status_key'], page: number, size: number): Observable<ApiResponse> {
    const params = new HttpParams()
      .set('status', status || 'ALL')
      .set('page', String(page ?? 0))
      .set('size', String(size ?? 10));

    return this.http.get<any>(API_ENDPOINTS.APPRAISALS.BASE, { params }).pipe(
      map((res) => ({
        content: Array.isArray(res?.content) ? res.content : [],
        page: Number(res?.page ?? page),
        size: Number(res?.size ?? size),
        totalElements: Number(res?.totalElements ?? 0),
        hasNext: Boolean(res?.hasNext),
      })),
      catchError(() =>
        of({
          content: [],
          page,
          size,
          totalElements: 0,
          hasNext: false,
        }),
      ),
    );
  }

  getDashboardFull(): Observable<GoldAppraisalDashboardFull> {
    return this.http.get<any>(API_ENDPOINTS.APPRAISALS.DASHBOARD).pipe(
      map((res) => ({
        cards: res?.cards ?? {
          totalValuation: 0,
          valuationGrowth: 0,
          goldAppraised: 0,
          completedApplications: 0,
          completedGrowth: 0,
          pendingApplications: 0,
          pendingLabel: 'ACTIONS REQUIRED',
        },
        marketFeed: Array.isArray(res?.marketFeed) ? res.marketFeed : [],
        vaultLogs: Array.isArray(res?.vaultLogs) ? res.vaultLogs : [],
        recentApplications: Array.isArray(res?.recentApplications) ? res.recentApplications : [],
      })),
      catchError(() =>
        of({
          cards: {
            totalValuation: 0,
            valuationGrowth: 0,
            goldAppraised: 0,
            completedApplications: 0,
            completedGrowth: 0,
            pendingApplications: 0,
            pendingLabel: 'ACTIONS REQUIRED',
          },
          marketFeed: [],
          vaultLogs: [],
          recentApplications: [],
        }),
      ),
    );
  }

  getDashboardData(): Observable<DashboardApiResponse> {
    return this.getDashboardFull().pipe(
      map((res) => ({ marketFeed: res.marketFeed, vaultLogs: res.vaultLogs })),
    );
  }

  saveAppraisal(payload: Record<string, any>): Observable<any> {
    return this.http.post<any>(API_ENDPOINTS.APPRAISALS.BASE, payload).pipe(
      map((res) => {
        if (res?.appraisalCode) {
          this.latestAppraisalCode.set(res.appraisalCode);
        }
        return res;
      }),
    );
  }

  getAppraisal(lookup: string): Observable<any> {
    return this.http.get<any>(API_ENDPOINTS.APPRAISALS.BY_LOOKUP(lookup)).pipe(
      map((res) => res?.appraisal ?? res),
    );
  }
}
