import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { catchError, forkJoin, of } from 'rxjs';
import { API_ENDPOINTS } from '../../../core/api/api.config';
import { getAppEnv } from '../../../core/config/app-env';
import { ToastService } from '../../../shared/services/toast.service';
import { BranchRegistrationComponent } from '../../../../features/system-data-master/branch-network/branch-registration/branch-registration.component';

@Component({
  selector: 'app-branch-management',
  standalone: true,
  imports: [CommonModule, FormsModule, BranchRegistrationComponent],
  template: `
    @if (showRegistrationForm()) {
      <div class="space-y-4">
        <div class="px-6 pt-4 max-w-7xl mx-auto">
          <button
            type="button"
            (click)="closeRegistrationForm()"
            class="text-sm font-medium text-gray-600 hover:text-gray-900 cursor-pointer"
          >
            ← Back to Branch Management
          </button>
        </div>
        <app-branch-registration
          [embedded]="true"
          [initialBranch]="selectedBranch()"
          (saved)="onBranchSaved()"
          (cancelled)="closeRegistrationForm()"
        />
      </div>
    } @else {
    <div class="p-6 max-w-7xl mx-auto space-y-6">
      <div class="flex flex-wrap items-center justify-between gap-4">
        <div>
          <button
            type="button"
            (click)="goBack()"
            class="text-sm text-gray-500 hover:text-gray-900 mb-1 cursor-pointer"
          >
            ← Back to Admin Console
          </button>
          <h1 class="text-2xl font-bold text-gray-900">Branch Management</h1>
          <p class="text-sm text-gray-600">
            Create, configure, activate/deactivate, and close branches across your organization network
          </p>
        </div>
        <div class="flex items-center gap-2">
          <button
            type="button"
            (click)="loadData()"
            class="px-3.5 py-2 rounded-lg border border-gray-300 bg-white hover:bg-gray-50 text-gray-800 text-sm font-medium cursor-pointer"
          >
            Refresh
          </button>
          <button
            type="button"
            (click)="openCreateModal()"
            class="px-4 py-2 rounded-lg bg-slate-900 hover:bg-emerald-600 text-white text-sm font-semibold cursor-pointer"
          >
            + Create Branch
          </button>
        </div>
      </div>

      <!-- KPI Summary -->
      <div class="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div class="bg-white rounded-xl border border-gray-200 p-4">
          <p class="text-xs font-medium text-gray-500 uppercase">Total Branches</p>
          <p class="text-2xl font-bold text-gray-900 mt-1">{{ branches().length }}</p>
        </div>
        <div class="bg-white rounded-xl border border-gray-200 p-4">
          <p class="text-xs font-medium text-gray-500 uppercase">Active</p>
          <p class="text-2xl font-bold text-emerald-700 mt-1">{{ activeCount() }}</p>
        </div>
        <div class="bg-white rounded-xl border border-gray-200 p-4">
          <p class="text-xs font-medium text-gray-500 uppercase">Vault Enabled</p>
          <p class="text-2xl font-bold text-indigo-700 mt-1">{{ vaultCount() }}</p>
        </div>
        <div class="bg-white rounded-xl border border-gray-200 p-4">
          <p class="text-xs font-medium text-gray-500 uppercase">Regions</p>
          <p class="text-2xl font-bold text-amber-700 mt-1">{{ regions().length }}</p>
        </div>
      </div>

      <!-- Search & Filter -->
      <div class="bg-white rounded-xl border border-gray-200 p-4 flex flex-wrap items-center gap-3">
        <input
          type="text"
          [ngModel]="searchTerm()"
          (ngModelChange)="searchTerm.set($event)"
          placeholder="Search by branch code, name, city, state..."
          class="flex-1 min-w-[220px] px-3 py-2 rounded-lg border border-gray-300 text-sm"
        />
        <select
          [ngModel]="statusFilter()"
          (ngModelChange)="statusFilter.set($event)"
          class="px-3 py-2 rounded-lg border border-gray-300 text-sm bg-white"
        >
          <option value="ALL">All Statuses</option>
          <option value="ACTIVE">Active</option>
          <option value="INACTIVE">Inactive</option>
          <option value="CLOSED">Closed</option>
        </select>
      </div>

      <!-- Branch Table -->
      <div class="bg-white rounded-xl border border-gray-200 overflow-hidden">
        @if (loading()) {
          <div class="p-10 text-center text-sm text-gray-500">Loading branches from PostgreSQL...</div>
        } @else {
          <div class="overflow-x-auto">
            <table class="w-full text-sm">
              <thead>
                <tr class="border-b border-gray-200 bg-gray-50 text-left text-xs uppercase text-gray-500">
                  <th class="py-3 px-4">Branch</th>
                  <th class="py-3 px-4">Location</th>
                  <th class="py-3 px-4">Contact</th>
                  <th class="py-3 px-4">Vault &amp; Limits</th>
                  <th class="py-3 px-4">Status</th>
                  <th class="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-gray-100">
                @for (b of filteredBranches(); track b['id']) {
                  <tr class="hover:bg-gray-50">
                    <td class="py-3.5 px-4">
                      <div class="font-bold text-gray-900">{{ b['branch_name'] }}</div>
                      <div class="text-xs font-mono text-gray-500">
                        {{ b['branch_code'] }} • {{ b['branch_type'] || 'BRANCH' }}
                        @if (b['rbi_branch_code']) {
                          • RBI: {{ b['rbi_branch_code'] }}
                        }
                      </div>
                    </td>
                    <td class="py-3.5 px-4 text-xs text-gray-700">
                      <div>{{ b['city'] || '-' }}, {{ b['state'] || '-' }}</div>
                      <div class="text-gray-500 font-mono">{{ b['pincode'] || '-' }} {{ b['region_code'] ? '• ' + b['region_code'] : '' }}</div>
                    </td>
                    <td class="py-3.5 px-4 text-xs text-gray-700">
                      <div>{{ b['contact_phone'] || '-' }}</div>
                      <div class="text-gray-500 truncate max-w-[180px]">{{ b['contact_email'] || '-' }}</div>
                    </td>
                    <td class="py-3.5 px-4 text-xs text-gray-700">
                      <div>
                        <span
                          class="px-2 py-0.5 rounded-full text-[10px] font-bold"
                          [ngClass]="b['has_vault'] ? 'bg-indigo-100 text-indigo-700' : 'bg-gray-100 text-gray-600'"
                        >
                          {{ b['has_vault'] ? 'Vault: ' + (b['vault_capacity_kg'] || 0) + ' kg' : 'No Vault' }}
                        </span>
                      </div>
                      <div class="text-gray-500 mt-1 font-mono">
                        Cash: ₹{{ b['daily_cash_limit'] || 0 | number }}
                      </div>
                    </td>
                    <td class="py-3.5 px-4">
                      <span
                        class="px-2.5 py-0.5 rounded-full text-xs font-semibold"
                        [ngClass]="{
                          'bg-emerald-100 text-emerald-700': b['status'] === 'ACTIVE',
                          'bg-amber-100 text-amber-800': b['status'] === 'INACTIVE',
                          'bg-rose-100 text-rose-700': b['status'] === 'CLOSED'
                        }"
                      >
                        {{ b['status'] || 'ACTIVE' }}
                      </span>
                    </td>
                    <td class="py-3.5 px-4 text-right space-x-2 whitespace-nowrap">
                      <button
                        type="button"
                        (click)="openEditModal(b)"
                        class="text-blue-600 hover:underline font-semibold text-xs cursor-pointer"
                      >
                        Edit
                      </button>
                      @if (b['status'] === 'ACTIVE') {
                        <button
                          type="button"
                          (click)="changeStatus(b, 'INACTIVE')"
                          class="text-amber-700 hover:underline font-semibold text-xs cursor-pointer"
                        >
                          Deactivate
                        </button>
                      } @else if (b['status'] !== 'CLOSED') {
                        <button
                          type="button"
                          (click)="changeStatus(b, 'ACTIVE')"
                          class="text-emerald-700 hover:underline font-semibold text-xs cursor-pointer"
                        >
                          Activate
                        </button>
                      }
                      @if (b['status'] !== 'CLOSED') {
                        <button
                          type="button"
                          (click)="changeStatus(b, 'CLOSED')"
                          class="text-rose-600 hover:underline font-semibold text-xs cursor-pointer"
                        >
                          Close
                        </button>
                      }
                    </td>
                  </tr>
                } @empty {
                  <tr>
                    <td colspan="6" class="py-10 text-center text-gray-500">No branches match your search.</td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        }
      </div>

      <!-- Previous Create / Edit Branch Modal (replaced by BranchRegistrationComponent above):
      @if (showModal()) {
        <div class="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <div class="bg-white rounded-2xl max-w-2xl w-full p-6 space-y-4 shadow-xl max-h-[90vh] overflow-y-auto">
            <div class="flex items-center justify-between border-b border-gray-100 pb-3">
              <h3 class="font-bold text-lg text-gray-900">
                {{ editingBranchId() ? 'Edit Branch' : 'Create New Branch' }}
              </h3>
              <button type="button" (click)="showModal.set(false)" class="text-gray-400 hover:text-gray-700 cursor-pointer">
                ✕
              </button>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
              <div>
                <label class="text-xs font-semibold text-gray-600 block mb-1">Branch Code *</label>
                <input
                  type="text"
                  [(ngModel)]="form.branch_code"
                  [disabled]="!!editingBranchId()"
                  placeholder="BR-MUM-01"
                  class="w-full px-3 py-2 rounded-lg border border-gray-300 font-mono disabled:bg-gray-100"
                />
              </div>
              <div>
                <label class="text-xs font-semibold text-gray-600 block mb-1">Branch Name *</label>
                <input
                  type="text"
                  [(ngModel)]="form.branch_name"
                  placeholder="Mumbai Fort Main Branch"
                  class="w-full px-3 py-2 rounded-lg border border-gray-300"
                />
              </div>
              <div>
                <label class="text-xs font-semibold text-gray-600 block mb-1">Branch Type</label>
                <select [(ngModel)]="form.branch_type" class="w-full px-3 py-2 rounded-lg border border-gray-300 bg-white">
                  <option value="HEAD_OFFICE">Head Office</option>
                  <option value="REGIONAL">Regional Office</option>
                  <option value="BRANCH">Branch</option>
                  <option value="SERVICE_CENTER">Service Center</option>
                  <option value="VIRTUAL">Virtual</option>
                </select>
              </div>
              <div>
                <label class="text-xs font-semibold text-gray-600 block mb-1">Region Code</label>
                <input
                  type="text"
                  [(ngModel)]="form.region_code"
                  placeholder="WEST / NORTH / SOUTH"
                  class="w-full px-3 py-2 rounded-lg border border-gray-300 font-mono"
                />
              </div>
              <div>
                <label class="text-xs font-semibold text-gray-600 block mb-1">RBI Branch Code</label>
                <input type="text" [(ngModel)]="form.rbi_branch_code" class="w-full px-3 py-2 rounded-lg border border-gray-300 font-mono" />
              </div>
              <div>
                <label class="text-xs font-semibold text-gray-600 block mb-1">IFSC Code</label>
                <input type="text" [(ngModel)]="form.ifsc_code" class="w-full px-3 py-2 rounded-lg border border-gray-300 font-mono" />
              </div>
              <div class="sm:col-span-2">
                <label class="text-xs font-semibold text-gray-600 block mb-1">Address Line 1</label>
                <input type="text" [(ngModel)]="form.address_line1" class="w-full px-3 py-2 rounded-lg border border-gray-300" />
              </div>
              <div>
                <label class="text-xs font-semibold text-gray-600 block mb-1">City *</label>
                <input type="text" [(ngModel)]="form.city" class="w-full px-3 py-2 rounded-lg border border-gray-300" />
              </div>
              <div class="grid grid-cols-2 gap-2">
                <div>
                  <label class="text-xs font-semibold text-gray-600 block mb-1">State *</label>
                  <input type="text" [(ngModel)]="form.state" class="w-full px-3 py-2 rounded-lg border border-gray-300" />
                </div>
                <div>
                  <label class="text-xs font-semibold text-gray-600 block mb-1">PIN Code</label>
                  <input type="text" [(ngModel)]="form.pincode" class="w-full px-3 py-2 rounded-lg border border-gray-300 font-mono" />
                </div>
              </div>
              <div>
                <label class="text-xs font-semibold text-gray-600 block mb-1">Contact Phone</label>
                <input type="text" [(ngModel)]="form.contact_phone" class="w-full px-3 py-2 rounded-lg border border-gray-300 font-mono" />
              </div>
              <div>
                <label class="text-xs font-semibold text-gray-600 block mb-1">Contact Email</label>
                <input type="email" [(ngModel)]="form.contact_email" class="w-full px-3 py-2 rounded-lg border border-gray-300" />
              </div>
              <div>
                <label class="text-xs font-semibold text-gray-600 block mb-1">Daily Cash Limit (₹)</label>
                <input type="number" [(ngModel)]="form.daily_cash_limit" class="w-full px-3 py-2 rounded-lg border border-gray-300 font-mono" />
              </div>
              <div>
                <label class="text-xs font-semibold text-gray-600 block mb-1">Max Loan Sanction Limit (₹)</label>
                <input type="number" [(ngModel)]="form.max_loan_sanction_limit" class="w-full px-3 py-2 rounded-lg border border-gray-300 font-mono" />
              </div>
              <div>
                <label class="text-xs font-semibold text-gray-600 block mb-1">Vault Capacity (kg)</label>
                <input type="number" [(ngModel)]="form.vault_capacity_kg" class="w-full px-3 py-2 rounded-lg border border-gray-300 font-mono" />
              </div>
              <div class="flex flex-wrap items-center gap-4 pt-4 text-xs font-semibold text-gray-700">
                <label class="inline-flex items-center gap-1.5 cursor-pointer">
                  <input type="checkbox" [(ngModel)]="form.has_vault" class="rounded border-gray-300" />
                  Strong Room / Vault
                </label>
                <label class="inline-flex items-center gap-1.5 cursor-pointer">
                  <input type="checkbox" [(ngModel)]="form.cctv_installed" class="rounded border-gray-300" />
                  CCTV Installed
                </label>
                <label class="inline-flex items-center gap-1.5 cursor-pointer">
                  <input type="checkbox" [(ngModel)]="form.xrf_machine" class="rounded border-gray-300" />
                  XRF Gold Purity Machine
                </label>
              </div>
            </div>

            <div class="flex justify-end gap-2 pt-3 border-t border-gray-100">
              <button
                type="button"
                (click)="showModal.set(false)"
                class="px-4 py-2 rounded-lg border border-gray-300 text-sm cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                [disabled]="saving()"
                (click)="saveBranch()"
                class="px-4 py-2 rounded-lg bg-slate-900 hover:bg-emerald-600 disabled:opacity-50 text-white text-sm font-semibold cursor-pointer"
              >
                {{ saving() ? 'Saving...' : (editingBranchId() ? 'Update Branch' : 'Create Branch') }}
              </button>
            </div>
          </div>
        </div>
      }
      -->
    </div>
    }
  `,
})
export class BranchManagementComponent implements OnInit {
  private http = inject(HttpClient);
  private router = inject(Router);
  private toast = inject(ToastService);

