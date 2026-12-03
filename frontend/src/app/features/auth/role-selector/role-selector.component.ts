import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, OnInit, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../../core/auth/auth.service';

interface ResponsibilityOption {
  code: string;
  label: string;
  description: string;
  route: string;
  badgeColor: string;
  iconBg: string;
}

@Component({
  selector: 'app-role-selector',
  standalone: true,
  imports: [CommonModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/40 to-indigo-50/60 flex items-center justify-center p-4 font-sans">
      <div class="w-full max-w-3xl bg-white rounded-2xl shadow-xl border border-gray-200/80 p-8 sm:p-10 space-y-7">
        <!-- Header Icon & Welcome -->
        <div class="text-center space-y-2">
          <div class="w-14 h-14 mx-auto rounded-full bg-indigo-600 text-white flex items-center justify-center shadow-md">
            <svg class="w-7 h-7" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
              <circle cx="9" cy="7" r="4" />
              <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
              <path d="M16 3.13a4 4 0 0 1 0 7.75" />
            </svg>
          </div>
          <h1 class="text-2xl sm:text-3xl font-bold text-gray-900">
            Welcome, {{ displayName() }}!
          </h1>
          <p class="text-sm text-gray-600">
            You have multiple roles &amp; responsibilities. Please select how you'd like to proceed:
          </p>
        </div>

        <!-- Responsibility Cards -->
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          @for (item of options(); track item.code) {
            <button
              type="button"
              (click)="selectedCode.set(item.code)"
              class="text-left p-5 rounded-xl border-2 transition-all cursor-pointer flex items-start gap-4"
              [ngClass]="
                selectedCode() === item.code
                  ? 'border-blue-600 bg-blue-50/30 shadow-md ring-2 ring-blue-500/20'
                  : 'border-gray-200 bg-white hover:border-blue-300 hover:shadow-xs'
              "
            >
              <div class="w-11 h-11 rounded-xl flex items-center justify-center shrink-0 text-white" [ngClass]="item.iconBg">
                @if (item.code === 'ADMIN_CONSOLE') {
                  <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                  </svg>
                } @else {
                  <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <rect x="4" y="2" width="16" height="20" rx="2" />
                    <path d="M9 22v-4h6v4" />
                  </svg>
                }
              </div>
              <div class="flex-1 min-w-0">
                <div class="flex items-center gap-2 flex-wrap">
                  <span class="font-bold text-gray-900 text-base">{{ item.label }}</span>
                  @if (selectedCode() === item.code) {
                    <span class="px-2 py-0.5 rounded-md bg-blue-600 text-white text-[11px] font-semibold">
                      Selected
                    </span>
                  }
                </div>
                <p class="text-xs text-gray-500 mt-1 leading-relaxed">{{ item.description }}</p>
              </div>
            </button>
          }
        </div>

        <!-- User Metadata Summary Box -->
        <div class="bg-gray-50 border border-gray-200/80 rounded-xl p-4 grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
          <div>
            <p class="text-gray-500">Employee ID</p>
            <p class="font-bold text-gray-900 mt-0.5">{{ username() }}</p>
          </div>
          <div>
            <p class="text-gray-500">Tenant / Organization</p>
            <p class="font-bold text-gray-900 mt-0.5 truncate">{{ tenantName() }}</p>
          </div>
          <div>
            <p class="text-gray-500">Attached Roles</p>
            <p class="font-bold text-gray-900 mt-0.5 truncate">{{ rolesSummary() }}</p>
          </div>
          <div>
            <p class="text-gray-500">Selected Workspace</p>
            <p class="font-bold text-indigo-700 mt-0.5 truncate">{{ selectedOption()?.label || 'Select...' }}</p>
          </div>
        </div>

        <!-- Continue CTA -->
        <button
          type="button"
          [disabled]="!selectedOption()"
          (click)="proceed()"
          class="w-full py-3.5 px-6 rounded-xl font-bold text-sm text-white transition-all cursor-pointer disabled:opacity-50"
          [ngClass]="
            selectedOption()
              ? 'bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 shadow-md'
              : 'bg-indigo-300'
          "
        >
          Continue as {{ selectedOption()?.label || '...' }}
        </button>
      </div>
    </div>
  `,
})
export class RoleSelectorComponent implements OnInit {
  private auth = inject(AuthService);
  private router = inject(Router);

  readonly displayName = computed(
    () => this.auth.session()?.displayName || this.auth.session()?.username || 'User',
  );
  readonly username = computed(() => (this.auth.session()?.username || 'USER').toUpperCase());
  readonly tenantName = computed(() => this.auth.session()?.tenantName || 'NBFC Head Office');
  readonly rolesSummary = computed(() => (this.auth.session()?.roles || ['USER']).join(', '));

  readonly selectedCode = signal<string>('');
  readonly options = signal<ResponsibilityOption[]>([]);

  readonly selectedOption = computed(() =>
    this.options().find((o) => o.code === this.selectedCode()) || null,
  );

  private readonly catalog: Record<string, ResponsibilityOption> = {
    ADMIN_CONSOLE: {
      code: 'ADMIN_CONSOLE',
      label: 'Tenant Administration',
      description: 'Organization setup, branches, calendars, employees, users, roles, workflows & access toggles',
      route: '/admin-console',
      badgeColor: 'bg-red-100 text-red-700',
      iconBg: 'bg-red-600',
    },
    BRANCH_MANAGER: {
      code: 'BRANCH_MANAGER',
      label: 'Branch Manager',
      description: 'Manage branch operations, view all branch data, approve loans & schemes',
      route: '/dashboard',
      badgeColor: 'bg-blue-100 text-blue-700',
      iconBg: 'bg-blue-600',
    },
    MAKER: {
      code: 'MAKER',
      label: 'Loan Officer (Maker)',
      description: 'Customer onboarding, KYC verification & new gold loan application entry',
      route: '/maker/new-application',
      badgeColor: 'bg-emerald-100 text-emerald-700',
      iconBg: 'bg-emerald-600',
    },
    EVALUATOR: {
      code: 'EVALUATOR',
      label: 'Gold Appraiser (Evaluator)',
      description: 'Physical gold ornament assay, purity testing, valuation & vault custody',
      route: '/gold-appraiser/gold-appraiser-dashboard',
      badgeColor: 'bg-amber-100 text-amber-700',
      iconBg: 'bg-amber-600',
    },
    CHECKER: {
      code: 'CHECKER',
      label: 'Credit Approver (Checker)',
      description: 'Application verification work tray, collateral check & final loan sanction',
      route: '/application-management-dashboard',
      badgeColor: 'bg-purple-100 text-purple-700',
      iconBg: 'bg-purple-600',
    },
    RECOVERY_MANAGER: {
      code: 'RECOVERY_MANAGER',
      label: 'Recovery Manager',
      description: 'Delinquency supervision, escalated case resolution & officer performance',
      route: '/collection-recovery-dashboard',
      badgeColor: 'bg-orange-100 text-orange-700',
      iconBg: 'bg-orange-600',
    },
    RECOVERY_OFFICER: {
      code: 'RECOVERY_OFFICER',
      label: 'Recovery Officer',
      description: 'Field follow-ups, borrower calls, promise-to-pay & escalations',
      route: '/rec-officer-dashboard',
      badgeColor: 'bg-teal-100 text-teal-700',
      iconBg: 'bg-teal-600',
    },
  };

  ngOnInit(): void {
    if (this.auth.isPlatformAdmin()) {
      void this.router.navigateByUrl('/platform');
      return;
    }

    this.buildOptions();

    const s = this.auth.session();
    if (s && (!s.responsibilities?.length || !s.roles?.length)) {
      void this.auth.refreshIdentity().then(() => this.buildOptions()).catch(() => {});
    }
  }

  private buildOptions(): void {
    const session = this.auth.session();
    const assignedResps = session?.responsibilities || [];
    const matched: ResponsibilityOption[] = [];

    if (assignedResps.length > 0) {
      for (const r of assignedResps) {
        const code = String(r.responsibility_code || '').toUpperCase();
        if (!code) continue;
        if (this.catalog[code]) {
          matched.push({
            ...this.catalog[code],
            label: r.display_name || this.catalog[code].label,
          });
        } else {
          matched.push({
            code,
            label: r.display_name || code,
            description: `Module: ${r.module || 'GOLD_LOAN'} responsibility workspace`,
            route: code.includes('ADMIN') ? '/admin-console' : '/dashboard',
            badgeColor: 'bg-slate-100 text-slate-700',
            iconBg: 'bg-slate-700',
          });
        }
      }
    } else {
      const rawRoles = (session?.roles || []).map((r) => String(r).toUpperCase());
      const identityHint = `${session?.username || ''} ${session?.displayName || ''} ${session?.email || ''}`.toUpperCase();
      const isSuper =
        rawRoles.some(
          (r) => r.includes('SUPER') || r.includes('TENANT_ADMIN') || r.includes('SYSTEM_ADMIN') || r === 'ADMIN',
        ) ||
        identityHint.includes('SUPER');

      if (isSuper || rawRoles.length === 0) {
        // Default first-login / vanilla Tenant Superuser workspace is ALWAYS Tenant Administration
        matched.push(this.catalog['ADMIN_CONSOLE']);
      } else {
        if (rawRoles.some((r) => r.includes('BRANCH') || r.includes('MANAGER') || r.includes('PRODUCT'))) {
          matched.push(this.catalog['BRANCH_MANAGER']);
        }
        if (rawRoles.some((r) => r.includes('MAKER') || r.includes('LOAN_OFFICER'))) {
          matched.push(this.catalog['MAKER']);
        }
        if (rawRoles.some((r) => r.includes('APPRAIS') || r.includes('EVALUAT'))) {
          matched.push(this.catalog['EVALUATOR']);
        }
        if (rawRoles.some((r) => r.includes('CHECKER') || r.includes('APPROV'))) {
          matched.push(this.catalog['CHECKER']);
        }
        if (rawRoles.some((r) => r.includes('RECOVERY_MANAGER'))) {
          matched.push(this.catalog['RECOVERY_MANAGER']);
        }
        if (rawRoles.some((r) => r.includes('RECOVERY_OFFICER'))) {
          matched.push(this.catalog['RECOVERY_OFFICER']);
        }
        if (matched.length === 0) {
          matched.push(this.catalog['ADMIN_CONSOLE']);
        }
      }
    }

    this.options.set(matched);
    if (matched.length > 0) {
      this.selectedCode.set(matched[0].code);
    }
  }

  proceed(): void {
    const sel = this.selectedOption();
    if (!sel) return;
    this.auth.setActiveResponsibility(sel.code);
    this.router.navigateByUrl(sel.route);
  }
}

