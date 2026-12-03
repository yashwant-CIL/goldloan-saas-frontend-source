import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { catchError, forkJoin, of } from 'rxjs';
import { API_ENDPOINTS } from '../../app/core/api/api.config';

interface ReportSection {
  title: string;
  route: string;
  count: number;
  metrics: { label: string; value: string | number }[];
}

@Component({
  selector: 'app-reports-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="min-h-screen bg-gray-50 p-6 space-y-6 font-sans">
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-xl border border-gray-200 shadow-sm">
        <div>
          <h1 class="text-2xl font-bold text-gray-900">MIS Reports &amp; Operational Analytics</h1>
          <p class="text-sm text-gray-500 mt-1">
            Live cross-module summary aggregated directly from PostgreSQL tables across Customer Onboarding, Origination, Gold Appraisal, Checker Sanctions, and Recovery.
          </p>
        </div>
        <div class="flex gap-2">
          <button
            type="button"
            (click)="loadReports()"
            class="px-4 py-2 rounded-lg border border-gray-300 bg-white text-sm font-medium text-gray-700 hover:bg-gray-50 cursor-pointer"
          >
            Refresh
          </button>
          <button
            type="button"
            (click)="exportCsv()"
            class="px-4 py-2 rounded-lg bg-[#1e2e5c] text-white text-sm font-medium hover:bg-[#162247] cursor-pointer"
          >
            Export CSV Report
          </button>
        </div>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        @for (sec of sections(); track sec.title) {
          <div class="bg-white rounded-xl border border-gray-200 p-5 shadow-sm flex flex-col justify-between space-y-4">
            <div>
              <div class="flex items-center justify-between">
                <h2 class="text-base font-bold text-gray-900">{{ sec.title }}</h2>
                <span class="px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 text-xs font-bold">{{ sec.count }} records</span>
              </div>
              <div class="mt-4 space-y-2">
                @for (m of sec.metrics; track m.label) {
                  <div class="flex justify-between text-sm py-1 border-b border-gray-100 last:border-0">
                    <span class="text-gray-500">{{ m.label }}</span>
                    <span class="font-semibold text-gray-900">{{ m.value }}</span>
                  </div>
                }
              </div>
            </div>
            <a [routerLink]="sec.route" class="text-xs font-semibold text-blue-600 hover:underline pt-2">
              Open Module Queue →
            </a>
          </div>
        }
      </div>
    </div>
  `,
})
export class ReportsDashboardComponent implements OnInit {
  private http = inject(HttpClient);
  readonly sections = signal<ReportSection[]>([]);

  ngOnInit(): void {
    this.loadReports();
  }

  loadReports(): void {
    forkJoin({
      customers: this.http.get<any>(API_ENDPOINTS.CUSTOMERS.BASE).pipe(catchError(() => of(null))),
      loans: this.http.get<any>(API_ENDPOINTS.LOAN_APPLICATIONS.BASE).pipe(catchError(() => of(null))),
      appraisals: this.http.get<any>(API_ENDPOINTS.APPRAISALS.BASE).pipe(catchError(() => of(null))),
      checker: this.http.get<any>(API_ENDPOINTS.CHECKER.DASHBOARD).pipe(catchError(() => of(null))),
      recovery: this.http
        .get<any>(API_ENDPOINTS.RECOVERY.DASHBOARD, { params: { scope: 'MANAGER' } })
        .pipe(catchError(() => of(null))),
      audit: this.http.get<any>(API_ENDPOINTS.AUDIT.FEED).pipe(catchError(() => of(null))),
    }).subscribe(({ customers, loans, appraisals, checker, recovery, audit }) => {
      const custS = customers?.summary ?? {};
      const loanS = loans?.summary ?? {};
      const apprList = Array.isArray(appraisals?.appraisals) ? appraisals.appraisals : [];
      const chkS = checker?.summary ?? {};
      const recK = recovery?.kpis ?? {};
      const auditRows = Array.isArray(audit?.items) ? audit.items : Array.isArray(audit) ? audit : [];

      this.sections.set([
        {
          title: 'Customer Onboarding & KYC',
          route: '/maker/customer-onboarding-dashboard',
          count: Number(custS.total ?? 0),
          metrics: [
            { label: 'Approved KYC', value: Number(custS.approved ?? 0) },
            { label: 'Pending Review', value: Number(custS.pendingReview ?? 0) },
            { label: 'In Review', value: Number(custS.inReview ?? 0) },
            { label: 'Rejected', value: Number(custS.rejected ?? 0) },
          ],
        },
        {
          title: 'Loan Origination Pipeline',
          route: '/maker/new-application',
          count: Number(loanS.total ?? 0),
          metrics: [
            { label: 'Pending Review', value: Number(loanS.pendingReview ?? 0) },
            { label: 'In Review', value: Number(loanS.inReview ?? 0) },
            { label: 'Approved / Sanctioned', value: Number(loanS.approved ?? 0) },
            { label: 'Rejected', value: Number(loanS.rejected ?? 0) },
          ],
        },
        {
          title: 'Gold Collateral Appraisals',
          route: '/gold-appraiser/gold-appraiser-dashboard',
          count: apprList.length,
          metrics: [
            {
              label: 'Completed Assays',
              value: apprList.filter((a: any) => String(a.status).toUpperCase().includes('COMPLET') || String(a.status).toUpperCase().includes('APPROV')).length,
            },
            {
              label: 'Pending / Active',
              value: apprList.filter((a: any) => String(a.status).toUpperCase().includes('PENDING')).length,
            },
          ],
        },
        {
          title: 'Checker Sanctions & SLA',
          route: '/application-management-dashboard',
          count: Number(chkS.total ?? 0),
          metrics: [
            { label: 'Pending Checker Decision', value: Number(chkS.totalPending ?? 0) },
            { label: 'High Value (>=₹5L)', value: Number(chkS.highValue ?? 0) },
            { label: 'SLA Breaches', value: Number(chkS.slaBreach ?? 0) },
            { label: 'Sanctioned Total', value: Number(chkS.approved ?? 0) },
          ],
        },
        {
          title: 'Collections & Recovery',
          route: '/collection-recovery-dashboard',
          count: Number(recK.totalCases ?? 0),
          metrics: [
            { label: 'Overdue Cases', value: Number(recK.overdueCases ?? 0) },
            { label: 'Escalated Cases', value: Number(recK.escalatedCases ?? 0) },
            { label: 'Recovery Rate', value: `${recK.recoveryRate ?? 0}%` },
          ],
        },
        {
          title: 'Audit & Compliance Feed',
          route: '/audit-trail',
          count: auditRows.length,
          metrics: [
            { label: 'Captured Events', value: auditRows.length },
            { label: 'Source', value: 'gold_audit.audit_events' },
          ],
        },
      ]);
    });
  }

  exportCsv(): void {
    const lines = ['Section,Metric,Value'];
    for (const s of this.sections()) {
      for (const m of s.metrics) {
        lines.push(`"${s.title}","${m.label}","${m.value}"`);
      }
    }
    const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `mulyank-mis-report-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }
}
