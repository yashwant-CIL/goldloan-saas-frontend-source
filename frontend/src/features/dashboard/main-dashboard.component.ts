import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, OnInit, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { catchError, forkJoin, of } from 'rxjs';
import { API_ENDPOINTS } from '../../app/core/api/api.config';
import { AuthService as CoreAuthService } from '../../app/core/auth/auth.service';
import { PermissionService } from '../../core/auth/permission.service';

interface WorkflowActionCard {
  label: string;
  description: string;
  route: string;
  accessId: string;
  badge?: string;
}

interface RoleWorkspaceGroup {
  roleTitle: string;
  roleTag: string;
  accentClass: string;
  actions: WorkflowActionCard[];
}

@Component({
  selector: 'app-main-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="min-h-screen bg-gray-50 p-4 md:p-6 space-y-6 font-sans">
      <!-- Role-Aware Operations Header -->
      <div class="rounded-2xl bg-gradient-to-r from-[#1e2e5c] via-[#233a75] to-[#1d4ed8] text-white p-6 shadow-md">
        <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div class="space-y-1.5">
            <div class="flex flex-wrap items-center gap-2 text-xs font-semibold text-blue-100">
              <span>{{ tenantName() }}</span>
              @if (tenantCode()) {
                <span class="px-2 py-0.5 rounded-full bg-white/15 font-mono">{{ tenantCode() }}</span>
              }
              @for (role of userRoles(); track role) {
                <span class="px-2 py-0.5 rounded-full bg-amber-400/20 text-amber-200 border border-amber-300/30">
                  {{ role }}
                </span>
              }
            </div>
            <h1 class="text-2xl font-bold tracking-tight">
              Welcome back, {{ displayName() }}
            </h1>
            <p class="text-sm text-blue-100/90 max-w-3xl">
              Unified Mulyank Gold Loan Workspace &amp; Work Tray — access customer onboarding, loan origination, purity assay, sanction approvals, collections, and NBFC governance directly.
            </p>
          </div>

          <div class="flex flex-wrap gap-2.5">
            @if (hasAccess('new-application')) {
              <a
                routerLink="/maker/new-application/create"
                class="px-4 py-2.5 rounded-xl bg-white text-[#1e2e5c] text-xs font-bold shadow-sm hover:bg-blue-50 transition-colors"
              >
                + Create Loan Application
              </a>
            }
            @if (hasAccess('gold-appraiser')) {
              <a
                routerLink="/gold-appraiser/gold-appraiser-form"
                class="px-4 py-2.5 rounded-xl bg-amber-400 text-slate-900 text-xs font-bold shadow-sm hover:bg-amber-300 transition-colors"
              >
                Gold Valuation Lab
              </a>
            }
            @if (hasAccess('application-management-dashboard')) {
              <a
                routerLink="/application-management-dashboard"
                class="px-4 py-2.5 rounded-xl bg-emerald-500 text-white text-xs font-bold shadow-sm hover:bg-emerald-400 transition-colors"
              >
                Approvals Work Tray
              </a>
            }
            @if (hasAccess('collection-recovery-dashboard')) {
              <a
                routerLink="/collection-recovery-dashboard"
                class="px-4 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 text-white border border-white/25 text-xs font-bold transition-colors"
              >
                Collection Queue
              </a>
            }
          </div>
        </div>
      </div>

      <!-- Live Work Tray KPI Strip -->
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <a
          routerLink="/customers"
          class="bg-white rounded-xl border border-gray-200 p-4 shadow-sm hover:border-blue-400 hover:shadow transition-all block"
        >
          <div class="text-xs font-semibold text-gray-500 uppercase">Customers &amp; KYC</div>
          <div class="text-3xl font-bold text-gray-900 mt-1">{{ stats().customers }}</div>
          <div class="text-xs text-blue-600 font-medium mt-1">{{ stats().pendingKyc }} pending KYC review →</div>
        </a>

        <a
          routerLink="/maker/new-application"
          class="bg-white rounded-xl border border-gray-200 p-4 shadow-sm hover:border-blue-400 hover:shadow transition-all block"
        >
          <div class="text-xs font-semibold text-gray-500 uppercase">Loan Applications</div>
          <div class="text-3xl font-bold text-gray-900 mt-1">{{ stats().applications }}</div>
          <div class="text-xs text-indigo-600 font-medium mt-1">{{ stats().pendingApplications }} in Maker / Review →</div>
        </a>

        <a
          routerLink="/gold-appraiser/gold-appraiser-dashboard"
          class="bg-white rounded-xl border border-gray-200 p-4 shadow-sm hover:border-amber-400 hover:shadow transition-all block"
        >
          <div class="text-xs font-semibold text-gray-500 uppercase">Gold Appraisals</div>
          <div class="text-3xl font-bold text-gray-900 mt-1">{{ stats().appraisals }}</div>
          <div class="text-xs text-amber-600 font-medium mt-1">{{ stats().pendingAppraisals }} awaiting valuation →</div>
        </a>

        <a
          routerLink="/application-management-dashboard"
          class="bg-white rounded-xl border border-gray-200 p-4 shadow-sm hover:border-emerald-400 hover:shadow transition-all block"
        >
          <div class="text-xs font-semibold text-gray-500 uppercase">Checker Approvals</div>
          <div class="text-3xl font-bold text-gray-900 mt-1">{{ stats().checkerPending }}</div>
          <div class="text-xs text-emerald-600 font-medium mt-1">{{ stats().checkerApproved }} sanctioned →</div>
        </a>

        <a
          routerLink="/recovery-cases/all-cases"
          class="bg-white rounded-xl border border-gray-200 p-4 shadow-sm hover:border-rose-400 hover:shadow transition-all block"
        >
          <div class="text-xs font-semibold text-gray-500 uppercase">Recovery &amp; Overdue</div>
          <div class="text-3xl font-bold text-gray-900 mt-1">{{ stats().recoveryCases }}</div>
          <div class="text-xs text-rose-600 font-medium mt-1">{{ stats().escalatedCases }} escalated to review →</div>
        </a>
      </div>

      <!-- End-to-End Flow Stepper -->
      <div class="bg-white rounded-xl border border-gray-200 p-5 shadow-sm">
        <div class="flex flex-wrap items-center justify-between gap-2 mb-4">
          <div>
            <h2 class="text-base font-bold text-gray-900">End-to-End Gold Loan Operational Flow</h2>
            <p class="text-xs text-gray-500">Click any lifecycle stage to open its live screen and work tray</p>
          </div>
          <a
            href="/developer/"
            target="_blank"
            rel="noopener"
            class="text-xs font-semibold text-blue-600 hover:underline"
          >
            View Full Screen &amp; API Flow Map in Developer Portal ↗
          </a>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          @for (stage of lifecycleStages; track stage.step) {
            <a
              [routerLink]="stage.route"
              class="p-3.5 rounded-xl border border-gray-200 bg-gray-50/70 hover:bg-blue-50/60 hover:border-blue-300 transition-all block"
            >
              <div class="text-[11px] font-bold text-blue-700 uppercase">Stage {{ stage.step }} • {{ stage.actor }}</div>
              <div class="text-sm font-bold text-gray-900 mt-0.5">{{ stage.title }}</div>
              <div class="text-xs text-gray-500 mt-1">{{ stage.nextNote }}</div>
            </a>
          }
        </div>
      </div>

      <!-- Role-Wise Work Trays & Quick Navigation Grid -->
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-5">
        @for (group of visibleGroups(); track group.roleTitle) {
          <div class="bg-white rounded-xl border border-gray-200 p-5 shadow-sm space-y-4">
            <div class="flex items-center justify-between">
              <div>
                <span class="text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full" [ngClass]="group.accentClass">
                  {{ group.roleTag }}
                </span>
                <h3 class="text-base font-bold text-gray-900 mt-2">{{ group.roleTitle }}</h3>
              </div>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              @for (action of group.actions; track action.route) {
                <a
                  [routerLink]="action.route"
                  class="p-3 rounded-xl border border-gray-200 hover:border-blue-400 hover:bg-blue-50/40 transition-all flex flex-col justify-between gap-1"
                >
                  <div class="text-sm font-semibold text-gray-900 flex items-center justify-between gap-2">
                    <span>{{ action.label }}</span>
                    <span class="text-blue-600 text-xs">→</span>
                  </div>
                  <div class="text-xs text-gray-500">{{ action.description }}</div>
                </a>
              }
            </div>
          </div>
        }
      </div>
    </div>
  `,
})
export class MainDashboardComponent implements OnInit {
  private http = inject(HttpClient);
  private coreAuth = inject(CoreAuthService);
  private permService = inject(PermissionService);

  readonly displayName = computed(
    () => this.coreAuth.session()?.displayName || this.coreAuth.session()?.username || 'User',
  );
  readonly userRoles = computed(() => this.coreAuth.session()?.roles ?? ['AUTHENTICATED']);
  readonly tenantName = computed(() => this.coreAuth.session()?.tenantName || 'NBFC Workspace');
  readonly tenantCode = computed(() => this.coreAuth.session()?.tenantCode || '');

  readonly stats = signal({
    customers: 0,
    pendingKyc: 0,
    applications: 0,
    pendingApplications: 0,
    appraisals: 0,
    pendingAppraisals: 0,
    checkerPending: 0,
    checkerApproved: 0,
    recoveryCases: 0,
    escalatedCases: 0,
  });

  readonly lifecycleStages = [
    {
      step: 1,
      actor: 'Maker',
      title: 'Customer & KYC',
      nextNote: 'Register borrower -> /kyc-verification',
      route: '/maker/customer-onboarding-dashboard',
    },
    {
      step: 2,
      actor: 'Maker',
      title: 'Loan Application',
      nextNote: 'Create application -> /maker/new-application/create',
      route: '/maker/new-application',
    },
    {
      step: 3,
      actor: 'Evaluator',
      title: 'Gold Assay & Vault',
      nextNote: 'Assay ornaments -> /gold-appraiser/gold-appraiser-form',
      route: '/gold-appraiser/gold-appraiser-dashboard',
    },
    {
      step: 4,
      actor: 'Checker',
      title: 'Approvals & Sanction',
      nextNote: 'Verify & approve -> /application-management-dashboard',
      route: '/application-management-dashboard',
    },
    {
      step: 5,
      actor: 'Recovery',
      title: 'Collection & Recovery',
      nextNote: 'Track DPD & escalate -> /collection-recovery-dashboard',
      route: '/collection-recovery-dashboard',
    },
  ];

  private readonly roleGroups: RoleWorkspaceGroup[] = [
    {
      roleTitle: 'Maker — Customer Onboarding & Loan Origination',
      roleTag: 'Maker / Loan Officer',
      accentClass: 'bg-blue-100 text-blue-800',
      actions: [
        {
          label: 'Create Loan Application',
          description: '6-step borrower, nominee, guarantor & gold pledge',
          route: '/maker/new-application/create',
          accessId: 'new-application',
        },
        {
          label: 'Maker Applications Tray',
          description: 'Search, filter, resume & export submitted loans',
          route: '/maker/new-application',
          accessId: 'maker',
        },
        {
          label: 'Customer Onboarding Hub',
          description: 'Manage verified profiles & pending customer drafts',
          route: '/maker/customer-onboarding-dashboard',
          accessId: 'customer-onboarding',
        },
        {
          label: 'KYC Verification Queue',
          description: 'Verify Aadhaar/PAN & approve borrower KYC',
          route: '/kyc-verification',
          accessId: 'kyc-verification',
        },
      ],
    },
    {
      roleTitle: 'Evaluator — Gold Appraisal & Valuation Lab',
      roleTag: 'Gold Appraiser / Evaluator',
      accentClass: 'bg-amber-100 text-amber-800',
      actions: [
        {
          label: 'Appraiser Work Tray',
          description: 'Queued ornament assays, market rates & vault telemetry',
          route: '/gold-appraiser/gold-appraiser-dashboard',
          accessId: 'gold-appraiser',
        },
        {
          label: 'Gold Valuation & Assay Form',
          description: 'Record gross/net weight, karat purity & packet seal',
          route: '/gold-appraiser/gold-appraiser-form',
          accessId: 'gold-appraiser',
        },
        {
          label: 'Valuation Review & History',
          description: 'Inspect completed assay certificates & LTV totals',
          route: '/gold-appraiser/gold-appraiser-review',
          accessId: 'gold-appraiser',
        },
      ],
    },
    {
      roleTitle: 'Checker — Sanctions & Approvals Work Tray',
      roleTag: 'Checker / Approver',
      accentClass: 'bg-emerald-100 text-emerald-800',
      actions: [
        {
          label: 'Approvals Work Tray',
          description: 'Pending verification queue, SLA breach & bulk assign',
          route: '/application-management-dashboard',
          accessId: 'application-management-dashboard',
        },
        {
          label: 'Checker Executive Dashboard',
          description: 'Branch sanction stats, queue metrics & turnaround',
          route: '/checker-dashboard',
          accessId: 'checker',
        },
        {
          label: 'Application Review Workbench',
          description: 'Applicant 360, documents, verification & gold checks',
          route: '/checker-application-management/information',
          accessId: 'checker-application-management',
        },
        {
          label: 'Sanction & Decision Panel',
          description: 'Approve, return to Maker, or reject loan sanction',
          route: '/checker-application-management/discussion',
          accessId: 'checker-application-management',
        },
      ],
    },
    {
      roleTitle: 'Collection & Recovery — Manager & Officer',
      roleTag: 'Recovery Manager & Officer',
      accentClass: 'bg-rose-100 text-rose-800',
      actions: [
        {
          label: 'Collection Recovery Dashboard',
          description: 'Overdue portfolio, officer performance & timelines',
          route: '/collection-recovery-dashboard',
          accessId: 'collection-recovery-dashboard',
        },
        {
          label: 'Recovery Case Queues',
          description: 'All, Pending, Assigned, Escalated & Closed cases',
          route: '/recovery-cases/all-cases',
          accessId: 'recovery-cases-workflow',
        },
        {
          label: 'Escalation Review & Legal',
          description: 'Approve legal notices, reassign officers or mark NPA',
          route: '/mgr-escalation-review',
          accessId: 'mgr-escalation-review',
        },
        {
          label: 'Officer Recovery Work Tray',
          description: 'Field officer dashboard, follow-up manager & calls',
          route: '/rec-officer-dashboard',
          accessId: 'rec-officer-dashboard',
        },
      ],
    },
    {
      roleTitle: 'Product & Scheme Configuration',
      roleTag: 'Product / Branch Manager',
      accentClass: 'bg-purple-100 text-purple-800',
      actions: [
        {
          label: 'Create Loan Product',
          description: 'Product params, fees, LTV rules & repayment config',
          route: '/loan-configuration',
          accessId: 'loan-configuration',
        },
        {
          label: 'View Loan Products',
          description: 'Review active gold loan products & rate cards',
          route: '/review-loan-scheme',
          accessId: 'review-loan-scheme',
        },
        {
          label: 'Create Loan Scheme',
          description: 'Configure interest slabs, penal & preclosure rules',
          route: '/scheme-configuration',
          accessId: 'scheme-configuration',
        },
        {
          label: 'View Loan Schemes',
          description: 'Inspect configured schemes & tenure matrices',
          route: '/scheme-review',
          accessId: 'scheme-review',
        },
      ],
    },
    {
      roleTitle: 'Superuser Governance, Staff & Reporting',
      roleTag: 'Superuser / Admin / Auditor',
      accentClass: 'bg-slate-200 text-slate-800',
      actions: [
        {
          label: 'Staff & Role Access Matrix',
          description: 'Register employees & configure module permissions',
          route: '/staff-management/access-permission-setup',
          accessId: 'staff-management',
        },
        {
          label: 'Branch & System Masters',
          description: 'Branches, zones, master tables & KYC configurations',
          route: '/maintenance',
          accessId: 'maintenance',
        },
        {
          label: 'Reports & Audit Trail',
          description: 'MIS summary exports & PostgreSQL compliance trail',
          route: '/reports',
          accessId: 'reports',
        },
        {
          label: 'Tenant Console & Onboarding',
          description: 'NBFC profile, directors, organizational setup',
          route: '/tenant',
          accessId: 'common',
        },
      ],
    },
  ];

  readonly visibleGroups = computed(() =>
    this.roleGroups
      .map((g) => ({
        ...g,
        actions: g.actions.filter((a) => this.hasAccess(a.accessId)),
      }))
      .filter((g) => g.actions.length > 0),
  );

  hasAccess(accessId: string): boolean {
    return this.permService.hasModuleAccess(accessId);
  }

  ngOnInit(): void {
    forkJoin({
      customers: this.http.get<any>(API_ENDPOINTS.CUSTOMERS.BASE).pipe(catchError(() => of(null))),
      apps: this.http.get<any>(API_ENDPOINTS.LOAN_APPLICATIONS.BASE).pipe(catchError(() => of(null))),
      appraisals: this.http.get<any>(API_ENDPOINTS.APPRAISALS.BASE).pipe(catchError(() => of(null))),
      checker: this.http.get<any>(API_ENDPOINTS.CHECKER.DASHBOARD).pipe(catchError(() => of(null))),
      recovery: this.http
        .get<any>(API_ENDPOINTS.RECOVERY.DASHBOARD, { params: { scope: 'MANAGER' } })
        .pipe(catchError(() => of(null))),
    }).subscribe(({ customers, apps, appraisals, checker, recovery }) => {
      const custSummary = customers?.summary ?? {};
      const custList = Array.isArray(customers?.customers) ? customers.customers : [];
      const appSummary = apps?.summary ?? {};
      const appList = Array.isArray(apps?.applications) ? apps.applications : [];
      const apprsList = Array.isArray(appraisals?.appraisals) ? appraisals.appraisals : [];
      const chkSummary = checker?.summary ?? {};
      const recKpis = recovery?.kpis ?? {};

      this.stats.set({
        customers: Number(custSummary.total ?? custList.length ?? 0),
        pendingKyc: Number(custSummary.pendingReview ?? 0),
        applications: Number(appSummary.total ?? appList.length ?? 0),
        pendingApplications: Number(appSummary.pendingReview ?? 0) + Number(appSummary.inReview ?? 0),
        appraisals: apprsList.length,
        pendingAppraisals: apprsList.filter((a: any) => String(a.status || '').toUpperCase().includes('PENDING')).length,
        checkerPending: Number(chkSummary.totalPending ?? chkSummary.pendingReview ?? 0),
        checkerApproved: Number(chkSummary.approved ?? 0),
        recoveryCases: Number(recKpis.totalCases ?? 0),
        escalatedCases: Number(recKpis.escalatedCases ?? 0),
      });
    });
  }
}