  readonly loading = signal(false);
  readonly branches = signal<Record<string, any>[]>([]);
  readonly regions = signal<Record<string, any>[]>([]);
  readonly searchTerm = signal('');
  readonly statusFilter = signal('ALL');

  // New BranchRegistrationComponent form view state:
  readonly showRegistrationForm = signal(false);
  readonly selectedBranch = signal<Record<string, any> | null>(null);

  // Previous inline modal state (kept commented out for reference):
  // readonly saving = signal(false);
  // readonly showModal = signal(false);
  // readonly editingBranchId = signal<string | null>(null);
  // form = this.emptyForm();

  readonly activeCount = computed(
    () => this.branches().filter((b) => (b['status'] || 'ACTIVE') === 'ACTIVE').length,
  );
  readonly vaultCount = computed(() => this.branches().filter((b) => !!b['has_vault']).length);
  readonly filteredBranches = computed(() => {
    const q = this.searchTerm().trim().toLowerCase();
    const st = this.statusFilter();
    return this.branches().filter((b) => {
      if (st !== 'ALL' && (b['status'] || 'ACTIVE') !== st) return false;
      if (!q) return true;
      return (
        String(b['branch_code'] || '').toLowerCase().includes(q) ||
        String(b['branch_name'] || '').toLowerCase().includes(q) ||
        String(b['city'] || '').toLowerCase().includes(q) ||
        String(b['state'] || '').toLowerCase().includes(q)
      );
    });
  });

