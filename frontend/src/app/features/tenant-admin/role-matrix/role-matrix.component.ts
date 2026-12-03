import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { catchError, forkJoin, of } from 'rxjs';
import { API_ENDPOINTS } from '../../../core/api/api.config';
import { AuthService } from '../../../core/auth/auth.service';
import { getAppEnv } from '../../../core/config/app-env';
import { ToastService } from '../../../shared/services/toast.service';

interface PagePermRow {
  pageRoute: string;
  pageLabel: string;
  canView: boolean;
  canCreate: boolean;
  canUpdate: boolean;
  canDelete: boolean;
}

@Component({
  selector: 'app-role-matrix',
  standalone: true,
  imports: [CommonModule, FormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="p-6 space-y-6 bg-gray-50 min-h-screen font-sans">
      <!-- Header -->
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <button
            type="button"
            (click)="goBack()"
            class="text-xs font-semibold text-gray-600 hover:text-gray-900 mb-2 inline-flex items-center gap-1 cursor-pointer"
          >
            ← Back to Admin Console
          </button>
          <h1 class="text-2xl font-bold text-gray-900">Roles, Responsibilities &amp; Page CRUD Permissions</h1>
          <p class="text-sm text-gray-600">Define roles, responsibilities, and per-page View / Create / Update / Delete access</p>
        </div>
        <button
          type="button"
          (click)="savePageMatrix()"
          class="px-4 py-2 rounded-lg bg-purple-600 hover:bg-purple-700 text-white text-sm font-semibold cursor-pointer"
        >
          Save Page CRUD Matrix
        </button>
      </div>

      <!-- Create Role & Responsibility Row -->
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div class="bg-white border border-gray-200 rounded-xl p-5 space-y-3">
          <h3 class="font-bold text-sm text-gray-900">Create New Role</h3>
          <div class="flex gap-2">
            <input type="text" [(ngModel)]="newRoleCode" placeholder="Role Code (e.g. SENIOR_CHECKER)" class="flex-1 px-3 py-2 rounded-lg border border-gray-300 text-xs font-mono" />
            <input type="text" [(ngModel)]="newRoleName" placeholder="Display Name" class="flex-1 px-3 py-2 rounded-lg border border-gray-300 text-xs" />
            <button type="button" (click)="createRole()" class="px-4 py-2 rounded-lg bg-slate-900 text-white text-xs font-semibold cursor-pointer">
              + Role
            </button>
          </div>
        </div>

        <div class="bg-white border border-gray-200 rounded-xl p-5 space-y-3">
          <h3 class="font-bold text-sm text-gray-900">Create New Responsibility</h3>
          <div class="flex gap-2">
            <input type="text" [(ngModel)]="newRespCode" placeholder="Code (e.g. VAULT_AUDITOR)" class="flex-1 px-3 py-2 rounded-lg border border-gray-300 text-xs font-mono" />
            <input type="text" [(ngModel)]="newRespName" placeholder="Display Name" class="flex-1 px-3 py-2 rounded-lg border border-gray-300 text-xs" />
            <button type="button" (click)="createResponsibility()" class="px-4 py-2 rounded-lg bg-indigo-600 text-white text-xs font-semibold cursor-pointer">
              + Responsibility
            </button>
          </div>
        </div>
      </div>

      <!-- Active Role & Responsibility Selector -->
      <div class="bg-white border border-gray-200 rounded-xl p-5 flex flex-wrap gap-4 items-center">
        <div>
          <label class="text-xs font-semibold text-gray-600 block mb-1">Select Role to Configure</label>
          <select
            [(ngModel)]="selectedRole"
            (ngModelChange)="loadMatrixForRole($event)"
            class="px-3.5 py-2 rounded-lg border border-gray-300 text-xs font-semibold min-w-[240px]"
          >
            @for (r of roles(); track r.code) {
              <option [value]="r.code">{{ r.code }} — {{ r.name }}</option>
            }
          </select>
        </div>
        <div>
          <label class="text-xs font-semibold text-gray-600 block mb-1">Linked Responsibility</label>
          <select [(ngModel)]="selectedResponsibility" class="px-3.5 py-2 rounded-lg border border-gray-300 text-xs font-semibold min-w-[220px]">
            <option value="ADMIN_CONSOLE">ADMIN_CONSOLE</option>
            @for (resp of responsibilities(); track resp.code) {
              <option [value]="resp.code">{{ resp.code }} — {{ resp.name }}</option>
            }
          </select>
        </div>
      </div>

      <!-- Per-Page CRUD Matrix Table -->
      <div class="bg-white border border-gray-200 rounded-xl overflow-hidden">
        <table class="w-full text-left border-collapse text-xs">
          <thead>
            <tr class="border-b border-gray-200 bg-gray-50 text-gray-600 font-semibold">
              <th class="py-3.5 px-4">Application Page</th>
              <th class="py-3.5 px-4">Route</th>
              <th class="py-3.5 px-4 text-center">View</th>
              <th class="py-3.5 px-4 text-center">Create</th>
              <th class="py-3.5 px-4 text-center">Update</th>
              <th class="py-3.5 px-4 text-center">Delete</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-gray-100">
            @for (row of pageRows(); track row.pageRoute) {
              <tr class="hover:bg-gray-50/70">
                <td class="py-3 px-4 font-semibold text-gray-900">{{ row.pageLabel }}</td>
                <td class="py-3 px-4 font-mono text-gray-500">{{ row.pageRoute }}</td>
                <td class="py-3 px-4 text-center"><input type="checkbox" [(ngModel)]="row.canView" class="w-4 h-4 accent-purple-600" /></td>
                <td class="py-3 px-4 text-center"><input type="checkbox" [(ngModel)]="row.canCreate" class="w-4 h-4 accent-purple-600" /></td>
                <td class="py-3 px-4 text-center"><input type="checkbox" [(ngModel)]="row.canUpdate" class="w-4 h-4 accent-purple-600" /></td>
                <td class="py-3 px-4 text-center"><input type="checkbox" [(ngModel)]="row.canDelete" class="w-4 h-4 accent-purple-600" /></td>
              </tr>
            }
          </tbody>
        </table>
      </div>

      <!-- Unified User x Role x Responsibility x Page x Functionality x Financial Year Matrix -->
      <div class="bg-white border border-gray-200 rounded-xl overflow-hidden">
        <div class="p-4 border-b border-gray-100 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 class="font-bold text-sm text-gray-900">Effective User Access Matrix (Role × Responsibility × Page × Functionality × FY)</h3>
            <p class="text-xs text-gray-500">Synchronized in PostgreSQL (user_role_responsibility_access) for all users in this tenant</p>
          </div>
          <button
            type="button"
            (click)="syncAndLoadUserMatrix()"
            class="px-3 py-1.5 rounded-lg border border-indigo-200 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-semibold cursor-pointer"
          >
            ↻ Sync &amp; Refresh Matrix
          </button>
        </div>
        <div class="overflow-x-auto max-h-96">
          <table class="w-full text-left border-collapse text-xs">
            <thead>
              <tr class="border-b border-gray-200 bg-gray-50 text-gray-500 font-semibold">
                <th class="py-2.5 px-3">User</th>
                <th class="py-2.5 px-3">Role</th>
                <th class="py-2.5 px-3">Responsibility</th>
                <th class="py-2.5 px-3">Financial Year</th>
                <th class="py-2.5 px-3">Page</th>
                <th class="py-2.5 px-3">Functionality</th>
                <th class="py-2.5 px-3 text-center">V / C / U / D</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-gray-100">
              @for (e of userAccessEntries(); track e['id'] || $index) {
                <tr class="hover:bg-gray-50">
                  <td class="py-2 px-3 font-semibold text-gray-900">{{ e['displayName'] || e['username'] }}</td>
                  <td class="py-2 px-3 font-mono text-indigo-700">{{ e['roleCode'] }}</td>
                  <td class="py-2 px-3 font-mono text-purple-700">{{ e['responsibilityCode'] }}</td>
                  <td class="py-2 px-3 font-mono text-gray-600">{{ e['financialYearCode'] }}</td>
                  <td class="py-2 px-3 text-gray-700">{{ e['pageLabel'] }}</td>
                  <td class="py-2 px-3 font-mono text-gray-500">{{ e['functionalityCode'] }}</td>
                  <td class="py-2 px-3 text-center font-mono">
                    {{ e['canView'] ? 'V' : '-' }} /
                    {{ e['canCreate'] ? 'C' : '-' }} /
                    {{ e['canUpdate'] ? 'U' : '-' }} /
                    {{ e['canDelete'] ? 'D' : '-' }}
                  </td>
                </tr>
              } @empty {
                <tr>
                  <td colspan="7" class="py-6 text-center text-gray-400">No user access matrix entries synchronized yet.</td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `,
})
export class RoleMatrixComponent implements OnInit {
  private http = inject(HttpClient);
  private router = inject(Router);
  private toast = inject(ToastService);
  private auth = inject(AuthService);

  selectedRole = '';
  selectedResponsibility = 'ADMIN_CONSOLE';
  newRoleCode = '';
  newRoleName = '';
  newRespCode = '';
  newRespName = '';

  readonly roles = signal<{ code: string; name: string }[]>([]);

  readonly responsibilities = signal<{ code: string; name: string }[]>([]);

  readonly platformPages = signal<PagePermRow[]>([]);

  readonly pageRows = signal<PagePermRow[]>([]);

  readonly userAccessEntries = signal<Record<string, any>[]>([]);

  private api(path: string): string {
    return `${getAppEnv().apiBaseUrl}${path}`;
  }

  ngOnInit(): void {
    forkJoin({
      roles: this.http.get<any>(this.api(API_ENDPOINTS.ROLES.BASE)).pipe(catchError(() => of(null))),
      resps: this.http.get<any>(this.api(API_ENDPOINTS.TENANT_ADMIN.RESPONSIBILITIES)).pipe(catchError(() => of(null))),
      pages: this.http.get<any>(this.api(API_ENDPOINTS.ADMIN_SETUP.PLATFORM_PAGES)).pipe(catchError(() => of(null))),
      userMatrix: this.http.get<any>(this.api(API_ENDPOINTS.ADMIN_SETUP.USER_ACCESS_MATRIX)).pipe(catchError(() => of(null))),
    }).subscribe(({ roles, resps, pages, userMatrix }) => {
      const pageList: any[] = pages?.pages ?? [];
      this.platformPages.set(
        pageList.map((p) => ({
          pageRoute: String(p.pageRoute),
          pageLabel: String(p.pageLabel),
          canView: false,
          canCreate: false,
          canUpdate: false,
          canDelete: false,
        })),
      );
      const roleList: any[] = roles?.roles ?? roles?.items ?? [];
      if (roleList.length > 0) {
        this.roles.set(roleList.map((r) => ({ code: String(r.role_code || r.code), name: String(r.display_name || r.role_code) })));
        this.selectedRole = this.roles()[0].code;
      }
      const respList: any[] = resps?.responsibilities ?? [];
      if (respList.length > 0) {
        this.responsibilities.set(respList.map((r) => ({ code: String(r.responsibility_code), name: String(r.display_name) })));
      }
      if (Array.isArray(userMatrix?.entries)) {
        this.userAccessEntries.set(userMatrix.entries);
      }
      if (this.selectedRole) {
        this.loadMatrixForRole(this.selectedRole);
      }
    });
  }

  syncAndLoadUserMatrix(): void {
    this.http
      .post<any>(this.api(API_ENDPOINTS.ADMIN_SETUP.SYNC_USER_ACCESS_MATRIX), {})
      .pipe(catchError(() => of(null)))
      .subscribe(() => {
        this.http
          .get<any>(this.api(API_ENDPOINTS.ADMIN_SETUP.USER_ACCESS_MATRIX))
          .pipe(catchError(() => of(null)))
          .subscribe((res) => {
            if (Array.isArray(res?.entries)) {
              this.userAccessEntries.set(res.entries);
              this.toast.success('User access matrix synchronized');
            }
          });
      });
  }

  private readonly defaultRespByRole: Record<string, string> = {
    TENANT_ADMIN: 'ADMIN_CONSOLE',
    TENANT_SUPER_ADMIN: 'ADMIN_CONSOLE',
    TENANT_SUPERUSER: 'ADMIN_CONSOLE',
    BRANCH_MANAGER: 'BRANCH_MANAGER',
    CASHIER: 'BRANCH_MANAGER',
    MAKER: 'ORIGINATION',
    LOAN_OFFICER: 'ORIGINATION',
    GOLD_APPRAISER: 'GOLD_APPRAISAL',
    CHECKER: 'SANCTION_APPROVAL',
    RECOVERY_MANAGER: 'COLLECTIONS',
    RECOVERY_OFFICER: 'COLLECTIONS',
    COMPLIANCE_OFFICER: 'COMPLIANCE_AUDIT',
    INTERNAL_AUDITOR: 'COMPLIANCE_AUDIT',
  };

  loadMatrixForRole(roleCode: string): void {
    const isTenantAdmin = roleCode === 'TENANT_ADMIN' || roleCode === 'TENANT_SUPER_ADMIN';
    this.http
      .get<any>(this.api(API_ENDPOINTS.ADMIN_SETUP.ROLE_PAGE_MATRIX), { params: { roleCode } })
      .pipe(catchError(() => of(null)))
      .subscribe((res) => {
        const saved: any[] = res?.matrix ?? [];
        if (saved.length > 0 && saved[0]?.responsibilityCode) {
          this.selectedResponsibility = String(saved[0].responsibilityCode);
        } else if (this.defaultRespByRole[roleCode]) {
          this.selectedResponsibility = this.defaultRespByRole[roleCode];
        }
        this.pageRows.set(
          this.platformPages().map((def) => {
            const match = saved.find((s) => s.pageRoute === def.pageRoute);
            if (match) return { ...match };
            return isTenantAdmin
              ? { ...def, canView: true, canCreate: true, canUpdate: true, canDelete: true }
              : { ...def };
          }),
        );
      });
  }

  createRole(): void {
    if (!this.newRoleCode.trim() || !this.newRoleName.trim()) return;
    const code = this.newRoleCode.trim().toUpperCase();
    const name = this.newRoleName.trim();
    this.http
      .post<any>(this.api(API_ENDPOINTS.ROLES.BASE), {
        role_code: code,
        display_name: name,
      })
      .subscribe({
        next: () => {
          this.toast.success('Role created');
          this.roles.update((r) => [...r, { code, name }]);
          this.newRoleCode = '';
          this.newRoleName = '';
          this.selectedRole = code;
          this.loadMatrixForRole(code);
        },
        error: () => this.toast.error('Failed to create role'),
      });
  }

  createResponsibility(): void {
    if (!this.newRespCode.trim() || !this.newRespName.trim()) return;
    this.http
      .post<any>(this.api(API_ENDPOINTS.TENANT_ADMIN.RESPONSIBILITIES), {
        responsibility_code: this.newRespCode.trim().toUpperCase(),
        display_name: this.newRespName.trim(),
        module: 'GOLD_LOAN',
      })
      .subscribe({
        next: () => {
          this.toast.success('Responsibility created');
          this.responsibilities.update((r) => [...r, { code: this.newRespCode.trim().toUpperCase(), name: this.newRespName.trim() }]);
          this.newRespCode = '';
          this.newRespName = '';
        },
        error: () => this.toast.error('Failed to create responsibility'),
      });
  }

  savePageMatrix(): void {
    this.http
      .put<any>(this.api(API_ENDPOINTS.ADMIN_SETUP.ROLE_PAGE_MATRIX), {
        roleCode: this.selectedRole,
        responsibilityCode: this.selectedResponsibility,
        pages: this.pageRows(),
      })
      .subscribe({
        next: () => {
          this.toast.success(`Page CRUD permissions saved for ${this.selectedRole}`);
          void this.auth.refreshIdentity();
          this.http
            .get<any>(this.api(API_ENDPOINTS.ADMIN_SETUP.USER_ACCESS_MATRIX))
            .pipe(catchError(() => of(null)))
            .subscribe((m) => {
              if (Array.isArray(m?.entries)) this.userAccessEntries.set(m.entries);
            });
        },
        error: () => this.toast.error('Failed to save permissions matrix'),
      });
  }

  goBack(): void {
    this.router.navigate(['/admin-console']);
  }
}

