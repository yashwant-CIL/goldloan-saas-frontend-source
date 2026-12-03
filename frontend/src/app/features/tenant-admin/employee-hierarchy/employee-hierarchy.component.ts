import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { catchError, forkJoin, of } from 'rxjs';
import { API_ENDPOINTS } from '../../../core/api/api.config';
import { getAppEnv } from '../../../core/config/app-env';
import { ToastService } from '../../../shared/services/toast.service';

interface HierarchyNode {
  id: string;
  employeeCode: string;
  employeeName: string;
  designation: string;
  department: string;
  branchName: string;
  reportsToCode: string;
  approvalLimitAmount: number;
  status: string;
}

@Component({
  selector: 'app-employee-hierarchy',
  standalone: true,
  imports: [CommonModule, FormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="p-6 space-y-6 bg-gray-50 min-h-screen font-sans max-w-7xl mx-auto">
      <div class="flex flex-wrap items-center justify-between gap-4">
        <div>
          <button
            type="button"
            (click)="goBack()"
            class="text-xs font-semibold text-gray-600 hover:text-gray-900 mb-2 inline-flex items-center gap-1 cursor-pointer"
          >
            ← Back to Admin Console
          </button>
          <h1 class="text-2xl font-bold text-gray-900">Employee Hierarchy &amp; Approval Matrix</h1>
          <p class="text-sm text-gray-600">
            Configure reporting lines, branch assignments, and sanction approval limits stored in PostgreSQL
          </p>
        </div>
        <button
          type="button"
          (click)="loadAll()"
          class="px-3.5 py-2 rounded-lg border border-gray-300 bg-white hover:bg-gray-50 text-xs font-semibold text-gray-700 cursor-pointer"
        >
          Refresh
        </button>
      </div>

      <!-- KPI Cards -->
      <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div class="bg-white border border-gray-200 rounded-xl p-4">
          <p class="text-xs text-gray-500">Total Nodes</p>
          <p class="text-2xl font-bold text-gray-900 mt-1">{{ nodes().length }}</p>
        </div>
        <div class="bg-white border border-gray-200 rounded-xl p-4">
          <p class="text-xs text-gray-500">Top-Level Approvers</p>
          <p class="text-2xl font-bold text-indigo-700 mt-1">{{ rootNodes().length }}</p>
        </div>
        <div class="bg-white border border-gray-200 rounded-xl p-4">
          <p class="text-xs text-gray-500">Max Sanction Limit</p>
          <p class="text-2xl font-bold text-emerald-700 mt-1">₹{{ maxApprovalLimit() | number }}</p>
        </div>
        <div class="bg-white border border-gray-200 rounded-xl p-4">
          <p class="text-xs text-gray-500">Tenant Employees</p>
          <p class="text-2xl font-bold text-amber-700 mt-1">{{ members().length }}</p>
        </div>
      </div>

      <!-- Add / Edit Node Form -->
      <div class="bg-white border border-gray-200 rounded-xl p-5 space-y-4">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <h3 class="font-bold text-sm text-gray-900">
            {{ editingCode() ? 'Edit Hierarchy Node (' + editingCode() + ')' : 'Add / Update Reporting Node' }}
          </h3>
          @if (members().length > 0) {
            <select
              (change)="prefillFromMember($event)"
              class="px-3 py-1.5 rounded-lg border border-gray-300 text-xs bg-gray-50"
            >
              <option value="">Prefill from existing user/employee...</option>
              @for (m of members(); track m['id']) {
                <option [value]="m['id']">{{ m['display_name'] || m['username'] }} ({{ m['employee_code'] || m['username'] }})</option>
              }
            </select>
          }
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
          <div>
            <label class="font-semibold text-gray-600 block mb-1">Employee Code *</label>
            <input
              type="text"
              [(ngModel)]="form.employeeCode"
              [disabled]="!!editingCode()"
              placeholder="EMP-001"
              class="w-full px-3 py-2 rounded-lg border border-gray-300 font-mono disabled:bg-gray-100"
            />
          </div>
          <div>
            <label class="font-semibold text-gray-600 block mb-1">Employee Name *</label>
            <input type="text" [(ngModel)]="form.employeeName" placeholder="Full Name" class="w-full px-3 py-2 rounded-lg border border-gray-300" />
          </div>
          <div>
            <label class="font-semibold text-gray-600 block mb-1">Designation</label>
            <input type="text" [(ngModel)]="form.designation" placeholder="Branch Manager / Credit Head" class="w-full px-3 py-2 rounded-lg border border-gray-300" />
          </div>
          <div>
            <label class="font-semibold text-gray-600 block mb-1">Department</label>
            <select [(ngModel)]="form.department" class="w-full px-3 py-2 rounded-lg border border-gray-300 bg-white">
              <option value="Origination">Origination</option>
              <option value="Credit & Valuation">Credit &amp; Valuation</option>
              <option value="Branch Operations">Branch Operations</option>
              <option value="Vault & Custody">Vault &amp; Custody</option>
              <option value="Recovery & Collections">Recovery &amp; Collections</option>
              <option value="Compliance & Audit">Compliance &amp; Audit</option>
              <option value="Executive">Executive</option>
            </select>
          </div>
          <div>
            <label class="font-semibold text-gray-600 block mb-1">Branch</label>
            <select [(ngModel)]="form.branchName" class="w-full px-3 py-2 rounded-lg border border-gray-300 bg-white">
              <option value="Head Office">Head Office</option>
              @for (b of branches(); track b['id']) {
                <option [value]="b['branch_name']">{{ b['branch_name'] }} ({{ b['branch_code'] }})</option>
              }
            </select>
          </div>
          <div>
            <label class="font-semibold text-gray-600 block mb-1">Reports To</label>
            <select [(ngModel)]="form.reportsToCode" class="w-full px-3 py-2 rounded-lg border border-gray-300 bg-white font-mono">
              <option value="">Top Level (No Manager)</option>
              @for (n of nodes(); track n.employeeCode) {
                @if (n.employeeCode !== form.employeeCode) {
                  <option [value]="n.employeeCode">{{ n.employeeName }} ({{ n.employeeCode }})</option>
                }
              }
            </select>
          </div>
          <div>
            <label class="font-semibold text-gray-600 block mb-1">Approval Limit (₹)</label>
            <input type="number" [(ngModel)]="form.approvalLimitAmount" class="w-full px-3 py-2 rounded-lg border border-gray-300 font-mono" />
          </div>
          <div class="flex items-end gap-2">
            <button
              type="button"
              [disabled]="saving()"
              (click)="saveNode()"
              class="flex-1 py-2 px-4 rounded-lg bg-slate-900 hover:bg-emerald-600 disabled:opacity-50 text-white font-semibold cursor-pointer"
            >
              {{ saving() ? 'Saving...' : (editingCode() ? 'Update Node' : 'Save Node') }}
            </button>
            @if (editingCode()) {
              <button
                type="button"
                (click)="resetForm()"
                class="py-2 px-3 rounded-lg border border-gray-300 text-gray-700 font-semibold cursor-pointer"
              >
                Cancel
              </button>
            }
          </div>
        </div>
      </div>

      <!-- Visual Reporting Tree -->
      @if (nodes().length > 0) {
        <div class="bg-white border border-gray-200 rounded-xl p-5 space-y-3">
          <h3 class="font-bold text-sm text-gray-900">Reporting Structure Overview</h3>
          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
            @for (root of rootNodes(); track root.employeeCode) {
              <div class="p-3.5 rounded-xl border border-indigo-200 bg-indigo-50/40 space-y-2">
                <div class="flex items-center justify-between">
                  <span class="font-bold text-gray-900">{{ root.employeeName }}</span>
                  <span class="font-mono text-[11px] px-2 py-0.5 rounded bg-indigo-100 text-indigo-800">{{ root.employeeCode }}</span>
                </div>
                <p class="text-gray-600">{{ root.designation }} • {{ root.branchName }}</p>
                <p class="font-mono font-semibold text-emerald-700">Limit: ₹{{ root.approvalLimitAmount | number }}</p>
                @if (directReports(root.employeeCode).length > 0) {
                  <div class="pt-2 border-t border-indigo-100 space-y-1">
                    <p class="text-[11px] font-semibold text-gray-500">Direct Reports ({{ directReports(root.employeeCode).length }}):</p>
                    @for (rep of directReports(root.employeeCode); track rep.employeeCode) {
                      <div class="pl-2 border-l-2 border-indigo-300 text-gray-700">
                        {{ rep.employeeName }} ({{ rep.designation }}) — ₹{{ rep.approvalLimitAmount | number }}
                      </div>
                    }
                  </div>
                }
              </div>
            }
          </div>
        </div>
      }

      <!-- Full Hierarchy Table -->
      <div class="bg-white border border-gray-200 rounded-xl overflow-hidden">
        <div class="p-4 border-b border-gray-100 flex items-center justify-between gap-3">
          <h3 class="font-bold text-sm text-gray-900">All Employee Hierarchy Nodes ({{ filteredNodes().length }})</h3>
          <input
            type="text"
            [ngModel]="searchTerm()"
            (ngModelChange)="searchTerm.set($event)"
            placeholder="Filter by code, name, branch..."
            class="px-3 py-1.5 rounded-lg border border-gray-300 text-xs w-64"
          />
        </div>
        @if (loading()) {
          <div class="p-10 text-center text-sm text-gray-500">Loading employee hierarchy from PostgreSQL...</div>
        } @else {
          <div class="overflow-x-auto">
            <table class="w-full text-left border-collapse text-xs">
              <thead>
                <tr class="border-b border-gray-200 bg-gray-50 text-gray-500 font-semibold">
                  <th class="py-3 px-4">Code</th>
                  <th class="py-3 px-4">Employee</th>
                  <th class="py-3 px-4">Designation &amp; Dept</th>
                  <th class="py-3 px-4">Branch</th>
                  <th class="py-3 px-4">Reports To</th>
                  <th class="py-3 px-4">Approval Limit (₹)</th>
                  <th class="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-gray-100">
                @for (n of filteredNodes(); track n.employeeCode) {
                  <tr class="hover:bg-gray-50">
                    <td class="py-3 px-4 font-mono font-semibold text-indigo-700">{{ n.employeeCode }}</td>
                    <td class="py-3 px-4 font-bold text-gray-900">{{ n.employeeName }}</td>
                    <td class="py-3 px-4 text-gray-600">{{ n.designation }} • {{ n.department }}</td>
                    <td class="py-3 px-4 text-gray-600">{{ n.branchName }}</td>
                    <td class="py-3 px-4 font-mono text-gray-500">{{ n.reportsToCode || 'TOP LEVEL' }}</td>
                    <td class="py-3 px-4 font-mono font-bold text-emerald-700">₹{{ n.approvalLimitAmount | number }}</td>
                    <td class="py-3 px-4 text-right space-x-2 whitespace-nowrap">
                      <button
                        type="button"
                        (click)="editNode(n)"
                        class="text-blue-600 hover:underline font-semibold cursor-pointer"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        (click)="deleteNode(n.employeeCode)"
                        class="text-rose-600 hover:underline font-semibold cursor-pointer"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                } @empty {
                  <tr>
                    <td colspan="7" class="py-8 text-center text-gray-400">No hierarchy nodes saved yet.</td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        }
      </div>
    </div>
  `,
})
export class EmployeeHierarchyComponent implements OnInit {
  private http = inject(HttpClient);
  private router = inject(Router);
  private toast = inject(ToastService);

  readonly loading = signal(false);
  readonly saving = signal(false);
  readonly nodes = signal<HierarchyNode[]>([]);
  readonly branches = signal<Record<string, any>[]>([]);
  readonly members = signal<Record<string, any>[]>([]);
  readonly editingCode = signal<string | null>(null);
  readonly searchTerm = signal('');

  form: HierarchyNode = this.emptyForm();

  readonly rootNodes = computed(() =>
    this.nodes().filter((n) => !n.reportsToCode || !this.nodes().some((p) => p.employeeCode === n.reportsToCode)),
  );
  readonly maxApprovalLimit = computed(() =>
    this.nodes().reduce((max, n) => Math.max(max, Number(n.approvalLimitAmount || 0)), 0),
  );
  readonly filteredNodes = computed(() => {
    const q = this.searchTerm().trim().toLowerCase();
    if (!q) return this.nodes();
    return this.nodes().filter(
      (n) =>
        n.employeeCode.toLowerCase().includes(q) ||
        n.employeeName.toLowerCase().includes(q) ||
        n.branchName.toLowerCase().includes(q) ||
        n.designation.toLowerCase().includes(q),
    );
  });

  private api(path: string): string {
    return `${getAppEnv().apiBaseUrl}${path}`;
  }

  private emptyForm(): HierarchyNode {
    return {
      id: '',
      employeeCode: '',
      employeeName: '',
      designation: 'Branch Manager',
      department: 'Branch Operations',
      branchName: 'Head Office',
      reportsToCode: '',
      approvalLimitAmount: 500000,
      status: 'active',
    };
  }

  ngOnInit(): void {
    this.loadAll();
  }

  loadAll(): void {
    this.loading.set(true);
    forkJoin({
      hier: this.http.get<any>(this.api(API_ENDPOINTS.ADMIN_SETUP.EMPLOYEE_HIERARCHY)).pipe(catchError(() => of(null))),
      branches: this.http.get<any>(this.api(`${API_ENDPOINTS.BRANCHES.BASE}?page=1&page_size=100`)).pipe(catchError(() => of(null))),
      members: this.http.get<any>(this.api(API_ENDPOINTS.MEMBERS.BASE)).pipe(catchError(() => of(null))),
    }).subscribe(({ hier, branches, members }) => {
      this.loading.set(false);
      if (Array.isArray(hier?.hierarchy)) this.nodes.set(hier.hierarchy);
      const branchList = branches?.branches ?? branches?.items ?? [];
      if (Array.isArray(branchList)) this.branches.set(branchList);
      const memberList = members?.members ?? members?.items ?? [];
      if (Array.isArray(memberList)) this.members.set(memberList);
    });
  }

  directReports(managerCode: string): HierarchyNode[] {
    return this.nodes().filter((n) => n.reportsToCode === managerCode);
  }

  prefillFromMember(event: Event): void {
    const id = (event.target as HTMLSelectElement | null)?.value;
    if (!id) return;
    const m = this.members().find((x) => String(x['id']) === id);
    if (!m) return;
    this.editingCode.set(null);
    this.form = {
      ...this.emptyForm(),
      employeeCode: String(m['employee_code'] || m['username'] || '').toUpperCase(),
      employeeName: String(m['display_name'] || m['full_name'] || m['username'] || ''),
      branchName: String(m['branch_name'] || 'Head Office'),
    };
  }

  editNode(n: HierarchyNode): void {
    this.editingCode.set(n.employeeCode);
    this.form = { ...n };
  }

  resetForm(): void {
    this.editingCode.set(null);
    this.form = this.emptyForm();
  }

  saveNode(): void {
    if (!this.form.employeeCode.trim() || !this.form.employeeName.trim()) {
      this.toast.error('Employee Code and Name are required');
      return;
    }
    this.saving.set(true);
    this.http.put<any>(this.api(API_ENDPOINTS.ADMIN_SETUP.EMPLOYEE_HIERARCHY), this.form).subscribe({
      next: (res) => {
        this.saving.set(false);
        if (res?.ok === false) {
          this.toast.error(res?.message || 'Failed to save hierarchy node');
          return;
        }
        this.toast.success('Employee hierarchy node saved');
        this.resetForm();
        this.loadAll();
      },
      error: (err) => {
        this.saving.set(false);
        this.toast.error('Failed to save hierarchy node', { description: err?.error?.message || err?.message });
      },
    });
  }

  deleteNode(code: string): void {
    this.http.delete<any>(this.api(API_ENDPOINTS.ADMIN_SETUP.EMPLOYEE_HIERARCHY_BY_CODE(code))).subscribe({
      next: () => {
        this.toast.success(`Deleted hierarchy node ${code}`);
        if (this.editingCode() === code) this.resetForm();
        this.loadAll();
      },
      error: () => this.toast.error('Failed to delete hierarchy node'),
    });
  }

  goBack(): void {
    this.router.navigate(['/admin-console']);
  }
}