  private api(path: string): string {
    return `${getAppEnv().apiBaseUrl}${path}`;
  }

  // New handlers opening BranchRegistrationComponent for Create and Edit:
  openCreateModal(): void {
    this.selectedBranch.set(null);
    this.showRegistrationForm.set(true);
  }

  openEditModal(b: Record<string, any>): void {
    this.selectedBranch.set(b);
    this.showRegistrationForm.set(true);
  }

  closeRegistrationForm(): void {
    this.showRegistrationForm.set(false);
    this.selectedBranch.set(null);
  }

  onBranchSaved(): void {
    this.closeRegistrationForm();
    this.loadData();
  }

  // Previous inline modal form helper & save handler (kept commented out):
  // private emptyForm() {
  //   return {
  //     branch_code: '',
  //     branch_name: '',
  //     branch_type: 'BRANCH',
  //     region_code: '',
  //     rbi_branch_code: '',
  //     ifsc_code: '',
  //     address_line1: '',
  //     city: '',
  //     state: '',
  //     pincode: '',
  //     contact_phone: '',
  //     contact_email: '',
  //     daily_cash_limit: 500000,
  //     max_loan_sanction_limit: 2500000,
  //     vault_capacity_kg: 50,
  //     has_vault: true,
  //     cctv_installed: true,
  //     xrf_machine: true,
  //   };
  // }
  //
  // openCreateModal(): void {
  //   this.editingBranchId.set(null);
  //   this.form = this.emptyForm();
  //   this.showModal.set(true);
  // }
  //
  // openEditModal(b: Record<string, any>): void {
  //   this.editingBranchId.set(String(b['id']));
  //   this.form = {
  //     branch_code: b['branch_code'] || '',
  //     branch_name: b['branch_name'] || '',
  //     branch_type: b['branch_type'] || 'BRANCH',
  //     region_code: b['region_code'] || '',
  //     rbi_branch_code: b['rbi_branch_code'] || '',
  //     ifsc_code: b['ifsc_code'] || '',
  //     address_line1: b['address_line1'] || '',
  //     city: b['city'] || '',
  //     state: b['state'] || '',
  //     pincode: b['pincode'] || '',
  //     contact_phone: b['contact_phone'] || '',
  //     contact_email: b['contact_email'] || '',
  //     daily_cash_limit: Number(b['daily_cash_limit'] ?? 500000),
  //     max_loan_sanction_limit: Number(b['max_loan_sanction_limit'] ?? 2500000),
  //     vault_capacity_kg: Number(b['vault_capacity_kg'] ?? 0),
  //     has_vault: Boolean(b['has_vault']),
  //     cctv_installed: Boolean(b['cctv_installed']),
  //     xrf_machine: Boolean(b['xrf_machine']),
  //   };
  //   this.showModal.set(true);
  // }
  //
  // saveBranch(): void {
  //   if (!this.form.branch_code.trim() || !this.form.branch_name.trim()) {
  //     this.toast.error('Branch Code and Branch Name are required');
  //     return;
  //   }
  //   this.saving.set(true);
  //   const editId = this.editingBranchId();
  //   const req$ = editId
  //     ? this.http.put<any>(this.api(API_ENDPOINTS.BRANCHES.BY_ID(editId)), this.form)
  //     : this.http.post<any>(this.api(API_ENDPOINTS.BRANCHES.BASE), this.form);
  //
  //   req$.subscribe({
  //     next: (res) => {
  //       this.saving.set(false);
  //       if (res?.ok === false) {
  //         this.toast.error(res?.message || 'Failed to save branch');
  //         return;
  //       }
  //       this.showModal.set(false);
  //       this.toast.success(editId ? 'Branch updated' : 'Branch created');
  //       this.loadData();
  //     },
  //     error: (err) => {
  //       this.saving.set(false);
  //       this.toast.error('Failed to save branch', {
  //         description: err?.error?.message || err?.message || `HTTP ${err?.status || 500}`,
  //       });
  //     },
  //   });
  // }

