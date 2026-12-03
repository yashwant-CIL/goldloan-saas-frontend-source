import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { catchError, forkJoin, of } from 'rxjs';
import { API_ENDPOINTS } from '../../../core/api/api.config';
import { getAppEnv } from '../../../core/config/app-env';
import { ToastService } from '../../../shared/services/toast.service';
import { EmployeeRegistrationComponent } from '../../../../features/staff-management/employee-registration/employee-registration.component';

interface MemberRow {
  id: string;
  name: string;
  empCode: string;
  email: string;
  mobile: string;
  branchName: string;
  roles: string[];
  status: string;
  mfaEnabled: boolean;
}

@Component({
  selector: 'app-admin-user-management',
  standalone: true,
  imports: [CommonModule, FormsModule, EmployeeRegistrationComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (showAddUserForm()) {
      <div class="bg-gray-50 min-h-screen">
        <div class="px-6 pt-4 md:px-8">
          <button
            type="button"
            (click)="closeAddUserForm()"
            class="text-xs font-semibold text-gray-600 hover:text-gray-900 inline-flex items-center gap-1 cursor-pointer"
          >
            ← Back to User Management
          </button>
        </div>
        <app-employee-registration
          [embedded]="true"
          (saved)="onUserCreated()"
          (cancelled)="closeAddUserForm()"
        />
      </div>
    } @else {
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
          <h1 class="text-2xl font-bold text-gray-900">User Management</h1>
          <p class="text-sm text-gray-600">Manage users, roles, and access permissions</p>
        </div>
        <div class="flex flex-wrap items-center gap-2">
          <button
            type="button"
            (click)="goTo('/admin-console/roles')"
            class="px-4 py-2 rounded-lg bg-white border border-gray-300 text-xs font-semibold text-gray-700 hover:bg-gray-50 cursor-pointer"
          >
            🛡 Roles &amp; Responsibilities
          </button>
          <button
            type="button"
            (click)="exportUsersCsv()"
            class="px-4 py-2 rounded-lg bg-white border border-gray-300 text-xs font-semibold text-gray-700 hover:bg-gray-50 cursor-pointer"
          >
            ↓ Export
          </button>
          <!-- Previous + Add User modal trigger:
          <button
            type="button"
            (click)="showAddModal.set(true)"
            class="px-4 py-2 rounded-lg bg-slate-900 hover:bg-blue-600 text-white text-xs font-semibold cursor-pointer"
          >
            + Add User
          </button> -->
          <!-- New + Add User trigger opening EmployeeRegistrationComponent: -->
          <button
            type="button"
            (click)="openAddUserForm()"
            class="px-4 py-2 rounded-lg bg-slate-900 hover:bg-blue-600 text-white text-xs font-semibold cursor-pointer"
          >
            + Add User
          </button>
        </div>
      </div>

      <!-- 4 KPI Cards -->
      <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div class="bg-white border border-gray-200 rounded-xl p-5 flex items-center gap-4">
          <div class="w-11 h-11 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center font-bold">👥</div>
          <div>
            <p class="text-xs text-gray-500">Total Users</p>
            <p class="text-2xl font-bold text-gray-900">{{ members().length }}</p>
          </div>
        </div>
        <div class="bg-white border border-gray-200 rounded-xl p-5 flex items-center gap-4">
          <div class="w-11 h-11 rounded-lg bg-green-50 text-green-600 flex items-center justify-center font-bold">✓</div>
          <div>
            <p class="text-xs text-gray-500">Active</p>
            <p class="text-2xl font-bold text-gray-900">{{ activeCount() }}</p>
          </div>
        </div>
        <div class="bg-white border border-gray-200 rounded-xl p-5 flex items-center gap-4">
          <div class="w-11 h-11 rounded-lg bg-yellow-50 text-yellow-600 flex items-center justify-center font-bold">◷</div>
          <div>
            <p class="text-xs text-gray-500">Pending Approval</p>
            <p class="text-2xl font-bold text-gray-900">{{ pendingCount() }}</p>
          </div>
        </div>
        <div class="bg-white border border-gray-200 rounded-xl p-5 flex items-center gap-4">
          <div class="w-11 h-11 rounded-lg bg-red-50 text-red-600 flex items-center justify-center font-bold">✕</div>
          <div>
            <p class="text-xs text-gray-500">Suspended</p>
            <p class="text-2xl font-bold text-gray-900">{{ suspendedCount() }}</p>
          </div>
        </div>
      </div>

      <!-- Filter Bar -->
      <div class="bg-white border border-gray-200 rounded-xl p-4 flex flex-col md:flex-row gap-3 items-stretch md:items-center">
        <input
          type="text"
          [(ngModel)]="searchTerm"
          (ngModelChange)="searchSignal.set($event)"
          placeholder="Search by name, email, or employee ID..."
          class="flex-1 px-3.5 py-2 rounded-lg border border-gray-200 bg-gray-50 text-sm"
        />
        <select
          [(ngModel)]="statusFilter"
          (ngModelChange)="statusSignal.set($event)"
          class="px-3 py-2 rounded-lg border border-gray-200 bg-gray-50 text-xs font-medium"
        >
          <option value="ALL">All Status</option>
          <option value="ACTIVE">Active</option>
          <option value="PENDING">Pending Approval</option>
          <option value="SUSPENDED">Suspended</option>
        </select>
        <select
          [(ngModel)]="roleFilter"
          (ngModelChange)="roleSignal.set($event)"
          class="px-3 py-2 rounded-lg border border-gray-200 bg-gray-50 text-xs font-medium"
        >
          <option value="ALL">All Roles</option>
          @for (r of availableRoles(); track r) {
            <option [value]="r">{{ r }}</option>
          }
        </select>
      </div>

      <!-- Users Table -->
      <div class="bg-white border border-gray-200 rounded-xl overflow-hidden">
        <div class="overflow-x-auto">
          <table class="w-full text-left border-collapse text-xs">
            <thead>
              <tr class="border-b border-gray-200 bg-gray-50/70 text-gray-500 font-semibold">
                <th class="py-3.5 px-4">User</th>
                <th class="py-3.5 px-4">Contact</th>
                <th class="py-3.5 px-4">Branch</th>
                <th class="py-3.5 px-4">Roles</th>
                <th class="py-3.5 px-4">Status</th>
                <th class="py-3.5 px-4">2FA</th>
                <th class="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-gray-100">
              @for (m of filteredMembers(); track m.id) {
                <tr class="hover:bg-gray-50/70">
                  <td class="py-3.5 px-4">
                    <div class="flex items-center gap-3">
                      <div class="w-9 h-9 rounded-full bg-indigo-100 text-indigo-700 font-bold flex items-center justify-center shrink-0">
                        {{ initials(m.name) }}
                      </div>
                      <div>
                        <p class="font-bold text-gray-900">{{ m.name }}</p>
                        <p class="text-gray-500 font-mono text-[11px]">{{ m.empCode }}</p>
                      </div>
                    </div>
                  </td>
                  <td class="py-3.5 px-4">
                    <p class="text-gray-800">{{ m.email }}</p>
                    <p class="text-gray-500">{{ m.mobile }}</p>
                  </td>
                  <td class="py-3.5 px-4 text-gray-700 font-medium">{{ m.branchName }}</td>
                  <td class="py-3.5 px-4">
                    <div class="flex flex-wrap gap-1">
                      @for (role of m.roles; track role) {
                        <span class="px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200 text-[11px] font-medium">
                          {{ role }}
                        </span>
                      }
                    </div>
                  </td>
                  <td class="py-3.5 px-4">
                    <span
                      class="px-2.5 py-0.5 rounded-full text-[11px] font-semibold"
                      [ngClass]="{
                        'bg-slate-900 text-white': m.status === 'ACTIVE',
                        'bg-yellow-100 text-yellow-800': m.status.includes('PENDING'),
                        'bg-red-100 text-red-700': m.status === 'SUSPENDED'
                      }"
                    >
                      {{ m.status }}
                    </span>
                  </td>
                  <td class="py-3.5 px-4">
                    <span
                      class="px-2 py-0.5 rounded text-[11px] font-semibold"
                      [ngClass]="m.mfaEnabled ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'"
                    >
                      {{ m.mfaEnabled ? 'Enabled' : 'Disabled' }}
                    </span>
                  </td>
                  <td class="py-3.5 px-4 text-right space-x-2">
                    <button
                      type="button"
                      (click)="openAssignRolesModal(m)"
                      class="text-blue-600 hover:underline font-semibold cursor-pointer"
                    >
                      Assign Roles
                    </button>
                    @if (m.status === 'ACTIVE') {
                      <button
                        type="button"
                        (click)="memberAction(m.id, 'suspend')"
                        class="text-rose-600 hover:underline font-semibold cursor-pointer"
                      >
                        Suspend
                      </button>
                    } @else {
                      <button
                        type="button"
                        (click)="memberAction(m.id, 'reactivate')"
                        class="text-emerald-600 hover:underline font-semibold cursor-pointer"
                      >
                        Activate
                      </button>
                    }
                  </td>
                </tr>
              } @empty {
                <tr>
                  <td colspan="7" class="py-8 text-center text-gray-400">No users matched the current filters.</td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      </div>

      <!-- Previous Add User Modal (replaced by EmployeeRegistrationComponent above):
      @if (showAddModal()) {
        <div class="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
          <div class="bg-white rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-xl">
            <div class="flex items-center justify-between">
              <h3 class="text-lg font-bold text-gray-900">Provision New Tenant User</h3>
              <button type="button" (click)="showAddModal.set(false)" class="text-gray-400 hover:text-gray-700 cursor-pointer">✕</button>
            </div>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div>
                <label class="font-semibold text-gray-700 block mb-1">Full Name *</label>
                <input type="text" [(ngModel)]="newUser.displayName" placeholder="e.g. Suresh Gupta" class="w-full px-3 py-2 rounded-lg border border-gray-300" />
              </div>
              <div>
                <label class="font-semibold text-gray-700 block mb-1">Username / Subject *</label>
                <input type="text" [(ngModel)]="newUser.username" placeholder="e.g. suresh.gupta" class="w-full px-3 py-2 rounded-lg border border-gray-300 font-mono" />
              </div>
              <div>
                <label class="font-semibold text-gray-700 block mb-1">Email *</label>
                <input type="email" [(ngModel)]="newUser.email" placeholder="user@nbfc.com" class="w-full px-3 py-2 rounded-lg border border-gray-300" />
              </div>
              <div>
                <label class="font-semibold text-gray-700 block mb-1">Mobile *</label>
                <input type="text" [(ngModel)]="newUser.mobile" placeholder="+91 9876543210" class="w-full px-3 py-2 rounded-lg border border-gray-300" />
              </div>
              <div>
                <label class="font-semibold text-gray-700 block mb-1">Role *</label>
                <select [(ngModel)]="newUser.roleCode" class="w-full px-3 py-2 rounded-lg border border-gray-300 bg-white">
                  @for (r of roleDefinitions(); track r['id'] || r['role_code']) {
                    <option [value]="r['role_code']">{{ r['display_name'] || r['role_name'] || r['role_code'] }} ({{ r['role_code'] }})</option>
                  }
                  @if (roleDefinitions().length === 0) {
                    <option value="MAKER">MAKER (Loan Officer)</option>
                    <option value="GOLD_APPRAISER">GOLD_APPRAISER (Evaluator)</option>
                    <option value="CHECKER">CHECKER (Approver)</option>
                    <option value="BRANCH_MANAGER">BRANCH_MANAGER</option>
                    <option value="TENANT_SUPERUSER">TENANT_SUPERUSER</option>
                  }
                </select>
              </div>
              <div>
                <label class="font-semibold text-gray-700 block mb-1">Branch</label>
                <select [(ngModel)]="newUser.branchId" class="w-full px-3 py-2 rounded-lg border border-gray-300">
                  <option value="">Head Office</option>
                  @for (b of branches(); track b.id) {
                    <option [value]="b.id">{{ b.branch_name || b.name }}</option>
                  }
                </select>
              </div>
            </div>
            <div class="flex justify-end gap-2 pt-2">
              <button type="button" (click)="showAddModal.set(false)" class="px-4 py-2 rounded-lg border border-gray-300 text-xs font-semibold cursor-pointer">
                Cancel
              </button>
              <button type="button" (click)="createUser()" class="px-4 py-2 rounded-lg bg-slate-900 hover:bg-blue-600 text-white text-xs font-semibold cursor-pointer">
                Create User
              </button>
            </div>
          </div>
        </div>
      }
      -->
      <!-- Assign Roles & Responsibilities Modal -->
      @if (assignTargetMember()) {
        <div class="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
          <div class="bg-white rounded-2xl max-w-xl w-full p-6 space-y-4 shadow-xl max-h-[90vh] overflow-y-auto">
            <div class="flex items-center justify-between border-b border-gray-100 pb-3">
              <div>
                <h3 class="text-lg font-bold text-gray-900">Assign Roles &amp; Responsibilities</h3>
                <p class="text-xs text-gray-500">
                  User: <span class="font-semibold text-gray-800">{{ assignTargetMember()?.name }}</span> ({{ assignTargetMember()?.empCode }})
                </p>
              </div>
              <button type="button" (click)="assignTargetMember.set(null)" class="text-gray-400 hover:text-gray-700 cursor-pointer">✕</button>
            </div>

            <div class="space-y-2 max-h-[45vh] overflow-y-auto pr-1">
              @for (r of roleDefinitions(); track r['id']) {
                <label class="flex items-start gap-3 p-3 rounded-xl border border-gray-200 hover:bg-gray-50 cursor-pointer text-xs">
                  <input
                    type="checkbox"
                    [checked]="isRoleSelected(r['id'])"
                    (change)="toggleAssignRole(r['id'])"
                    class="mt-0.5 rounded border-gray-300"
                  />
                  <div class="flex-1 min-w-0">
                    <div class="flex items-center justify-between gap-2">
                      <span class="font-bold text-gray-900">{{ r['display_name'] || r['role_name'] || r['role_code'] }}</span>
                      <span class="px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 font-mono text-[10px] font-semibold">
                        {{ r['role_code'] }}
                      </span>
                    </div>
                    <p class="text-gray-500 mt-0.5">{{ r['description'] || 'Role permissions managed in Roles & Responsibilities Matrix' }}</p>
                  </div>
                </label>
              } @empty {
                <p class="text-xs text-gray-500 py-4 text-center">No roles found. Create roles first in Roles &amp; Responsibilities.</p>
              }
            </div>

            @if (responsibilities().length > 0) {
              <div class="bg-gray-50 border border-gray-200 rounded-xl p-3 text-xs space-y-1.5">
                <p class="font-semibold text-gray-700">Available Tenant Responsibilities ({{ responsibilities().length }})</p>
                <div class="flex flex-wrap gap-1.5">
                  @for (resp of responsibilities(); track resp['responsibility_code'] || resp['code']) {
                    <span class="px-2 py-0.5 rounded-md bg-white border border-gray-200 text-gray-700 font-medium">
                      {{ resp['display_name'] || resp['responsibility_name'] || resp['responsibility_code'] }}
                    </span>
                  }
                </div>
              </div>
            }

            <div class="flex justify-end gap-2 pt-2 border-t border-gray-100">
              <button
                type="button"
                (click)="assignTargetMember.set(null)"
                class="px-4 py-2 rounded-lg border border-gray-300 text-xs font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                [disabled]="savingRoles()"
                (click)="saveAssignedRoles()"
                class="px-4 py-2 rounded-lg bg-slate-900 hover:bg-emerald-600 disabled:opacity-50 text-white text-xs font-semibold cursor-pointer"
              >
                {{ savingRoles() ? 'Saving...' : 'Save Assigned Roles' }}
              </button>
            </div>
          </div>
        </div>
      }
    </div>
    }
  `,
})
export class AdminUserManagementComponent implements OnInit {
  private http = inject(HttpClient);
  private router = inject(Router);
  private toast = inject(ToastService);

  searchTerm = '';
  statusFilter = 'ALL';
  roleFilter = 'ALL';
  readonly searchSignal = signal('');
  readonly statusSignal = signal('ALL');
  readonly roleSignal = signal('ALL');
  // New EmployeeRegistrationComponent view state:
  readonly showAddUserForm = signal(false);

  // Previous inline Add User modal state (kept commented out for reference):
  // readonly showAddModal = signal(false);

  readonly members = signal<MemberRow[]>([]);
  readonly branches = signal<any[]>([]);
  readonly roleDefinitions = signal<Record<string, any>[]>([]);
  readonly responsibilities = signal<Record<string, any>[]>([]);
  readonly assignTargetMember = signal<MemberRow | null>(null);
  readonly selectedAssignRoleIds = signal<string[]>([]);
  readonly savingRoles = signal(false);

  // Previous inline Add User form model (kept commented out for reference):
  // newUser = {
  //   displayName: '',
  //   username: '',
  //   email: '',
  //   mobile: '',
  //   roleCode: 'MAKER',
  //   branchId: '',
  // };

  readonly activeCount = computed(() => this.members().filter((m) => m.status === 'ACTIVE').length);
  readonly pendingCount = computed(() => this.members().filter((m) => m.status.includes('PENDING')).length);
  readonly suspendedCount = computed(() => this.members().filter((m) => m.status === 'SUSPENDED').length);

  readonly availableRoles = computed(() => {
    const set = new Set<string>();
    this.members().forEach((m) => m.roles.forEach((r) => set.add(r)));
    return Array.from(set);
  });

  readonly filteredMembers = computed(() => {
    const q = this.searchSignal().trim().toLowerCase();
    const st = this.statusSignal();
    const rl = this.roleSignal();
    return this.members().filter((m) => {
      const qOk = !q || m.name.toLowerCase().includes(q) || m.email.toLowerCase().includes(q) || m.empCode.toLowerCase().includes(q);
      const stOk = st === 'ALL' || m.status.toUpperCase().includes(st);
      const rlOk = rl === 'ALL' || m.roles.includes(rl);
      return qOk && stOk && rlOk;
    });
  });

  private api(path: string): string {
    return `${getAppEnv().apiBaseUrl}${path}`;
  }

  ngOnInit(): void {
    this.loadData();
  }

  loadData(): void {
    forkJoin({
      members: this.http.get<any>(this.api(API_ENDPOINTS.MEMBERS.BASE)).pipe(catchError(() => of(null))),
      branches: this.http.get<any>(this.api(API_ENDPOINTS.BRANCHES.BASE)).pipe(catchError(() => of(null))),
      roles: this.http.get<any>(this.api(API_ENDPOINTS.ROLES.BASE)).pipe(catchError(() => of(null))),
      resps: this.http.get<any>(this.api(API_ENDPOINTS.TENANT_ADMIN.RESPONSIBILITIES)).pipe(catchError(() => of(null))),
    }).subscribe(({ members, branches, roles, resps }) => {
      const branchRows: any[] = branches?.branches ?? branches?.items ?? [];
      this.branches.set(branchRows);

      const roleRows: any[] = roles?.roles ?? roles?.items ?? [];
      this.roleDefinitions.set(roleRows);

      const respRows: any[] = resps?.responsibilities ?? [];
      this.responsibilities.set(respRows);

      const list: any[] = members?.members ?? members?.items ?? [];
      this.members.set(
        list.map((m, idx): MemberRow => {
          const roles = Array.isArray(m.roles)
            ? m.roles.map((r: any) => String(r.role_code || r.display_name || r))
            : m.role_code
              ? [String(m.role_code)]
              : ['USER'];
          return {
            id: String(m.id || idx + 1),
            name: String(m.display_name || m.full_name || m.username || 'User'),
            empCode: String(m.employee_code || m.username || `EMP00${idx + 1}`),
            email: String(m.email || '-'),
            mobile: String(m.mobile || m.phone || '-'),
            branchName: String(m.branch_name || 'Head Office'),
            roles,
            status: String(m.status || 'ACTIVE').toUpperCase(),
            mfaEnabled: Boolean(m.mfa_enabled ?? m.totp_enabled ?? true),
          };
        }),
      );
    });
  }

  // New handlers opening EmployeeRegistrationComponent for Add User:
  openAddUserForm(): void {
    this.showAddUserForm.set(true);
  }

  closeAddUserForm(): void {
    this.showAddUserForm.set(false);
  }

  onUserCreated(): void {
    this.closeAddUserForm();
    this.loadData();
  }

  // Previous inline createUser() handler (kept commented out for reference):
  // createUser(): void {
  //   if (!this.newUser.displayName.trim() || !this.newUser.username.trim()) {
  //     this.toast.warning('Name and Username are required');
  //     return;
  //   }
  //   const fullName = this.newUser.displayName.trim();
  //   const parts = fullName.split(/\s+/);
  //   const firstName = parts[0] || fullName;
  //   const lastName = parts.slice(1).join(' ');
  //   const username = this.newUser.username.trim().toLowerCase();
  //   const empCode = username.toUpperCase().replace(/[^A-Z0-9_-]/g, '').slice(0, 20) || 'EMP';
  //
  //   this.http
  //     .post<any>(this.api(API_ENDPOINTS.MEMBERS.REGISTER_EMPLOYEE), {
  //       name: fullName,
  //       fullName,
  //       username,
  //       email: this.newUser.email.trim(),
  //       mobile: this.newUser.mobile.trim(),
  //       roleCode: this.newUser.roleCode,
  //       branchId: this.newUser.branchId || null,
  //       isActive: true,
  //       isDraft: false,
  //       identity: {
  //         firstName,
  //         lastName,
  //         mailid: this.newUser.email.trim(),
  //         mobile: this.newUser.mobile.trim(),
  //       },
  //       professional: {
  //         employeeId: empCode,
  //         homeBranchId: this.newUser.branchId || null,
  //         designation: this.newUser.roleCode,
  //       },
  //       access: {
  //         roles: [this.newUser.roleCode],
  //       },
  //     })
  //     .subscribe({
  //       next: (res) => {
  //         if (res?.ok === false) {
  //           this.toast.error(res?.message || 'Failed to provision user');
  //           return;
  //         }
  //         this.toast.success('User provisioned successfully');
  //         this.showAddModal.set(false);
  //         this.newUser = { displayName: '', username: '', email: '', mobile: '', roleCode: 'MAKER', branchId: '' };
  //         this.loadData();
  //       },
  //       error: (err) => {
  //         const msg = err?.error?.message || err?.error?.detail || err?.message || 'Failed to provision user';
  //         this.toast.error('Failed to provision user', { description: msg });
  //       },
  //     });
  // }

  openAssignRolesModal(m: MemberRow): void {
    this.assignTargetMember.set(m);
    const matchedIds = this.roleDefinitions()
      .filter((r) => m.roles.includes(String(r['role_code'])) || m.roles.includes(String(r['display_name'])))
      .map((r) => String(r['id']));
    this.selectedAssignRoleIds.set(matchedIds);
  }

  isRoleSelected(roleId: string): boolean {
    return this.selectedAssignRoleIds().includes(String(roleId));
  }

  toggleAssignRole(roleId: string): void {
    const id = String(roleId);
    this.selectedAssignRoleIds.update((list) =>
      list.includes(id) ? list.filter((x) => x !== id) : [...list, id],
    );
  }

  saveAssignedRoles(): void {
    const target = this.assignTargetMember();
    if (!target) return;
    this.savingRoles.set(true);
    this.http
      .put<any>(this.api(`${API_ENDPOINTS.MEMBERS.BASE}/${target.id}/roles`), {
        role_ids: this.selectedAssignRoleIds(),
      })
      .subscribe({
        next: (res) => {
          this.savingRoles.set(false);
          if (res?.ok === false) {
            this.toast.error(res?.message || 'Failed to assign roles');
            return;
          }
          this.toast.success(`Updated roles for ${target.name}`);
          this.assignTargetMember.set(null);
          this.loadData();
        },
        error: (err) => {
          this.savingRoles.set(false);
          this.toast.error('Failed to assign roles', {
            description: err?.error?.message || err?.message,
          });
        },
      });
  }

  memberAction(id: string, action: 'suspend' | 'reactivate'): void {
    this.http
      .post<any>(this.api(`${API_ENDPOINTS.MEMBERS.BASE}/${id}/${action}`), {})
      .pipe(catchError(() => of(null)))
      .subscribe(() => {
        this.toast.info(`User ${action}d`);
        this.loadData();
      });
  }

  exportUsersCsv(): void {
    if (typeof window === 'undefined') return;
    const rows = this.filteredMembers();
    const csv = [
      'Name,EmployeeCode,Email,Mobile,Branch,Roles,Status',
      ...rows.map((r) => `"${r.name}","${r.empCode}","${r.email}","${r.mobile}","${r.branchName}","${r.roles.join(';')}","${r.status}"`),
    ].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'tenant-users.csv';
    a.click();
    URL.revokeObjectURL(url);
  }

  initials(name: string): string {
    return name
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((s) => s[0].toUpperCase())
      .join('') || 'U';
  }

  goTo(route: string): void {
    this.router.navigate([route]);
  }

  goBack(): void {
    this.router.navigate(['/admin-console']);
  }
}

