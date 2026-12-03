import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { catchError, forkJoin, of } from 'rxjs';
import { API_ENDPOINTS } from '../../../core/api/api.config';
import { getAppEnv } from '../../../core/config/app-env';

interface FunctionalModuleCard {
  key: string;
  category: string;
  title: string;
  description: string;
  colorClass: string;
  borderClass: string;
  route: string;
  status: 'configured' | 'pending';
  itemsCount: number;
}

@Component({
  selector: 'app-functional-setup',
  standalone: true,
  imports: [CommonModule, FormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="p-6 space-y-6 bg-gray-50 min-h-screen font-sans max-w-7xl mx-auto">
      <!-- Header -->
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div class="flex items-center gap-4">
          <button
            type="button"
            (click)="goBack()"
            class="p-2 rounded-lg text-gray-600 hover:bg-gray-200/70 transition-colors cursor-pointer"
            title="Back to Admin Console"
          >
            <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <line x1="19" y1="12" x2="5" y2="12" />
              <polyline points="12 19 5 12 12 5" />
            </svg>
          </button>
          <div>
            <h1 class="text-2xl font-bold text-gray-900">Functional Setup</h1>
            <p class="text-sm text-gray-600">
              End-to-end Gold Loan NBFC configuration across organization, branches, workforce, schemes, rates, workflows &amp; compliance
            </p>
          </div>
        </div>
        <button
          type="button"
          (click)="loadLiveCounts()"
          class="px-3.5 py-2 rounded-lg border border-gray-300 bg-white hover:bg-gray-50 text-xs font-semibold text-gray-700 cursor-pointer"
        >
          ↻ Refresh Live Counts
        </button>
      </div>

      <!-- Summary Stats -->
      <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div class="rounded-xl border p-6 bg-gradient-to-br from-green-50 to-green-100 border-green-200 flex items-center justify-between">
          <div>
            <p class="text-sm text-green-700 mb-1">Configured</p>
            <p class="text-3xl font-bold text-green-900">{{ configuredCount() }}</p>
            <p class="text-xs text-green-700 mt-1">{{ completionPct() }}% Complete</p>
          </div>
          <svg class="w-12 h-12 text-green-600 opacity-50" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
            <polyline points="22 4 12 14.01 9 11.01" />
          </svg>
        </div>

        <div class="rounded-xl border p-6 bg-gradient-to-br from-orange-50 to-orange-100 border-orange-200 flex items-center justify-between">
          <div>
            <p class="text-sm text-orange-700 mb-1">Pending Setup</p>
            <p class="text-3xl font-bold text-orange-900">{{ pendingCount() }}</p>
            <p class="text-xs text-orange-700 mt-1">Action Required</p>
          </div>
          <svg class="w-12 h-12 text-orange-600 opacity-50" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="12" cy="12" r="10" />
            <line x1="12" y1="8" x2="12" y2="12" />
            <line x1="12" y1="16" x2="12.01" y2="16" />
          </svg>
        </div>

        <div class="rounded-xl border p-6 bg-gradient-to-br from-purple-50 to-purple-100 border-purple-200 flex items-center justify-between">
          <div>
            <p class="text-sm text-purple-700 mb-1">Setup Modules</p>
            <p class="text-3xl font-bold text-purple-900">{{ modules().length }}</p>
            <p class="text-xs text-purple-700 mt-1">{{ categories().length - 1 }} Functional Areas</p>
          </div>
          <svg class="w-12 h-12 text-purple-600 opacity-50" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <ellipse cx="12" cy="5" rx="9" ry="3" />
            <path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3" />
            <path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5" />
          </svg>
        </div>
      </div>

      <!-- Category Filter Tabs -->
      <div class="flex items-center gap-2 overflow-x-auto pb-2">
        @for (cat of categories(); track cat.id) {
          <button
            type="button"
            (click)="selectedCategory.set(cat.id)"
            class="flex items-center gap-2 px-4 py-2 rounded-lg border-2 text-sm font-medium whitespace-nowrap transition-all cursor-pointer"
            [ngClass]="
              selectedCategory() === cat.id
                ? 'bg-blue-600 text-white border-blue-600 shadow-md'
                : 'bg-white text-gray-700 border-gray-200 hover:border-blue-300'
            "
          >
            <span>{{ cat.name }}</span>
            <span
              class="px-2 py-0.5 rounded-full text-xs font-bold"
              [ngClass]="selectedCategory() === cat.id ? 'bg-white text-blue-600' : 'bg-gray-100 text-gray-700'"
            >
              {{ cat.count }}
            </span>
          </button>
        }
      </div>

      <!-- Search Input -->
      <div class="relative">
        <svg class="w-5 h-5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <circle cx="11" cy="11" r="8" />
          <line x1="21" y1="21" x2="16.65" y2="16.65" />
        </svg>
        <input
          type="text"
          [(ngModel)]="searchQuery"
          (ngModelChange)="searchSignal.set($event)"
          placeholder="Search setup modules..."
          class="w-full pl-10 pr-4 h-12 rounded-xl border border-gray-300 bg-white text-sm focus:outline-none focus:border-blue-500"
        />
      </div>

      <!-- Setup Modules Grid -->
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        @for (mod of filteredModules(); track mod.key) {
          <div
            class="bg-white rounded-xl p-5 border-2 hover:shadow-lg transition-all cursor-pointer group"
            [ngClass]="mod.borderClass"
            (click)="openModule(mod)"
          >
            <div class="flex items-start gap-4">
              <div class="w-12 h-12 rounded-lg flex items-center justify-center shrink-0" [ngClass]="mod.colorClass">
                <svg class="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <circle cx="12" cy="12" r="3" />
                  <path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M4.93 19.07l1.41-1.41m11.32-11.32 1.41-1.41" />
                </svg>
              </div>
              <div class="flex-1 min-w-0">
                <div class="flex items-start justify-between gap-2 mb-2">
                  <h3 class="font-semibold text-gray-900 group-hover:text-blue-600 transition-colors">
                    {{ mod.title }}
                  </h3>
                  @if (mod.status === 'configured') {
                    <span class="text-green-600 font-bold text-sm">✓</span>
                  } @else {
                    <span class="text-orange-600 font-bold text-sm">!</span>
                  }
                </div>
                <p class="text-sm text-gray-600 mb-3">{{ mod.description }}</p>
                <div class="flex items-center justify-between">
                  <span class="px-2 py-0.5 rounded border border-gray-200 text-xs text-gray-600">
                    {{ mod.itemsCount > 0 ? mod.itemsCount + ' configured' : '0 items — Setup Required' }}
                  </span>
                  <span class="text-xs font-semibold text-blue-600 group-hover:underline">Open →</span>
                </div>
              </div>
            </div>
          </div>
        }
      </div>
    </div>
  `,
})
export class FunctionalSetupComponent implements OnInit {
  private http = inject(HttpClient);
  private router = inject(Router);

  readonly selectedCategory = signal<string>('all');
  readonly searchSignal = signal<string>('');
  searchQuery = '';

  readonly counts = signal<Record<string, number>>({});

  readonly modules = computed<FunctionalModuleCard[]>(() => {
    const c = this.counts();
    const mk = (
      key: string,
      category: string,
      title: string,
      description: string,
      colorClass: string,
      borderClass: string,
      route: string,
    ): FunctionalModuleCard => {
      const itemsCount = c[key] ?? 0;
      return {
        key,
        category,
        title,
        description,
        colorClass,
        borderClass,
        route,
        status: itemsCount > 0 ? 'configured' : 'pending',
        itemsCount,
      };
    };

    return [
      mk(
        'schemes',
        'product',
        'Gold Loan Products & Schemes',
        'Interest slabs, LTV caps, tenure, bullet/EMI repayment & gold purity rules',
        'bg-green-100 text-green-700',
        'border-green-200',
        '/admin-console/products',
      ),
      mk(
        'goldRates',
        'gold',
        'Daily Gold Rate Master (18K / 20K / 22K / 24K)',
        'Publish live per-gram gold valuation rates and margin guardrails',
        'bg-amber-100 text-amber-700',
        'border-amber-200',
        '/admin-console/gold-rates',
      ),
      mk(
        'fees',
        'product',
        'Fees, Interest Adjustments & Penal Charges',
        'Processing fees, valuation charges, discounts/adders, foreclosure & overdue penal rates',
        'bg-rose-100 text-rose-700',
        'border-rose-200',
        '/admin-console/fees-charges',
      ),
      mk(
        'calendars',
        'operations',
        'Holiday Calendar & Working Hours',
        'Configure corporate/state/RBI bank holidays, branch working hours & weekend rules',
        'bg-purple-100 text-purple-700',
        'border-purple-200',
        '/admin-console/holiday-calendar',
      ),
      mk(
        'workflows',
        'operations',
        'Workflows, Stages & Approval Matrix',
        'Configure Gold Loan maker-checker stages and amount-based approval slabs',
        'bg-sky-100 text-sky-700',
        'border-sky-200',
        '/admin-console/workflows',
      ),
      mk(
        'ltv',
        'gold',
        'RBI LTV Ratio & Purity Guardrails',
        'Configure RBI LTV ceiling, ornament weight haircut & XRF/touchstone assay norms',
        'bg-yellow-100 text-yellow-700',
        'border-yellow-200',
        '/loan-configuration/ltv',
      ),
      mk(
        'kycDocs',
        'compliance',
        'Customer & Pledge KYC Document Rules',
        'Mandatory Aadhaar/PAN/CKYC documents & pledge verification rules',
        'bg-indigo-100 text-indigo-700',
        'border-indigo-200',
        '/loan-configuration/documents',
      ),
      mk(
        'recovery',
        'operations',
        'Delinquency, Auction & Recovery Rules',
        'DPD buckets, escalation SLAs, demand notices & gold auction workflows',
        'bg-orange-100 text-orange-700',
        'border-orange-200',
        '/collection-recovery-dashboard',
      ),
      mk(
        'commTemplates',
        'communication',
        'Communication Templates (SMS / WhatsApp / Email)',
        'OTP, sanction notice, EMI reminder & auction notice templates',
        'bg-teal-100 text-teal-700',
        'border-teal-200',
        '/admin-console/communication-templates',
      ),
      mk(
        'docTemplates',
        'communication',
        'Document & Agreement Templates',
        'RBI Key Fact Statement (KFS), Sanction Letter & Gold Pledge Receipts',
        'bg-cyan-100 text-cyan-700',
        'border-cyan-200',
        '/admin-console/document-templates',
      ),
      mk(
        'integrations',
        'compliance',
        'KYC, Bureau & Payment Integrations',
        'Aadhaar eKYC, PAN validation, CIBIL bureau, UPI/IMPS & SMS gateway config',
        'bg-slate-100 text-slate-700',
        'border-slate-200',
        '/admin-console/integration-setup',
      ),
      mk(
        'authPolicies',
        'compliance',
        'Authentication, MFA & Session Policies',
        'Password expiry, TOTP 2FA enforcement, session timeout & IP allowlisting',
        'bg-red-100 text-red-700',
        'border-red-200',
        '/admin-console/authentication-policies',
      ),
    ];
  });

  readonly categories = computed(() => {
    const all = this.modules();
    const countCat = (cat: string) => all.filter((m) => m.category === cat).length;
    return [
      { id: 'all', name: 'All Modules', count: all.length },
      { id: 'product', name: 'Products, Schemes & Fees', count: countCat('product') },
      { id: 'gold', name: 'Gold Rates & LTV', count: countCat('gold') },
      { id: 'operations', name: 'Workflows, Calendars & Recovery', count: countCat('operations') },
      { id: 'communication', name: 'Templates', count: countCat('communication') },
      { id: 'compliance', name: 'KYC, Integrations & Security', count: countCat('compliance') },
    ];
  });

  readonly configuredCount = computed(() => this.modules().filter((m) => m.status === 'configured').length);
  readonly pendingCount = computed(() => this.modules().filter((m) => m.status === 'pending').length);
  readonly completionPct = computed(() => {
    const total = this.modules().length;
    return total > 0 ? Math.round((this.configuredCount() / total) * 100) : 0;
  });

  readonly filteredModules = computed(() => {
    const cat = this.selectedCategory();
    const q = this.searchSignal().trim().toLowerCase();
    return this.modules().filter((m) => {
      const catOk = cat === 'all' || m.category === cat;
      const qOk = !q || m.title.toLowerCase().includes(q) || m.description.toLowerCase().includes(q);
      return catOk && qOk;
    });
  });

  private api(path: string): string {
    return `${getAppEnv().apiBaseUrl}${path}`;
  }

  ngOnInit(): void {
    this.loadLiveCounts();
  }

  loadLiveCounts(): void {
    forkJoin({
      profile: this.http.get<any>(this.api(API_ENDPOINTS.TENANT_ADMIN.PROFILE)).pipe(catchError(() => of(null))),
      branches: this.http.get<any>(this.api(API_ENDPOINTS.BRANCHES.BASE)).pipe(catchError(() => of(null))),
      calendars: this.http.get<any>(this.api(API_ENDPOINTS.ADMIN_SETUP.CALENDARS)).pipe(catchError(() => of(null))),
      members: this.http.get<any>(this.api(API_ENDPOINTS.MEMBERS.BASE)).pipe(catchError(() => of(null))),
      roles: this.http.get<any>(this.api(API_ENDPOINTS.ROLES.BASE)).pipe(catchError(() => of(null))),
      hierarchy: this.http.get<any>(this.api(API_ENDPOINTS.ADMIN_SETUP.EMPLOYEE_HIERARCHY)).pipe(catchError(() => of(null))),
      schemes: this.http.get<any>(this.api(API_ENDPOINTS.LOAN_SCHEMES.BASE)).pipe(catchError(() => of(null))),
      goldRates: this.http.get<any>(this.api(API_ENDPOINTS.GOLD_RATES.BASE)).pipe(catchError(() => of(null))),
      fees: this.http.get<any>(this.api(API_ENDPOINTS.ADMIN_SETUP.FEES_CHARGES)).pipe(catchError(() => of(null))),
      workflows: this.http.get<any>(this.api(API_ENDPOINTS.WORKFLOW.DEFINITIONS)).pipe(catchError(() => of(null))),
      commTemplates: this.http.get<any>(this.api(API_ENDPOINTS.ADMIN_SETUP.COMMUNICATION_TEMPLATES)).pipe(catchError(() => of(null))),
      integrations: this.http.get<any>(this.api(API_ENDPOINTS.ADMIN_SETUP.INTEGRATIONS)).pipe(catchError(() => of(null))),
      authPolicies: this.http.get<any>(this.api(API_ENDPOINTS.ADMIN_SETUP.AUTH_POLICIES)).pipe(catchError(() => of(null))),
    }).subscribe((res) => {
      const branches = res.branches?.branches ?? res.branches?.items ?? [];
      const calendars = res.calendars?.calendars ?? [];
      const members = res.members?.members ?? res.members?.items ?? [];
      const roles = res.roles?.roles ?? res.roles?.items ?? [];
      const hierarchy = res.hierarchy?.hierarchy ?? [];
      const schemes = res.schemes?.schemes ?? res.schemes?.items ?? [];
      const goldRates = res.goldRates?.rates ?? res.goldRates?.items ?? [];
      const fees = res.fees?.fees ?? [];
      const workflows = res.workflows?.definitions ?? res.workflows?.workflows ?? [];
      const commTemplates = res.commTemplates?.templates ?? [];
      const integrations = res.integrations?.integrations ?? [];
      const hasAuthPolicy = res.authPolicies?.policies ? 1 : 0;

      this.counts.set({
        organization: res.profile?.tenant ? 1 : 0,
        branches: Array.isArray(branches) ? branches.length : 0,
        calendars: Array.isArray(calendars) ? calendars.length : 0,
        users: Array.isArray(members) ? members.length : 0,
        roles: Array.isArray(roles) ? roles.length : 0,
        hierarchy: Array.isArray(hierarchy) ? hierarchy.length : 0,
        schemes: Array.isArray(schemes) ? schemes.length : 0,
        goldRates: Array.isArray(goldRates) ? goldRates.length : 0,
        fees: Array.isArray(fees) ? fees.length : 0,
        workflows: Array.isArray(workflows) ? workflows.length : 0,
        commTemplates: Array.isArray(commTemplates) ? commTemplates.length : 0,
        docTemplates: 0,
        integrations: Array.isArray(integrations) ? integrations.length : 0,
        authPolicies: hasAuthPolicy,
      });
    });
  }

  openModule(mod: FunctionalModuleCard): void {
    this.router.navigate([mod.route]);
  }

  goBack(): void {
    this.router.navigate(['/admin-console']);
  }
}
