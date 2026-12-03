import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { catchError, forkJoin, of } from 'rxjs';
import { API_ENDPOINTS } from '../../../core/api/api.config';
import { getAppEnv } from '../../../core/config/app-env';
import { ToastService } from '../../../shared/services/toast.service';

@Component({
  selector: 'app-workflow-setup',
  standalone: true,
  imports: [CommonModule, FormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="p-6 max-w-7xl mx-auto space-y-6">
      <div class="flex flex-wrap items-center justify-between gap-4">
        <div>
          <button
            type="button"
            (click)="goBack()"
            class="text-xs font-semibold text-gray-600 hover:text-gray-900 mb-2 inline-flex items-center gap-1 cursor-pointer"
          >
            ← Back to Functional Setup
          </button>
          <h1 class="text-2xl font-bold text-gray-900">Workflows, Stages &amp; Approval Matrix</h1>
          <p class="text-sm text-gray-600">
            Define Gold Loan maker-checker workflows, publish/disable stages, and configure amount-based approval rules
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

      <!-- Tabs -->
      <div class="flex gap-2 border-b border-gray-200 pb-2 text-xs font-semibold">
        <button
          type="button"
          (click)="activeTab.set('workflows')"
          class="px-4 py-2 rounded-lg cursor-pointer"
          [ngClass]="activeTab() === 'workflows' ? 'bg-slate-900 text-white' : 'bg-white border border-gray-200 text-gray-700'"
        >
          Workflow Definitions ({{ workflows().length }})
        </button>
        <button
          type="button"
          (click)="activeTab.set('matrix')"
          class="px-4 py-2 rounded-lg cursor-pointer"
          [ngClass]="activeTab() === 'matrix' ? 'bg-slate-900 text-white' : 'bg-white border border-gray-200 text-gray-700'"
        >
          Approval Matrix &amp; Authority Slabs ({{ matrixRules().length }})
        </button>
      </div>

      @if (activeTab() === 'workflows') {
        <!-- Create Workflow Definition -->
        <div class="bg-white border border-gray-200 rounded-xl p-5 space-y-3">
          <h3 class="font-bold text-sm text-gray-900">Create Workflow Definition</h3>
          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 text-xs">
            <input type="text" [(ngModel)]="wfForm.workflow_code" placeholder="WF_GOLD_ORIGINATION" class="px-3 py-2 rounded-lg border border-gray-300 font-mono" />
            <input type="text" [(ngModel)]="wfForm.display_name" placeholder="Gold Loan Origination Flow" class="px-3 py-2 rounded-lg border border-gray-300" />
            <select [(ngModel)]="wfForm.module" class="px-3 py-2 rounded-lg border border-gray-300 bg-white">
              <option value="ORIGINATION">ORIGINATION</option>
              <option value="COLLATERAL">COLLATERAL (Appraisal &amp; Vault)</option>
              <option value="CREDIT">CREDIT (Checker Sanction)</option>
              <option value="SERVICING">SERVICING (Part-Release / Closure)</option>
              <option value="RECOVERY">RECOVERY (Delinquency &amp; Auction)</option>
            </select>
            <input type="text" [(ngModel)]="wfForm.description" placeholder="Maker -> Appraiser -> Checker -> Disbursement" class="px-3 py-2 rounded-lg border border-gray-300" />
            <button
              type="button"
              (click)="createWorkflow()"
              class="px-4 py-2 rounded-lg bg-slate-900 hover:bg-emerald-600 text-white font-semibold cursor-pointer"
            >
              + Create Workflow
            </button>
          </div>
        </div>

        <!-- Workflows Table -->
        <div class="bg-white border border-gray-200 rounded-xl overflow-hidden">
          <table class="w-full text-left border-collapse text-xs">
            <thead>
              <tr class="border-b border-gray-200 bg-gray-50 text-gray-500 font-semibold">
                <th class="py-3 px-4">Code</th>
                <th class="py-3 px-4">Workflow Name</th>
                <th class="py-3 px-4">Module</th>
                <th class="py-3 px-4">Version</th>
                <th class="py-3 px-4">Status</th>
                <th class="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-gray-100">
              @for (w of workflows(); track w['id']) {
                <tr class="hover:bg-gray-50">
                  <td class="py-3 px-4 font-mono font-semibold text-indigo-700">{{ w['workflow_code'] }}</td>
                  <td class="py-3 px-4">
                    <div class="font-bold text-gray-900">{{ w['display_name'] }}</div>
                    <div class="text-gray-500">{{ w['description'] || '-' }}</div>
                  </td>
                  <td class="py-3 px-4 font-mono text-gray-700">{{ w['module'] }}</td>
                  <td class="py-3 px-4 font-mono">v{{ w['version'] || 1 }}</td>
                  <td class="py-3 px-4">
                    <span
                      class="px-2 py-0.5 rounded-full text-[10px] font-bold"
                      [ngClass]="w['status'] === 'ACTIVE' || w['status'] === 'PUBLISHED' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-800'"
                    >
                      {{ w['status'] || 'DRAFT' }}
                    </span>
                  </td>
                  <td class="py-3 px-4 text-right space-x-2">
                    @if (w['status'] !== 'ACTIVE' && w['status'] !== 'PUBLISHED') {
                      <button type="button" (click)="publishWorkflow(w['id'])" class="text-emerald-700 hover:underline font-semibold cursor-pointer">
                        Publish
                      </button>
                    } @else {
                      <button type="button" (click)="disableWorkflow(w['id'])" class="text-rose-600 hover:underline font-semibold cursor-pointer">
                        Disable
                      </button>
                    }
                  </td>
                </tr>
              } @empty {
                <tr>
                  <td colspan="6" class="py-8 text-center text-gray-400">No workflows configured yet. Create your first Gold Loan workflow above.</td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      }

      @if (activeTab() === 'matrix') {
        <!-- Add Approval Matrix Rule -->
        <div class="bg-white border border-gray-200 rounded-xl p-5 space-y-3">
          <h3 class="font-bold text-sm text-gray-900">Add / Update Approval Authority Slab</h3>
          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 text-xs">
            <select [(ngModel)]="ruleForm.module" class="px-3 py-2 rounded-lg border border-gray-300 bg-white">
              <option value="ORIGINATION">ORIGINATION</option>
              <option value="CREDIT">CREDIT (Sanction)</option>
              <option value="COLLATERAL">COLLATERAL</option>
              <option value="RECOVERY">RECOVERY (Auction/Waiver)</option>
            </select>
            <input type="number" [(ngModel)]="ruleForm.approval_level" placeholder="Level (1,2,3)" class="px-3 py-2 rounded-lg border border-gray-300 font-mono" />
            <input type="number" [(ngModel)]="ruleForm.min_amount" placeholder="Min ₹" class="px-3 py-2 rounded-lg border border-gray-300 font-mono" />
            <input type="number" [(ngModel)]="ruleForm.max_amount" placeholder="Max ₹" class="px-3 py-2 rounded-lg border border-gray-300 font-mono" />
            <select [(ngModel)]="ruleForm.required_role_code" class="px-3 py-2 rounded-lg border border-gray-300 bg-white">
              @for (r of roles(); track r['role_code']) {
                <option [value]="r['role_code']">{{ r['display_name'] || r['role_code'] }}</option>
              }
              @if (roles().length === 0) {
                <option value="CHECKER">CHECKER</option>
                <option value="BRANCH_MANAGER">BRANCH_MANAGER</option>
              }
            </select>
            <button
              type="button"
              (click)="saveApprovalRule()"
              class="px-4 py-2 rounded-lg bg-slate-900 hover:bg-emerald-600 text-white font-semibold cursor-pointer"
            >
              + Save Rule
            </button>
          </div>
          <div class="flex flex-wrap gap-4 text-xs text-gray-700 pt-1">
            <label class="inline-flex items-center gap-1.5 cursor-pointer">
              <input type="checkbox" [(ngModel)]="ruleForm.branch_restricted" class="rounded border-gray-300" />
              Branch Restricted
            </label>
            <label class="inline-flex items-center gap-1.5 cursor-pointer">
              <input type="checkbox" [(ngModel)]="ruleForm.prohibit_self_approval" class="rounded border-gray-300" />
              Prohibit Self-Approval (Maker ≠ Checker)
            </label>
            <label class="inline-flex items-center gap-1.5 cursor-pointer">
              SLA Escalation (mins):
              <input type="number" [(ngModel)]="ruleForm.escalation_minutes" class="w-20 px-2 py-1 rounded border border-gray-300 font-mono" />
            </label>
          </div>
        </div>

        <!-- Approval Matrix Table -->
        <div class="bg-white border border-gray-200 rounded-xl overflow-hidden">
          <table class="w-full text-left border-collapse text-xs">
            <thead>
              <tr class="border-b border-gray-200 bg-gray-50 text-gray-500 font-semibold">
                <th class="py-3 px-4">Module</th>
                <th class="py-3 px-4">Level</th>
                <th class="py-3 px-4">Amount Slab (₹)</th>
                <th class="py-3 px-4">Required Role</th>
                <th class="py-3 px-4">Controls</th>
                <th class="py-3 px-4">SLA</th>
                <th class="py-3 px-4">Status</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-gray-100">
              @for (r of matrixRules(); track r['id']) {
                <tr class="hover:bg-gray-50">
                  <td class="py-3 px-4 font-mono font-semibold text-indigo-700">{{ r['module'] }}</td>
                  <td class="py-3 px-4 font-mono">Level {{ r['approval_level'] }}</td>
                  <td class="py-3 px-4 font-mono">₹{{ r['min_amount'] | number }} – {{ r['max_amount'] ? '₹' + (r['max_amount'] | number) : 'Unlimited' }}</td>
                  <td class="py-3 px-4 font-mono font-bold text-gray-900">{{ r['required_role_code'] }}</td>
                  <td class="py-3 px-4 text-gray-600">
                    {{ r['branch_restricted'] ? 'Branch Scoped' : 'All Branches' }} •
                    {{ r['prohibit_self_approval'] ? 'Maker≠Checker' : 'Self-Approve OK' }}
                  </td>
                  <td class="py-3 px-4 font-mono">{{ r['escalation_minutes'] }} min</td>
                  <td class="py-3 px-4">
                    <span class="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 text-[10px] font-bold">{{ r['status'] || 'ACTIVE' }}</span>
                  </td>
                </tr>
              } @empty {
                <tr>
                  <td colspan="7" class="py-8 text-center text-gray-400">No approval matrix rules defined yet.</td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      }
    </div>
  `,
})
export class WorkflowSetupComponent implements OnInit {
  private http = inject(HttpClient);
  private router = inject(Router);
  private toast = inject(ToastService);

  readonly activeTab = signal<'workflows' | 'matrix'>('workflows');
  readonly workflows = signal<Record<string, any>[]>([]);
  readonly matrixRules = signal<Record<string, any>[]>([]);
  readonly roles = signal<Record<string, any>[]>([]);

  wfForm = {
    workflow_code: '',
    display_name: '',
    module: 'ORIGINATION',
    description: '',
  };

  ruleForm = {
    module: 'CREDIT',
    approval_level: 1,
    min_amount: 0,
    max_amount: 500000,
    required_role_code: 'CHECKER',
    branch_restricted: true,
    prohibit_self_approval: true,
    escalation_minutes: 240,
  };

  private api(path: string): string {
    return `${getAppEnv().apiBaseUrl}${path}`;
  }

  ngOnInit(): void {
    this.loadAll();
  }

  loadAll(): void {
    forkJoin({
      defs: this.http.get<any>(this.api(API_ENDPOINTS.WORKFLOW.DEFINITIONS)).pipe(catchError(() => of(null))),
      matrix: this.http.get<any>(this.api(API_ENDPOINTS.WORKFLOW.APPROVAL_MATRIX)).pipe(catchError(() => of(null))),
      roles: this.http.get<any>(this.api(API_ENDPOINTS.ROLES.BASE)).pipe(catchError(() => of(null))),
    }).subscribe(({ defs, matrix, roles }) => {
      const defRows = defs?.definitions ?? defs?.workflows ?? [];
      if (Array.isArray(defRows)) this.workflows.set(defRows);
      const ruleRows = matrix?.rules ?? [];
      if (Array.isArray(ruleRows)) this.matrixRules.set(ruleRows);
      const roleRows = roles?.roles ?? roles?.items ?? [];
      if (Array.isArray(roleRows)) {
        this.roles.set(roleRows);
        if (roleRows.length > 0 && !this.ruleForm.required_role_code) {
          this.ruleForm.required_role_code = String(roleRows[0].role_code);
        }
      }
    });
  }

  createWorkflow(): void {
    if (!this.wfForm.workflow_code.trim() || !this.wfForm.display_name.trim()) {
      this.toast.error('Workflow Code and Display Name are required');
      return;
    }
    this.http
      .post<any>(this.api(API_ENDPOINTS.WORKFLOW.DEFINITIONS), {
        ...this.wfForm,
        workflow_code: this.wfForm.workflow_code.trim().toUpperCase(),
      })
      .subscribe({
        next: () => {
          this.toast.success('Workflow definition created');
          this.wfForm = { workflow_code: '', display_name: '', module: 'ORIGINATION', description: '' };
          this.loadAll();
        },
        error: () => this.toast.error('Failed to create workflow definition'),
      });
  }

  publishWorkflow(id: string): void {
    this.http.post<any>(this.api(API_ENDPOINTS.WORKFLOW.PUBLISH(id)), {}).subscribe({
      next: () => {
        this.toast.success('Workflow published');
        this.loadAll();
      },
      error: () => this.toast.error('Failed to publish workflow'),
    });
  }

  disableWorkflow(id: string): void {
    this.http.post<any>(this.api(API_ENDPOINTS.WORKFLOW.DISABLE(id)), {}).subscribe({
      next: () => {
        this.toast.info('Workflow disabled');
        this.loadAll();
      },
      error: () => this.toast.error('Failed to disable workflow'),
    });
  }

  saveApprovalRule(): void {
    this.http.put<any>(this.api(API_ENDPOINTS.WORKFLOW.APPROVAL_MATRIX), this.ruleForm).subscribe({
      next: () => {
        this.toast.success('Approval matrix rule saved');
        this.loadAll();
      },
      error: () => this.toast.error('Failed to save approval rule'),
    });
  }

  goBack(): void {
    this.router.navigate(['/admin-console/functional-setup']);
  }
}