  ngOnInit(): void {
    this.loadData();
  }

  loadData(): void {
    this.loading.set(true);
    forkJoin({
      branches: this.http.get<any>(this.api(`${API_ENDPOINTS.BRANCHES.BASE}?page=1&page_size=100`)).pipe(catchError(() => of(null))),
      regions: this.http.get<any>(this.api(API_ENDPOINTS.BRANCHES.REGIONS)).pipe(catchError(() => of(null))),
    }).subscribe(({ branches, regions }) => {
      this.loading.set(false);
      const list = branches?.branches ?? branches?.items ?? [];
      if (Array.isArray(list)) this.branches.set(list);
      const regList = regions?.regions ?? [];
      if (Array.isArray(regList)) this.regions.set(regList);
    });
  }

  changeStatus(b: Record<string, any>, status: 'ACTIVE' | 'INACTIVE' | 'CLOSED'): void {
    const id = String(b['id']);
    this.http
      .patch<any>(this.api(API_ENDPOINTS.BRANCHES.STATUS(id)), { status })
      .subscribe({
        next: (res) => {
          if (res?.ok === false) {
            this.toast.error(res?.message || 'Failed to update branch status');
            return;
          }
          this.toast.success(`Branch ${b['branch_code']} marked ${status}`);
          this.loadData();
        },
        error: (err) => {
          this.toast.error('Failed to update branch status', {
            description: err?.error?.message || err?.message,
          });
        },
      });
  }

  goBack(): void {
    this.router.navigate(['/admin-console']);
  }
}
