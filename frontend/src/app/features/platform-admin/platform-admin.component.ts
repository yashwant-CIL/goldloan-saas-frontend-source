import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Component, OnDestroy, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { API_ENDPOINTS } from '../../core/api/api.config';
import { getAppEnv } from '../../core/config/app-env';
import { ToastService } from '../../shared/services/toast.service';

type PlatformTab = 'approvals' | 'usage' | 'traffic' | 'issues' | 'config' | 'plans';

@Component({
  selector: 'app-platform-admin',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="space-y-6">
      <!-- Header & Global Telemetry Filters -->
      <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div>
          <span class="text-xs font-bold uppercase tracking-wider text-blue-600">
            SaaS Platform Operator Console • Technical Observability & Governance Only
          </span>
          <h1 class="text-2xl font-black text-slate-900">
            Multi-Tenant Technical Health, Module Usage & Approval Control
          </h1>
          <p class="text-xs text-slate-500 mt-0.5">
            Strict tenant data isolation enforced — displays technical telemetry, ingress/egress, active sessions, and onboarding approvals without NBFC customer/loan records.
          </p>
        </div>

        <div class="flex flex-wrap items-center gap-2">
          <select
            [(ngModel)]="selectedTenantFilter"
            (ngModelChange)="loadTelemetry()"
            class="px-3 py-2 rounded-xl bg-white border border-slate-300 text-xs font-semibold"
          >
            <option value="">All NBFC Tenants</option>
            @for (t of tenants(); track t['id']) {
              <option [value]="t['id']">{{ t['tenant_code'] }} — {{ t['display_name'] }}</option>
            }
          </select>

          <select
            [(ngModel)]="windowHours"
            (ngModelChange)="loadTelemetry()"
            class="px-3 py-2 rounded-xl bg-white border border-slate-300 text-xs font-semibold"
          >
            <option [ngValue]="1">Last 1 Hour</option>
            <option [ngValue]="24">Last 24 Hours</option>
            <option [ngValue]="72">Last 3 Days</option>
            <option [ngValue]="168">Last 7 Days</option>
          </select>

          <button
            type="button"
            (click)="autoRefresh.set(!autoRefresh())"
            class="px-3 py-2 rounded-xl text-xs font-bold border cursor-pointer"
            [ngClass]="autoRefresh() ? 'bg-emerald-50 border-emerald-300 text-emerald-800' : 'bg-white border-slate-300 text-slate-600'"
          >
            {{ autoRefresh() ? '● Live 15s ON' : '○ Live 15s OFF' }}
          </button>

          <button
            type="button"
            (click)="loadAll()"
            class="px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold hover:bg-blue-700 cursor-pointer"
          >
            ↻ Refresh Telemetry
          </button>
        </div>
      </div>

      <!-- KPI Summary Cards -->
      <div class="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4">
        <div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-2xs">
          <div class="text-[11px] text-slate-500 font-semibold uppercase">Tenants (Active / Total)</div>
          <div class="text-2xl font-black text-slate-900 mt-1">
            <span class="text-emerald-700">{{ summary()?.['tenants']?.['active'] ?? 0 }}</span>
            <span class="text-slate-400 text-base"> / {{ summary()?.['tenants']?.['total'] ?? 0 }}</span>
          </div>
          <div class="text-[11px] text-amber-700 font-semibold mt-0.5">
            {{ telemetryOverview()?.['pending_registrations'] ?? 0 }} onboarding pending
          </div>
        </div>

        <div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-2xs">
          <div class="text-[11px] text-slate-500 font-semibold uppercase">Active Sessions / Users</div>
          <div class="text-2xl font-black text-blue-700 mt-1">
            {{ telemetryOverview()?.['active_sessions'] ?? 0 }}
            <span class="text-slate-400 text-base">/ {{ telemetryOverview()?.['active_members'] ?? 0 }}</span>
          </div>
          <div class="text-[11px] text-slate-500 mt-0.5">Live JWT + DB capability</div>
        </div>

        <div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-2xs">
          <div class="text-[11px] text-slate-500 font-semibold uppercase">API Requests ({{ windowHours }}h)</div>
          <div class="text-2xl font-black text-slate-900 mt-1">
            {{ telemetryOverview()?.['traffic']?.['total_requests'] ?? 0 }}
          </div>
          <div class="text-[11px] text-slate-500 mt-0.5">
            Avg {{ telemetryOverview()?.['traffic']?.['avg_latency_ms'] ?? 0 }}ms • P95 {{ telemetryOverview()?.['traffic']?.['p95_latency_ms'] ?? 0 }}ms
          </div>
        </div>

        <div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-2xs">
          <div class="text-[11px] text-slate-500 font-semibold uppercase">Data Ingress (In)</div>
          <div class="text-2xl font-black text-indigo-700 mt-1">
            {{ formatBytes(telemetryOverview()?.['traffic']?.['ingress_bytes']) }}
          </div>
          <div class="text-[11px] text-slate-500 mt-0.5">Inbound HTTP payloads</div>
        </div>

        <div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-2xs">
          <div class="text-[11px] text-slate-500 font-semibold uppercase">Data Egress (Out)</div>
          <div class="text-2xl font-black text-teal-700 mt-1">
            {{ formatBytes(telemetryOverview()?.['traffic']?.['egress_bytes']) }}
          </div>
          <div class="text-[11px] text-slate-500 mt-0.5">Outbound API responses</div>
        </div>

        <div class="bg-white border border-slate-200 rounded-2xl p-4 shadow-2xs">
          <div class="text-[11px] text-slate-500 font-semibold uppercase">Issues & Escalations</div>
          <div class="text-2xl font-black text-rose-700 mt-1">
            {{ (telemetryOverview()?.['traffic']?.['server_errors_5xx'] ?? 0) + (telemetryOverview()?.['security_violations'] ?? 0) }}
          </div>
          <div class="text-[11px] text-slate-500 mt-0.5">
            4xx: {{ telemetryOverview()?.['traffic']?.['client_errors_4xx'] ?? 0 }} • IAM Pending: {{ telemetryOverview()?.['pending_change_approvals'] ?? 0 }}
          </div>
        </div>
      </div>

      <!-- Platform Admin Console Shell (Sidebar + Main Workspace matching Tenant Management System v1) -->
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <aside class="lg:col-span-3 xl:col-span-2 bg-white border border-slate-200 rounded-2xl p-3 shadow-2xs space-y-4 lg:sticky lg:top-20">
          @for (grp of navGroups; track grp.group) {
            <div class="space-y-1">
              <div class="px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                {{ grp.group }}
              </div>
              @for (item of grp.items; track item.label) {
                <button
                  type="button"
                  (click)="activeTab.set(item.tab)"
                  class="w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer text-left"
                  [ngClass]="
                    activeTab() === item.tab
                      ? 'bg-blue-600 text-white shadow-xs'
                      : 'text-slate-700 hover:bg-slate-100'
                  "
                >
                  <span class="truncate">{{ item.label }}</span>
                  @if (item.badgeKey === 'approvals' && pendingTotalBadge() > 0) {
                    <span
                      class="px-1.5 py-0.5 rounded-full text-[10px] font-bold"
                      [ngClass]="activeTab() === item.tab ? 'bg-white/20 text-white' : 'bg-amber-100 text-amber-800'"
                    >
                      {{ pendingTotalBadge() }}
                    </span>
                  }
                  @if (item.badgeKey === 'issues' && issuesTotalBadge() > 0) {
                    <span
                      class="px-1.5 py-0.5 rounded-full text-[10px] font-bold"
                      [ngClass]="activeTab() === item.tab ? 'bg-white/20 text-white' : 'bg-rose-100 text-rose-800'"
                    >
                      {{ issuesTotalBadge() }}
                    </span>
                  }
                </button>
              }
            </div>
          }
        </aside>

        <div class="lg:col-span-9 xl:col-span-10 space-y-6">

      <!-- TAB 1: Tenant Approvals & Lifecycle -->
      @if (activeTab() === 'approvals') {
        <div class="grid grid-cols-1 xl:grid-cols-3 gap-6">
          <div class="xl:col-span-2 space-y-6">
            <!-- Pending & Submitted NBFC Registrations -->
            <section class="bg-white border border-slate-200 rounded-2xl p-5 shadow-2xs space-y-4">
              <div class="flex items-center justify-between">
                <h2 class="text-base font-black text-slate-900">NBFC Onboarding Registrations & Activation Queue</h2>
                <span class="text-xs text-slate-500">{{ registrations().length }} registration(s)</span>
              </div>

              <div class="overflow-x-auto">
                <table class="w-full text-xs text-left">
                  <thead class="bg-slate-50 text-slate-600 uppercase text-[10px]">
                    <tr>
                      <th class="px-3 py-2">Code</th>
                      <th class="px-3 py-2">NBFC Legal Name</th>
                      <th class="px-3 py-2">Root Superuser</th>
                      <th class="px-3 py-2">RBI Layer</th>
                      <th class="px-3 py-2">Status</th>
                      <th class="px-3 py-2 text-right">Inspect</th>
                    </tr>
                  </thead>
                  <tbody class="divide-y divide-slate-100">
                    @for (reg of registrations(); track reg['id']) {
                      <tr class="hover:bg-slate-50/70">
                        <td class="px-3 py-2.5 font-mono font-bold text-blue-700">{{ reg['tenant_code'] }}</td>
                        <td class="px-3 py-2.5 font-semibold text-slate-900">{{ reg['legal_name'] }}</td>
                        <td class="px-3 py-2.5 font-mono text-[11px] text-slate-700">
                          {{ reg['initial_admin_username'] || reg['initial_admin_email'] || '-' }}
                        </td>
                        <td class="px-3 py-2.5 text-slate-600">{{ reg['rbi_layer'] }}</td>
                        <td class="px-3 py-2.5">
                          <span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-50 text-indigo-800">
                            {{ reg['status'] }}
                          </span>
                        </td>
                        <td class="px-3 py-2.5 text-right">
                          <button
                            type="button"
                            (click)="selectEntity(reg['id'], 'REGISTRATION')"
                            class="px-3 py-1 rounded-lg bg-slate-900 text-white text-[11px] font-bold cursor-pointer hover:bg-blue-600"
                          >
                            Review →
                          </button>
                        </td>
                      </tr>
                    } @empty {
                      <tr>
                        <td colspan="6" class="px-3 py-6 text-center text-slate-400">No registrations found.</td>
                      </tr>
                    }
                  </tbody>
                </table>
              </div>
            </section>

            <!-- Provisioned NBFC Tenants Directory -->
            <section class="bg-white border border-slate-200 rounded-2xl p-5 shadow-2xs space-y-4">
              <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <h2 class="text-base font-black text-slate-900">Provisioned NBFC Tenants Directory</h2>
                <input
                  type="text"
                  [(ngModel)]="tenantSearch"
                  (ngModelChange)="loadTenants()"
                  placeholder="Search tenant..."
                  class="px-3 py-1.5 rounded-lg border border-slate-300 text-xs"
                />
              </div>

              <div class="overflow-x-auto">
                <table class="w-full text-xs text-left">
                  <thead class="bg-slate-50 text-slate-600 uppercase text-[10px]">
                    <tr>
                      <th class="px-3 py-2">Code</th>
                      <th class="px-3 py-2">Display Name</th>
                      <th class="px-3 py-2">Plan</th>
                      <th class="px-3 py-2">Users / Branches</th>
                      <th class="px-3 py-2">Status</th>
                      <th class="px-3 py-2 text-right">Governance</th>
                    </tr>
                  </thead>
                  <tbody class="divide-y divide-slate-100">
                    @for (t of tenants(); track t['id']) {
                      <tr class="hover:bg-slate-50/70">
                        <td class="px-3 py-2.5 font-mono font-bold text-slate-800">{{ t['tenant_code'] }}</td>
                        <td class="px-3 py-2.5 font-semibold text-slate-900">{{ t['display_name'] }}</td>
                        <td class="px-3 py-2.5 font-mono text-slate-600">{{ t['subscription_plan'] }}</td>
                        <td class="px-3 py-2.5 text-slate-600">{{ t['member_count'] ?? 0 }} / {{ t['branch_count'] ?? 0 }}</td>
                        <td class="px-3 py-2.5">
                          <span
                            class="px-2 py-0.5 rounded-full text-[10px] font-bold"
                            [ngClass]="t['status'] === 'ACTIVE' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'"
                          >
                            {{ t['status'] }}
                          </span>
                        </td>
                        <td class="px-3 py-2.5 text-right">
                          <button
                            type="button"
                            (click)="selectEntity(t['id'], 'TENANT')"
                            class="px-3 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 text-[11px] font-bold cursor-pointer"
                          >
                            Inspect
                          </button>
                        </td>
                      </tr>
                    }
                  </tbody>
                </table>
              </div>
            </section>

            <!-- Organization Legal & Profile Change Requests -->
            <section class="bg-white border border-slate-200 rounded-2xl p-5 shadow-2xs space-y-4">
              <div class="flex items-center justify-between">
                <div>
                  <h2 class="text-base font-black text-slate-900">Tenant Organization Update Approvals</h2>
                  <p class="text-[11px] text-slate-500">Legal entity, CIN, PAN, GSTIN &amp; RBI CoR edits submitted by Tenant Superusers</p>
                </div>
                <span class="text-xs text-slate-500">{{ orgChangeRequests().length }} request(s)</span>
              </div>
              <div class="space-y-3">
                @for (cr of orgChangeRequests(); track cr['id']) {
                  <div class="p-4 rounded-xl border border-slate-200 bg-slate-50/70 space-y-2">
                    <div class="flex items-center justify-between gap-2 flex-wrap">
                      <div>
                        <span class="text-xs font-mono font-bold text-blue-700 mr-2">{{ cr['tenant_code'] }}</span>
                        <span class="text-sm font-bold text-slate-900">{{ cr['tenant_name'] }}</span>
                        <p class="text-xs text-slate-600 mt-0.5">{{ cr['change_summary'] }}</p>
                      </div>
                      <span
                        class="px-2.5 py-0.5 rounded-full text-[10px] font-bold"
                        [ngClass]="{
                          'bg-amber-100 text-amber-800': cr['status'] === 'PENDING_PLATFORM_APPROVAL',
                          'bg-emerald-100 text-emerald-800': cr['status'] === 'APPROVED',
                          'bg-rose-100 text-rose-800': cr['status'] === 'REJECTED'
                        }"
                      >
                        {{ cr['status'] }}
                      </span>
                    </div>
                    <div class="text-[11px] text-slate-600">
                      Proposed Legal Name: <span class="font-semibold">{{ cr['proposed_payload']?.['legalName'] || '-' }}</span> •
                      CIN: <span class="font-mono">{{ cr['proposed_payload']?.['cin'] || '-' }}</span> •
                      GSTIN: <span class="font-mono">{{ cr['proposed_payload']?.['gstin'] || '-' }}</span>
                    </div>
                    @if ((cr['proposed_payload']?.['documentIds'] || []).length > 0) {
                      <div class="flex flex-wrap gap-1.5 pt-1">
                        @for (doc of cr['proposed_payload']['documentIds']; track doc['id']) {
                          <button
                            type="button"
                            (click)="downloadTenantProof(doc['id'], doc['file_name'])"
                            class="px-2.5 py-1 rounded-lg bg-white border border-slate-300 hover:bg-slate-100 text-[11px] font-semibold text-slate-800 cursor-pointer"
                          >
                            ⬇ {{ doc['document_type'] }} ({{ doc['file_name'] }})
                          </button>
                        }
                      </div>
                    }
                    @if (cr['status'] === 'PENDING_PLATFORM_APPROVAL') {
                      <div class="flex items-center gap-2 pt-1">
                        <button
                          type="button"
                          (click)="decideOrgChangeRequest(cr['id'], 'APPROVED')"
                          class="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold cursor-pointer"
                        >
                          Approve &amp; Apply
                        </button>
                        <button
                          type="button"
                          (click)="decideOrgChangeRequest(cr['id'], 'REJECTED')"
                          class="px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-[11px] font-bold cursor-pointer"
                        >
                          Reject
                        </button>
                      </div>
                    }
                  </div>
                } @empty {
                  <p class="text-xs text-slate-400 text-center py-4">No tenant organization change requests pending.</p>
                }
              </div>
            </section>
          </div>

          <!-- Right Column: Platform Governance Inspector -->
          <div class="space-y-6">
            @if (selectedId()) {
              <section class="bg-white border border-slate-200 rounded-2xl p-5 shadow-2xs space-y-4">
                <div>
                  <span class="text-[10px] font-bold uppercase tracking-wider text-blue-600">Platform Governance Action</span>
                  <h3 class="text-base font-black text-slate-900">
                    {{ selectedDetail()?.['tenant']?.['display_name'] || selectedDetail()?.['registration']?.['legal_name'] }}
                  </h3>
                  <p class="text-[11px] font-mono text-slate-500 break-all">{{ selectedId() }}</p>
                </div>

                @if (selectedDetail()?.['registration']) {
                  <div class="p-3 rounded-xl bg-blue-50/70 border border-blue-200 text-xs space-y-1">
                    <div class="font-bold text-blue-900 text-[11px] uppercase">Defined Tenant Superuser</div>
                    <div>
                      <strong>Username:</strong>
                      <span class="font-mono">{{ selectedDetail()!['registration']['initial_admin_username'] || '-' }}</span>
                    </div>
                    <div><strong>Email:</strong> {{ selectedDetail()!['registration']['initial_admin_email'] || '-' }}</div>
                    <div>
                      <strong>Keycloak ID:</strong>
                      <span class="font-mono text-[10px] break-all">{{ selectedDetail()!['registration']['initial_admin_keycloak_subject'] || 'Staged on registration/approval' }}</span>
                    </div>
                  </div>
                }

                @if (verification()?.['registration']) {
                  <div class="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-1">
                    <div><strong>Status:</strong> {{ verification()!['registration']['status'] }}</div>
                    <div><strong>RBI Reg No:</strong> {{ verification()!['registration']['rbi_registration_no'] || 'N/A' }}</div>
                    <div><strong>RBI Layer:</strong> {{ verification()!['registration']['rbi_layer'] }}</div>
                    <div>
                      <strong>Verified:</strong>
                      Email {{ verification()!['registration']['email_verified'] ? '✓' : '✗' }} •
                      Mobile {{ verification()!['registration']['mobile_verified'] ? '✓' : '✗' }}
                    </div>
                    <div><strong>Documents:</strong> {{ verification()!['documents']?.length ?? 0 }}</div>
                  </div>
                }

                @if (verification()?.['documents']?.length) {
                  <div class="space-y-1">
                    <div class="text-[11px] font-bold text-slate-600 uppercase">Submitted Statutory Docs</div>
                    @for (doc of verification()!['documents']; track doc['id']) {
                      <div class="px-2.5 py-1.5 rounded-lg bg-slate-50 border border-slate-100 text-[11px] flex justify-between">
                        <span class="font-semibold">{{ doc['document_type'] }}: {{ doc['file_name'] }}</span>
                        <span class="font-mono text-slate-500">{{ doc['approval_status'] }}</span>
                      </div>
                    }
                  </div>
                }

                <div>
                  <label class="block text-xs font-bold text-slate-700 mb-1">Review Notes / Suspension Reason</label>
                  <textarea
                    [(ngModel)]="actionNotes"
                    rows="2"
                    placeholder="Enter audit notes or reason for decision..."
                    class="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                  ></textarea>
                </div>

                <div class="grid grid-cols-2 gap-2 text-xs">
                  <button
                    type="button"
                    (click)="runLifecycleAction('approve')"
                    class="px-3 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold cursor-pointer"
                  >
                    ✓ Approve & Provision
                  </button>
                  <button
                    type="button"
                    (click)="runLifecycleAction('activate')"
                    class="px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold cursor-pointer"
                  >
                    ⚡ Activate Tenant
                  </button>
                  <button
                    type="button"
                    (click)="runLifecycleAction('request-information')"
                    class="px-3 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-bold cursor-pointer"
                  >
                    ? Request Info
                  </button>
                  <button
                    type="button"
                    (click)="runLifecycleAction('reject')"
                    class="px-3 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold cursor-pointer"
                  >
                    ✕ Reject
                  </button>
                  <button
                    type="button"
                    (click)="runLifecycleAction('suspend')"
                    class="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-900 text-white font-bold cursor-pointer"
                  >
                    ⏸ Suspend
                  </button>
                  <button
                    type="button"
                    (click)="runLifecycleAction('reactivate')"
                    class="px-3 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-bold cursor-pointer"
                  >
                    ▶ Reactivate
                  </button>
                  @if (selectedDetail()?.['tenant']) {
                    <button
                      type="button"
                      (click)="runBaseEnvSetup()"
                      class="col-span-2 px-3 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold cursor-pointer"
                    >
                      ⚙ Verify / Setup Base Tenant Environment
                    </button>
                    <button
                      type="button"
                      (click)="toggleTenantProcessing(!selectedDetail()!['tenant']['processing_halted'])"
                      class="col-span-2 px-3 py-2 rounded-xl text-white font-bold cursor-pointer"
                      [ngClass]="selectedDetail()!['tenant']['processing_halted'] ? 'bg-emerald-700 hover:bg-emerald-800' : 'bg-rose-700 hover:bg-rose-800'"
                    >
                      {{ selectedDetail()!['tenant']['processing_halted'] ? '▶ Resume All Tenant Processing' : '⛔ Stop All Tenant Processing & Revoke Sessions' }}
                    </button>
                  }
                </div>

                @if (envStatus()) {
                  <div class="pt-3 border-t border-slate-200 space-y-2 text-xs">
                    <div class="flex items-center justify-between">
                      <span class="font-bold text-slate-700 uppercase text-[11px]">Base Tenant Environment</span>
                      <span
                        class="px-2 py-0.5 rounded-full text-[10px] font-bold"
                        [ngClass]="envStatus()!['ready_for_superuser_login'] ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'"
                      >
                        {{ envStatus()!['ready_for_superuser_login'] ? 'READY FOR SUPERUSER LOGIN' : (envStatus()!['environment_ready'] ? 'ENV READY (ACTIVATE TENANT)' : 'INCOMPLETE') }}
                      </span>
                    </div>
                    <p class="text-[11px] text-slate-600">{{ envStatus()!['summary'] }}</p>
                    <div class="grid grid-cols-2 gap-1.5 text-[11px]">
                      <div class="p-1.5 rounded bg-slate-50">Tenant Record: <strong>{{ envStatus()!['tenant_exists'] ? '✓' : '✕' }}</strong></div>
                      <div class="p-1.5 rounded bg-slate-50">Superuser: <strong>{{ envStatus()!['superuser_exists'] ? '✓' : '✕' }}</strong></div>
                      <div class="p-1.5 rounded bg-slate-50">Tenant Admin Role: <strong>{{ envStatus()!['tenant_admin_role_exists'] ? '✓' : '✕' }}</strong></div>
                      <div class="p-1.5 rounded bg-slate-50">Assigned to SU: <strong>{{ envStatus()!['superuser_assigned_tenant_admin'] ? '✓' : '✕' }}</strong></div>
                      <div class="col-span-2 p-1.5 rounded bg-slate-50">
                        Tenant Administration Full-CRUD Pages: <strong>{{ envStatus()!['admin_pages_crud_count'] ?? 0 }}</strong>
                      </div>
                    </div>
                  </div>
                }

                @if (plans().length > 0 && selectedDetail()?.['tenant']) {
                  <div class="pt-3 border-t border-slate-200 space-y-2">
                    <label class="block text-xs font-bold text-slate-700">Subscription Plan Assignment</label>
                    <div class="flex gap-2">
                      <select [(ngModel)]="selectedPlanCode" class="flex-1 px-3 py-2 rounded-xl border border-slate-300 text-xs bg-white">
                        @for (p of plans(); track p['plan_code']) {
                          <option [value]="p['plan_code']">{{ p['plan_code'] }} — ₹{{ p['monthly_price_inr'] }}/mo</option>
                        }
                      </select>
                      <button
                        type="button"
                        (click)="updatePlan()"
                        class="px-3 py-2 rounded-xl bg-indigo-600 text-white text-xs font-bold cursor-pointer"
                      >
                        Save Plan
                      </button>
                    </div>
                  </div>
                }

                @if (usage()) {
                  <div class="pt-3 border-t border-slate-200 space-y-1.5 text-xs">
                    <div class="font-bold text-slate-700 uppercase text-[11px]">SaaS Capacity Allocation</div>
                    <div class="grid grid-cols-2 gap-2">
                      <div class="p-2 rounded-lg bg-slate-50">Members: <strong>{{ usage()!['usage']?.['members_count'] ?? 0 }}</strong></div>
                      <div class="p-2 rounded-lg bg-slate-50">Active Members: <strong>{{ usage()!['usage']?.['active_members_count'] ?? 0 }}</strong></div>
                      <div class="p-2 rounded-lg bg-slate-50">Branches: <strong>{{ usage()!['usage']?.['branches_count'] ?? 0 }}</strong></div>
                      <div class="p-2 rounded-lg bg-slate-50">Plan Max Branches: <strong>{{ usage()!['limits']?.['max_branches'] ?? '-' }}</strong></div>
                    </div>
                  </div>
                }

                @if (billingHistory().length > 0) {
                  <div class="pt-3 border-t border-slate-200 space-y-1.5">
                    <div class="font-bold text-slate-700 uppercase text-[11px]">Billing History</div>
                    @for (inv of billingHistory(); track inv['id']) {
                      <div class="p-2 rounded-lg bg-slate-50 text-[11px] flex justify-between">
                        <span class="font-mono">{{ inv['invoice_no'] || inv['invoice_number'] || inv['period_start'] }}</span>
                        <span class="font-bold">₹{{ inv['amount_inr'] }} ({{ inv['status'] }})</span>
                      </div>
                    }
                  </div>
                }

                @if (history().length > 0) {
                  <div class="pt-3 border-t border-slate-200 space-y-2">
                    <h4 class="text-xs font-bold text-slate-700 uppercase">Status History</h4>
                    <div class="space-y-1.5 max-h-48 overflow-y-auto">
                      @for (h of history(); track h['id']) {
                        <div class="p-2 rounded-lg bg-slate-50 border border-slate-100 text-[11px]">
                          <div class="font-bold">{{ h['from_status'] || 'INIT' }} → {{ h['to_status'] }}</div>
                          <div class="text-slate-500">{{ h['reason'] }}</div>
                        </div>
                      }
                    </div>
                  </div>
                }
              </section>
            } @else {
              <div class="bg-white border border-slate-200 rounded-2xl p-6 text-center text-xs text-slate-500">
                Select a registration or tenant from the left tables to review the defined Root Superuser, approve, activate, inspect SaaS capacity/billing, or manage lifecycle.
              </div>
            }
          </div>
        </div>
      }

      <!-- TAB 2: Active Users & Module Usage -->
      @if (activeTab() === 'usage') {
        <div class="grid grid-cols-1 xl:grid-cols-2 gap-6">
          <section class="bg-white border border-slate-200 rounded-2xl p-5 shadow-2xs space-y-4">
            <div class="flex items-center justify-between">
              <h2 class="text-base font-black text-slate-900">Module Utilization by Tenant & Users</h2>
              <span class="text-xs text-slate-500">{{ moduleUsage().length }} module(s)</span>
            </div>
            <div class="overflow-x-auto max-h-[520px]">
              <table class="w-full text-xs text-left">
                <thead class="bg-slate-50 text-slate-600 uppercase text-[10px] sticky top-0">
                  <tr>
                    <th class="px-3 py-2">Tenant</th>
                    <th class="px-3 py-2">API Module</th>
                    <th class="px-3 py-2">Calls</th>
                    <th class="px-3 py-2">Users</th>
                    <th class="px-3 py-2">Errors</th>
                    <th class="px-3 py-2">Avg ms</th>
                    <th class="px-3 py-2">In / Out</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-slate-100">
                  @for (m of moduleUsage(); track $index) {
                    <tr class="hover:bg-slate-50">
                      <td class="px-3 py-2 font-mono font-bold text-slate-800">{{ m['tenant_code'] }}</td>
                      <td class="px-3 py-2 font-mono text-blue-700 font-semibold">{{ m['module'] }}</td>
                      <td class="px-3 py-2 font-bold">{{ m['total_calls'] }}</td>
                      <td class="px-3 py-2">{{ m['distinct_users'] }}</td>
                      <td class="px-3 py-2" [ngClass]="(m['error_calls'] ?? 0) > 0 ? 'text-rose-700 font-bold' : 'text-slate-500'">
                        {{ m['error_calls'] }}
                      </td>
                      <td class="px-3 py-2 font-mono">{{ m['avg_duration_ms'] }}ms</td>
                      <td class="px-3 py-2 text-[11px] text-slate-600">
                        {{ formatBytes(m['ingress_bytes']) }} / {{ formatBytes(m['egress_bytes']) }}
                      </td>
                    </tr>
                  } @empty {
                    <tr>
                      <td colspan="7" class="px-3 py-6 text-center text-slate-400">No module telemetry recorded in this window yet.</td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          </section>

          <section class="bg-white border border-slate-200 rounded-2xl p-5 shadow-2xs space-y-4">
            <div class="flex items-center justify-between">
              <h2 class="text-base font-black text-slate-900">Active Tenant Users & Technical Sessions</h2>
              <span class="text-xs text-slate-500">{{ activeUsers().length }} account(s)</span>
            </div>
            <div class="overflow-x-auto max-h-[520px]">
              <table class="w-full text-xs text-left">
                <thead class="bg-slate-50 text-slate-600 uppercase text-[10px] sticky top-0">
                  <tr>
                    <th class="px-3 py-2">Tenant</th>
                    <th class="px-3 py-2">User</th>
                    <th class="px-3 py-2">Roles</th>
                    <th class="px-3 py-2">Sessions</th>
                    <th class="px-3 py-2">MFA</th>
                    <th class="px-3 py-2">Status</th>
                    <th class="px-3 py-2 text-right">Access Control</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-slate-100">
                  @for (u of activeUsers(); track u['member_id']) {
                    <tr class="hover:bg-slate-50">
                      <td class="px-3 py-2 font-mono font-bold text-slate-700">{{ u['tenant_code'] }}</td>
                      <td class="px-3 py-2">
                        <div class="font-bold text-slate-900">{{ u['username'] || u['email'] }}</div>
                        <div class="text-[10px] text-slate-500">{{ u['display_name'] }}</div>
                      </td>
                      <td class="px-3 py-2 font-mono text-[10px] text-indigo-700">{{ u['roles'] }}</td>
                      <td class="px-3 py-2 font-bold" [ngClass]="(u['active_sessions'] ?? 0) > 0 ? 'text-emerald-700' : 'text-slate-400'">
                        {{ u['active_sessions'] ?? 0 }}
                      </td>
                      <td class="px-3 py-2">{{ u['mfa_enforced'] ? 'TOTP' : 'OFF' }}</td>
                      <td class="px-3 py-2">
                        <span
                          class="px-2 py-0.5 rounded-full text-[10px] font-bold"
                          [ngClass]="u['status'] === 'ACTIVE' ? 'bg-emerald-50 text-emerald-800' : 'bg-rose-50 text-rose-800'"
                        >
                          {{ u['status'] }}
                        </span>
                      </td>
                      <td class="px-3 py-2 text-right space-x-1 whitespace-nowrap">
                        @if (u['status'] !== 'ACTIVE') {
                          <button
                            type="button"
                            (click)="setUserStatus(u['member_id'], 'ACTIVE')"
                            class="px-2 py-1 rounded bg-emerald-600 text-white text-[10px] font-bold cursor-pointer hover:bg-emerald-700"
                          >
                            Enable
                          </button>
                        } @else {
                          <button
                            type="button"
                            (click)="setUserStatus(u['member_id'], 'SUSPENDED')"
                            class="px-2 py-1 rounded bg-amber-600 text-white text-[10px] font-bold cursor-pointer hover:bg-amber-700"
                          >
                            Stop Access
                          </button>
                          <button
                            type="button"
                            (click)="setUserStatus(u['member_id'], 'DISABLED')"
                            class="px-2 py-1 rounded bg-rose-600 text-white text-[10px] font-bold cursor-pointer hover:bg-rose-700"
                          >
                            Disable
                          </button>
                        }
                      </td>
                    </tr>
                  } @empty {
                    <tr>
                      <td colspan="7" class="px-3 py-6 text-center text-slate-400">No tenant users found.</td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          </section>
        </div>
      }

      <!-- TAB 3: Data Ingress / Egress & API Health -->
      @if (activeTab() === 'traffic') {
        <div class="space-y-6">
          <section class="bg-white border border-slate-200 rounded-2xl p-5 shadow-2xs space-y-4">
            <h2 class="text-base font-black text-slate-900">Per-Tenant Data Ingress / Egress & Traffic Health</h2>
            <div class="overflow-x-auto">
              <table class="w-full text-xs text-left">
                <thead class="bg-slate-50 text-slate-600 uppercase text-[10px]">
                  <tr>
                    <th class="px-3 py-2">Tenant</th>
                    <th class="px-3 py-2">Status / Plan</th>
                    <th class="px-3 py-2">Active Users / Sessions</th>
                    <th class="px-3 py-2">Requests</th>
                    <th class="px-3 py-2">Ingress (In)</th>
                    <th class="px-3 py-2">Egress (Out)</th>
                    <th class="px-3 py-2">4xx / 5xx</th>
                    <th class="px-3 py-2">Avg ms</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-slate-100">
                  @for (tt of tenantTraffic(); track tt['tenant_id']) {
                    <tr class="hover:bg-slate-50">
                      <td class="px-3 py-2.5">
                        <span class="font-mono font-bold text-slate-900">{{ tt['tenant_code'] }}</span>
                        <span class="text-slate-500 ml-1">{{ tt['display_name'] }}</span>
                      </td>
                      <td class="px-3 py-2.5 text-[11px]">{{ tt['status'] }} • {{ tt['subscription_plan'] }}</td>
                      <td class="px-3 py-2.5 font-mono">{{ tt['active_members'] }} / {{ tt['active_sessions'] }}</td>
                      <td class="px-3 py-2.5 font-bold">{{ tt['total_requests'] }}</td>
                      <td class="px-3 py-2.5 font-mono text-indigo-700">{{ formatBytes(tt['ingress_bytes']) }}</td>
                      <td class="px-3 py-2.5 font-mono text-teal-700">{{ formatBytes(tt['egress_bytes']) }}</td>
                      <td class="px-3 py-2.5 font-mono">
                        <span class="text-amber-700">{{ tt['client_errors_4xx'] }}</span> /
                        <span class="text-rose-700 font-bold">{{ tt['server_errors_5xx'] }}</span>
                      </td>
                      <td class="px-3 py-2.5 font-mono">{{ tt['avg_latency_ms'] }}ms</td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          </section>

          <div class="grid grid-cols-1 xl:grid-cols-2 gap-6">
            <section class="bg-white border border-slate-200 rounded-2xl p-5 shadow-2xs space-y-4">
              <h2 class="text-base font-black text-slate-900">API Endpoint Health & P95/P99 Latency</h2>
              <div class="overflow-x-auto max-h-96">
                <table class="w-full text-xs text-left">
                  <thead class="bg-slate-50 text-slate-600 uppercase text-[10px] sticky top-0">
                    <tr>
                      <th class="px-2.5 py-2">Method & Endpoint</th>
                      <th class="px-2.5 py-2">Total</th>
                      <th class="px-2.5 py-2">Err</th>
                      <th class="px-2.5 py-2">Avg / P95 / Max</th>
                    </tr>
                  </thead>
                  <tbody class="divide-y divide-slate-100">
                    @for (ep of apiHealth(); track $index) {
                      <tr>
                        <td class="px-2.5 py-2 font-mono text-[11px]">
                          <span class="font-bold text-blue-700">{{ ep['http_method'] }}</span> {{ ep['endpoint'] }}
                        </td>
                        <td class="px-2.5 py-2 font-bold">{{ ep['total_requests'] }}</td>
                        <td class="px-2.5 py-2 text-rose-700">{{ (ep['client_errors'] ?? 0) + (ep['server_errors'] ?? 0) }}</td>
                        <td class="px-2.5 py-2 font-mono text-[11px]">{{ ep['avg_ms'] }} / {{ ep['p95_ms'] }} / {{ ep['max_ms'] }}ms</td>
                      </tr>
                    } @empty {
                      <tr><td colspan="4" class="px-3 py-6 text-center text-slate-400">No API endpoint telemetry yet.</td></tr>
                    }
                  </tbody>
                </table>
              </div>
            </section>

            <section class="bg-white border border-slate-200 rounded-2xl p-5 shadow-2xs space-y-4">
              <h2 class="text-base font-black text-slate-900">Slow API Requests (&ge; 500ms)</h2>
              <div class="space-y-2 max-h-96 overflow-y-auto">
                @for (sr of slowRequests(); track sr['request_id']) {
                  <div class="p-3 rounded-xl bg-amber-50/60 border border-amber-200 text-xs flex justify-between gap-3">
                    <div>
                      <div class="font-mono font-bold text-slate-900">{{ sr['http_method'] }} {{ sr['uri'] }}</div>
                      <div class="text-[11px] text-slate-500">Status: {{ sr['status_code'] }} • {{ sr['started_at'] }}</div>
                    </div>
                    <span class="font-mono font-black text-amber-800 shrink-0">{{ sr['duration_ms'] }}ms</span>
                  </div>
                } @empty {
                  <p class="text-xs text-slate-400">No slow API traces above 500ms.</p>
                }
              </div>
            </section>
          </div>
        </div>
      }

      <!-- TAB 4: Technical Issues, Violations & Tenant Approvals -->
      @if (activeTab() === 'issues') {
        <div class="grid grid-cols-1 xl:grid-cols-2 gap-6">
          <section class="bg-white border border-slate-200 rounded-2xl p-5 shadow-2xs space-y-4">
            <div class="flex items-center justify-between">
              <h2 class="text-base font-black text-slate-900">Recent HTTP Errors & Technical Issues</h2>
              @if (dashboardOverview()?.['audit_pipeline']) {
                <span class="px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-800">
                  Audit Pipeline: {{ dashboardOverview()!['audit_pipeline']['total_flushed'] }} flushed /
                  {{ dashboardOverview()!['audit_pipeline']['total_dropped'] }} dropped
                </span>
              }
            </div>
            <div class="space-y-2 max-h-80 overflow-y-auto">
              @for (err of issuesData()?.['recent_http_errors'] || []; track $index) {
                <div class="p-3 rounded-xl bg-rose-50/70 border border-rose-200 text-xs flex justify-between gap-3">
                  <div>
                    <div class="font-mono font-bold text-rose-900">
                      [{{ err['status_code'] }}] {{ err['http_method'] }} {{ err['endpoint'] }}
                    </div>
                    <div class="text-[11px] text-slate-600">
                      Tenant: {{ err['tenant_code'] }} • Error: {{ err['error_code'] || 'HTTP_ERROR' }} • {{ err['duration_ms'] }}ms
                    </div>
                  </div>
                  <span class="text-[10px] font-mono text-slate-500 shrink-0">{{ err['started_at'] }}</span>
                </div>
              } @empty {
                <p class="text-xs text-slate-400">No 4xx/5xx HTTP errors recorded in this window.</p>
              }
            </div>
          </section>

          <section class="bg-white border border-slate-200 rounded-2xl p-5 shadow-2xs space-y-4">
            <h2 class="text-base font-black text-slate-900">Security Violations & Audit Pipeline Failures</h2>
            <div class="space-y-2 max-h-80 overflow-y-auto">
              @for (sv of issuesData()?.['security_violations'] || []; track $index) {
                <div class="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs">
                  <div class="font-bold text-amber-950">{{ sv['violation_type'] }} ({{ sv['severity'] }}) — {{ sv['tenant_code'] }}</div>
                  <div class="text-[11px] text-slate-700">{{ sv['detail'] }}</div>
                </div>
              }
              @for (af of issuesData()?.['audit_failures'] || []; track $index) {
                <div class="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs">
                  <div class="font-bold text-slate-900">{{ af['event_type'] }} — {{ af['tenant_code'] }}</div>
                  <div class="text-[11px] text-slate-600">{{ af['error_code'] }}: {{ af['detail'] }}</div>
                </div>
              }
              @if (!(issuesData()?.['security_violations']?.length) && !(issuesData()?.['audit_failures']?.length)) {
                <p class="text-xs text-slate-400">No security violations or audit failures detected.</p>
              }
            </div>
          </section>

          <section class="xl:col-span-2 bg-white border border-slate-200 rounded-2xl p-5 shadow-2xs space-y-4">
            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h2 class="text-base font-black text-slate-900">Live Tenant Database Actions &amp; User Issues (Technical Telemetry)</h2>
                <p class="text-[11px] text-slate-500">Privacy-safe technical stream: active users, stored procedures, latency &amp; SQL/API errors (no customer or org data)</p>
              </div>
              <div class="flex flex-wrap gap-2 text-[11px]">
                <span class="px-2.5 py-1 rounded-full bg-slate-100 text-slate-800 font-bold">
                  DB Actions: {{ dbActivity()?.['summary']?.['total_db_actions'] ?? 0 }}
                </span>
                <span class="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-800 font-bold">
                  OK: {{ dbActivity()?.['summary']?.['success_count'] ?? 0 }}
                </span>
                <span class="px-2.5 py-1 rounded-full bg-rose-50 text-rose-800 font-bold">
                  DB Errors: {{ dbActivity()?.['summary']?.['failure_count'] ?? 0 }}
                </span>
                <span class="px-2.5 py-1 rounded-full bg-blue-50 text-blue-800 font-bold">
                  Avg DB: {{ dbActivity()?.['summary']?.['avg_duration_ms'] ?? 0 }}ms
                </span>
                <span class="px-2.5 py-1 rounded-full bg-indigo-50 text-indigo-800 font-bold">
                  Active DB Users (15m): {{ dbActivity()?.['summary']?.['active_db_users'] ?? 0 }}
                </span>
              </div>
            </div>

            <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <!-- Failed User DB Actions -->
              <div class="border border-rose-200 rounded-xl p-4 bg-rose-50/30 space-y-2">
                <h3 class="text-xs font-black uppercase text-rose-900">User Database Failures (Support Queue)</h3>
                <div class="space-y-2 max-h-72 overflow-y-auto">
                  @for (f of dbActivity()?.['recent_failures'] || []; track f['id']) {
                    <div class="p-2.5 rounded-lg bg-white border border-rose-200 text-xs space-y-1">
                      <div class="flex items-center justify-between gap-2">
                        <span class="font-mono font-bold text-rose-800">{{ f['sp_or_action'] }}</span>
                        <span class="px-2 py-0.5 rounded bg-rose-100 text-rose-800 font-mono text-[10px] font-bold">
                          {{ f['error_code'] || f['sql_state'] || 'DB_ERROR' }}
                        </span>
                      </div>
                      <div class="text-[11px] text-slate-600">
                        Tenant: <span class="font-mono font-semibold">{{ f['tenant_code'] }}</span> •
                        User: <span class="font-mono font-semibold">{{ f['subject'] }}</span> •
                        {{ f['duration_ms'] }}ms
                      </div>
                      @if (f['error_summary']) {
                        <div class="text-[11px] text-rose-700 font-mono break-all">{{ f['error_summary'] }}</div>
                      }
                    </div>
                  } @empty {
                    <p class="text-xs text-slate-400 py-4 text-center">No database failures recorded in this window.</p>
                  }
                </div>
              </div>

              <!-- Live Database Actions Stream -->
              <div class="border border-slate-200 rounded-xl p-4 bg-slate-50/40 space-y-2">
                <h3 class="text-xs font-black uppercase text-slate-800">Recent Database Actions Stream</h3>
                <div class="overflow-x-auto max-h-72">
                  <table class="w-full text-[11px] text-left">
                    <thead class="bg-slate-100 text-slate-600 uppercase text-[10px] sticky top-0">
                      <tr>
                        <th class="px-2 py-1.5">Tenant / User</th>
                        <th class="px-2 py-1.5">SP / Action</th>
                        <th class="px-2 py-1.5">Status</th>
                        <th class="px-2 py-1.5 text-right">ms</th>
                      </tr>
                    </thead>
                    <tbody class="divide-y divide-slate-100">
                      @for (act of dbActivity()?.['recent_actions'] || []; track act['id']) {
                        <tr class="bg-white">
                          <td class="px-2 py-1.5">
                            <span class="font-mono font-bold text-slate-800">{{ act['tenant_code'] }}</span>
                            <div class="text-[10px] text-slate-500 font-mono truncate max-w-[140px]">{{ act['subject'] }}</div>
                          </td>
                          <td class="px-2 py-1.5 font-mono text-blue-700 truncate max-w-[190px]">{{ act['sp_or_action'] }}</td>
                          <td class="px-2 py-1.5">
                            <span
                              class="px-1.5 py-0.5 rounded text-[10px] font-bold"
                              [ngClass]="act['status'] === 'SUCCESS' ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'"
                            >
                              {{ act['status'] }}
                            </span>
                          </td>
                          <td class="px-2 py-1.5 text-right font-mono">{{ act['duration_ms'] }}</td>
                        </tr>
                      } @empty {
                        <tr>
                          <td colspan="4" class="px-2 py-4 text-center text-slate-400">No database activity recorded yet.</td>
                        </tr>
                      }
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </section>

          <section class="xl:col-span-2 bg-white border border-slate-200 rounded-2xl p-5 shadow-2xs space-y-4">
            <h2 class="text-base font-black text-slate-900">Pending Tenant Governance Change Requests</h2>
            <div class="overflow-x-auto">
              <table class="w-full text-xs text-left">
                <thead class="bg-slate-50 text-slate-600 uppercase text-[10px]">
                  <tr>
                    <th class="px-3 py-2">Tenant</th>
                    <th class="px-3 py-2">Change Type</th>
                    <th class="px-3 py-2">Resource</th>
                    <th class="px-3 py-2">Status</th>
                    <th class="px-3 py-2">Requested At</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-slate-100">
                  @for (cr of issuesData()?.['tenant_change_requests'] || []; track cr['id']) {
                    <tr>
                      <td class="px-3 py-2 font-mono font-bold">{{ cr['tenant_code'] }} — {{ cr['tenant_name'] }}</td>
                      <td class="px-3 py-2 font-mono text-blue-700">{{ cr['change_type'] }}</td>
                      <td class="px-3 py-2">{{ cr['target_resource_type'] || '-' }}</td>
                      <td class="px-3 py-2"><span class="px-2 py-0.5 rounded bg-amber-100 text-amber-800 font-bold text-[10px]">{{ cr['status'] }}</span></td>
                      <td class="px-3 py-2 font-mono text-[11px]">{{ cr['requested_at'] }}</td>
                    </tr>
                  } @empty {
                    <tr>
                      <td colspan="5" class="px-3 py-5 text-center text-slate-400">No pending tenant governance change requests.</td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          </section>
        </div>
      }

      <!-- TAB 5: Platform Parameters & 3rd-Party API Integration Points -->
      @if (activeTab() === 'config') {
        <div class="space-y-6">
          <!-- Global Platform Parameters -->
          <section class="bg-white border border-slate-200 rounded-2xl p-5 shadow-2xs space-y-4">
            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h2 class="text-base font-black text-slate-900">SaaS Platform-Wide Parameters</h2>
                <p class="text-[11px] text-slate-500">Dynamic runtime parameters across security, RBI compliance, media &amp; system maintenance</p>
              </div>
              <span class="text-xs text-slate-500">{{ platformParameters().length }} parameter(s)</span>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
              @for (p of platformParameters(); track p['paramKey']) {
                <div class="p-4 rounded-xl border border-slate-200 bg-slate-50/70 space-y-2 text-xs">
                  <div class="flex items-center justify-between gap-2">
                    <span class="font-mono font-bold text-slate-900">{{ p['paramKey'] }}</span>
                    <span class="px-2 py-0.5 rounded bg-indigo-100 text-indigo-800 text-[10px] font-bold">{{ p['category'] }}</span>
                  </div>
                  <p class="text-[11px] text-slate-500">{{ p['description'] }}</p>
                  <textarea
                    rows="2"
                    [(ngModel)]="p['_jsonDraft']"
                    class="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 font-mono text-[11px] bg-white"
                  ></textarea>
                  <div class="flex items-center justify-between">
                    <label class="inline-flex items-center gap-1.5 text-[11px] font-semibold cursor-pointer">
                      <input type="checkbox" [(ngModel)]="p['isActive']" /> Active
                    </label>
                    <button
                      type="button"
                      (click)="savePlatformParameter(p)"
                      class="px-3 py-1 rounded-lg bg-slate-900 hover:bg-blue-600 text-white text-[11px] font-bold cursor-pointer"
                    >
                      Save Parameter
                    </button>
                  </div>
                </div>
              }
            </div>
          </section>

          <!-- 3rd-Party API Integration Points -->
          <section class="bg-white border border-slate-200 rounded-2xl p-5 shadow-2xs space-y-4">
            <div class="flex items-center justify-between">
              <div>
                <h2 class="text-base font-black text-slate-900">3rd-Party Platform API Integration Points (KYC, Aadhaar, PAN, CIBIL, Payment &amp; SMS)</h2>
                <p class="text-[11px] text-slate-500">Dynamically modify endpoints, auth types, timeouts, retries, parameters &amp; enabled state</p>
              </div>
              <span class="text-xs text-slate-500">{{ platformIntegrations().length }} integration(s)</span>
            </div>

            <div class="grid grid-cols-1 xl:grid-cols-2 gap-4">
              @for (ig of platformIntegrations(); track ig['integrationCode']) {
                <div class="p-4 rounded-xl border border-slate-200 bg-slate-50/60 space-y-3 text-xs">
                  <div class="flex items-center justify-between gap-2">
                    <div>
                      <span class="font-bold text-sm text-slate-900">{{ ig['integrationName'] }}</span>
                      <span class="ml-2 font-mono text-[10px] text-blue-700">{{ ig['integrationCode'] }}</span>
                    </div>
                    <label class="inline-flex items-center gap-1.5 text-[11px] font-bold cursor-pointer">
                      <input type="checkbox" [(ngModel)]="ig['enabled']" />
                      <span [ngClass]="ig['enabled'] ? 'text-emerald-700' : 'text-rose-700'">
                        {{ ig['enabled'] ? 'ENABLED' : 'DISABLED' }}
                      </span>
                    </label>
                  </div>

                  <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <div>
                      <label class="text-[10px] font-semibold text-slate-500 block">Provider</label>
                      <input type="text" [(ngModel)]="ig['provider']" class="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white" />
                    </div>
                    <div>
                      <label class="text-[10px] font-semibold text-slate-500 block">Auth Type</label>
                      <input type="text" [(ngModel)]="ig['authType']" class="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white font-mono" />
                    </div>
                    <div class="sm:col-span-2">
                      <label class="text-[10px] font-semibold text-slate-500 block">API Base URL</label>
                      <input type="text" [(ngModel)]="ig['baseUrl']" class="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white font-mono" />
                    </div>
                    <div>
                      <label class="text-[10px] font-semibold text-slate-500 block">Timeout (ms) / Retries</label>
                      <div class="grid grid-cols-2 gap-1.5">
                        <input type="number" [(ngModel)]="ig['timeoutMs']" class="w-full px-2 py-1.5 rounded-lg border border-slate-300 bg-white font-mono" />
                        <input type="number" [(ngModel)]="ig['retryCount']" class="w-full px-2 py-1.5 rounded-lg border border-slate-300 bg-white font-mono" />
                      </div>
                    </div>
                    <div>
                      <label class="text-[10px] font-semibold text-slate-500 block">Rotate API Key / Secret (optional)</label>
                      <input
                        type="password"
                        [(ngModel)]="ig['_newApiKey']"
                        [placeholder]="ig['apiKeyMasked'] || 'Enter new secret...'"
                        class="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white font-mono"
                      />
                    </div>
                    <div class="sm:col-span-2">
                      <label class="text-[10px] font-semibold text-slate-500 block">Dynamic Parameters (JSON)</label>
                      <textarea
                        rows="2"
                        [(ngModel)]="ig['_paramsDraft']"
                        class="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white font-mono text-[11px]"
                      ></textarea>
                    </div>
                  </div>

                  <div class="flex justify-end">
                    <button
                      type="button"
                      (click)="savePlatformIntegration(ig)"
                      class="px-3.5 py-1.5 rounded-lg bg-slate-900 hover:bg-blue-600 text-white text-[11px] font-bold cursor-pointer"
                    >
                      Save Integration Config
                    </button>
                  </div>
                </div>
              }
            </div>
          </section>
        </div>
      }
      <!-- TAB 6: Commercial Plans & Subscriptions -->
      @if (activeTab() === 'plans') {
        <section class="bg-white border border-slate-200 rounded-2xl p-5 shadow-2xs space-y-4">
          <div class="flex items-center justify-between">
            <div>
              <h2 class="text-base font-black text-slate-900">SaaS Subscription Plans &amp; Limits</h2>
              <p class="text-[11px] text-slate-500">Live plans from gold_platform.subscription_plans assigned to NBFC tenants</p>
            </div>
            <span class="text-xs text-slate-500">{{ plans().length }} plan(s)</span>
          </div>
          <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
            @for (p of plans(); track p['plan_code']) {
              <div class="p-4 rounded-xl border border-slate-200 bg-slate-50/70 space-y-2 text-xs">
                <div class="flex items-center justify-between">
                  <span class="font-black text-sm text-slate-900">{{ p['plan_name'] || p['plan_code'] }}</span>
                  <span class="px-2 py-0.5 rounded bg-blue-100 text-blue-800 font-mono font-bold">{{ p['plan_code'] }}</span>
                </div>
                <div class="text-xl font-black text-slate-900">₹{{ p['monthly_price_inr'] ?? 0 }} <span class="text-xs font-normal text-slate-500">/ month</span></div>
                <div class="text-[11px] text-slate-600 space-y-1 pt-1 border-t border-slate-200">
                  <div>Max Branches: <strong>{{ p['max_branches'] ?? '-' }}</strong></div>
                  <div>Max Users: <strong>{{ p['max_members'] ?? p['max_users'] ?? '-' }}</strong></div>
                  <div>Status: <strong class="text-emerald-700">{{ p['status'] }}</strong></div>
                </div>
              </div>
            } @empty {
              <p class="text-xs text-slate-400 py-6 text-center col-span-3">No subscription plans configured.</p>
            }
          </div>
        </section>
      }
        </div>
      </div>
    </div>
  `,
})
export class PlatformAdminComponent implements OnInit, OnDestroy {
  private http = inject(HttpClient);
  private toast = inject(ToastService);
  private refreshTimer: ReturnType<typeof setInterval> | null = null;

  readonly autoRefresh = signal(true);
  readonly activeTab = signal<PlatformTab>('traffic');
  readonly navGroups: {
    group: string;
    items: { label: string; tab: PlatformTab; badgeKey?: 'approvals' | 'issues' }[];
  }[] = [
    {
      group: 'Overview',
      items: [{ label: 'Dashboard & Load', tab: 'traffic' }],
    },
    {
      group: 'Tenants',
      items: [
        { label: 'Tenant list & Lifecycle', tab: 'approvals' },
        { label: 'Approval queue', tab: 'approvals', badgeKey: 'approvals' },
      ],
    },
    {
      group: 'Commercial',
      items: [{ label: 'Plans & Billing', tab: 'plans' }],
    },
    {
      group: 'Operations',
      items: [
        { label: 'Provisioning & DB Monitor', tab: 'issues', badgeKey: 'issues' },
        { label: 'Active Users & Flow', tab: 'usage' },
      ],
    },
    {
      group: 'Governance',
      items: [{ label: 'Org Change Approvals', tab: 'approvals' }],
    },
    {
      group: 'Administration',
      items: [
        { label: 'Operators & User Access', tab: 'usage' },
        { label: 'Platform Params & APIs', tab: 'config' },
      ],
    },
  ];
  readonly pendingTotalBadge = computed(
    () =>
      Number(this.telemetryOverview()?.['pending_registrations'] ?? 0) +
      this.orgChangeRequests().filter((r) => r['status'] === 'PENDING_PLATFORM_APPROVAL').length,
  );
  readonly issuesTotalBadge = computed(
    () =>
      Number(this.dbActivity()?.['summary']?.['failure_count'] ?? 0) +
      Number(this.telemetryOverview()?.['traffic']?.['server_errors_5xx'] ?? 0),
  );

  readonly summary = signal<Record<string, any> | null>(null);
  readonly registrations = signal<Record<string, any>[]>([]);
  readonly tenants = signal<Record<string, any>[]>([]);
  readonly plans = signal<Record<string, any>[]>([]);

  readonly telemetryOverview = signal<Record<string, any> | null>(null);
  readonly moduleUsage = signal<Record<string, any>[]>([]);
  readonly activeUsers = signal<Record<string, any>[]>([]);
  readonly tenantTraffic = signal<Record<string, any>[]>([]);
  readonly issuesData = signal<Record<string, any> | null>(null);
  readonly dashboardOverview = signal<Record<string, any> | null>(null);
  readonly apiHealth = signal<Record<string, any>[]>([]);
  readonly slowRequests = signal<Record<string, any>[]>([]);

  readonly selectedId = signal<string | null>(null);
  readonly selectedDetail = signal<Record<string, any> | null>(null);
  readonly envStatus = signal<Record<string, any> | null>(null);
  readonly verification = signal<Record<string, any> | null>(null);
  readonly usage = signal<Record<string, any> | null>(null);
  readonly billingHistory = signal<Record<string, any>[]>([]);
  readonly history = signal<Record<string, any>[]>([]);
  readonly orgChangeRequests = signal<Record<string, any>[]>([]);
  readonly dbActivity = signal<Record<string, any> | null>(null);
  readonly platformParameters = signal<Record<string, any>[]>([]);
  readonly platformIntegrations = signal<Record<string, any>[]>([]);

  actionNotes = '';
  tenantSearch = '';
  selectedPlanCode = 'STANDARD';
  selectedTenantFilter = '';
  windowHours = 24;

  private api(path: string): string {
    return `${getAppEnv().apiBaseUrl}${path}`;
  }

  ngOnInit(): void {
    this.loadAll();
    this.refreshTimer = setInterval(() => {
      if (this.autoRefresh()) {
        this.loadTelemetry();
      }
    }, 15000);
  }

  ngOnDestroy(): void {
    if (this.refreshTimer) {
      clearInterval(this.refreshTimer);
      this.refreshTimer = null;
    }
  }

  loadAll(): void {
    this.http.get<Record<string, any>>(this.api(API_ENDPOINTS.PLATFORM_ADMIN.SUMMARY)).subscribe({
      next: (res) => this.summary.set(res),
    });
    this.http.get<Record<string, any>>(this.api(API_ENDPOINTS.PLATFORM.TENANTS)).subscribe({
      next: (res) => this.registrations.set(res['registrations'] ?? []),
    });
    this.loadTenants();
    this.http.get<Record<string, any>>(this.api(API_ENDPOINTS.PLATFORM_ADMIN.PLANS)).subscribe({
      next: (res) => this.plans.set(res['plans'] ?? []),
    });
    this.http.get<Record<string, any>>(this.api(API_ENDPOINTS.PLATFORM.ORG_CHANGE_REQUESTS)).subscribe({
      next: (res) => this.orgChangeRequests.set(res['requests'] ?? []),
    });
    this.http.get<Record<string, any>>(this.api(API_ENDPOINTS.PLATFORM_ADMIN.PARAMETERS)).subscribe({
      next: (res) =>
        this.platformParameters.set(
          (res['parameters'] ?? []).map((p: any) => ({
            ...p,
            _jsonDraft: JSON.stringify(p.paramValue ?? {}, null, 2),
          })),
        ),
    });
    this.http.get<Record<string, any>>(this.api(API_ENDPOINTS.PLATFORM_ADMIN.INTEGRATIONS)).subscribe({
      next: (res) =>
        this.platformIntegrations.set(
          (res['integrations'] ?? []).map((ig: any) => ({
            ...ig,
            _paramsDraft: JSON.stringify(ig.parametersJson ?? {}, null, 2),
            _newApiKey: '',
          })),
        ),
    });
    this.loadTelemetry();
  }

  setUserStatus(memberId: string, status: 'ACTIVE' | 'SUSPENDED' | 'DISABLED'): void {
    this.http
      .post<Record<string, any>>(this.api(API_ENDPOINTS.PLATFORM_ADMIN.USER_STATUS(memberId)), {
        status,
        reason: `Platform Admin set user status to ${status}`,
      })
      .subscribe({
        next: () => {
          this.toast.success(`User status updated to ${status}`);
          this.loadTelemetry();
        },
        error: () => this.toast.error('Failed to update user status'),
      });
  }

  toggleTenantProcessing(halted: boolean): void {
    const tenantId = this.selectedDetail()?.['tenant']?.['id'] || this.selectedId();
    if (!tenantId) return;
    this.http
      .post<Record<string, any>>(this.api(API_ENDPOINTS.PLATFORM_ADMIN.TENANT_PROCESSING_CONTROL(tenantId)), {
        halted,
        reason: this.actionNotes || (halted ? 'Processing halted by Platform Admin' : 'Processing resumed by Platform Admin'),
      })
      .subscribe({
        next: () => {
          this.toast.success(halted ? 'Tenant processing halted & sessions revoked' : 'Tenant processing resumed');
          this.loadAll();
          this.selectEntity(tenantId, 'TENANT');
        },
        error: () => this.toast.error('Failed to update tenant processing control'),
      });
  }

  savePlatformParameter(p: Record<string, any>): void {
    let parsedValue: any = {};
    try {
      parsedValue = JSON.parse(p['_jsonDraft'] || '{}');
    } catch {
      this.toast.error('Invalid JSON in parameter value');
      return;
    }
    this.http
      .put<Record<string, any>>(this.api(API_ENDPOINTS.PLATFORM_ADMIN.PARAMETERS), {
        paramKey: p['paramKey'],
        paramValue: parsedValue,
        category: p['category'],
        description: p['description'],
        isActive: Boolean(p['isActive']),
      })
      .subscribe({
        next: () => this.toast.success(`Saved parameter ${p['paramKey']}`),
        error: () => this.toast.error('Failed to save platform parameter'),
      });
  }

  savePlatformIntegration(ig: Record<string, any>): void {
    let parsedParams: any = {};
    try {
      parsedParams = JSON.parse(ig['_paramsDraft'] || '{}');
    } catch {
      this.toast.error('Invalid JSON in integration parameters');
      return;
    }
    this.http
      .put<Record<string, any>>(this.api(API_ENDPOINTS.PLATFORM_ADMIN.INTEGRATIONS), {
        integrationCode: ig['integrationCode'],
        integrationName: ig['integrationName'],
        category: ig['category'],
        provider: ig['provider'],
        baseUrl: ig['baseUrl'],
        authType: ig['authType'],
        apiKey: ig['_newApiKey'] || undefined,
        parametersJson: parsedParams,
        timeoutMs: Number(ig['timeoutMs'] || 15000),
        retryCount: Number(ig['retryCount'] || 2),
        enabled: Boolean(ig['enabled']),
      })
      .subscribe({
        next: () => {
          ig['_newApiKey'] = '';
          this.toast.success(`Saved integration ${ig['integrationCode']}`);
          this.loadAll();
        },
        error: () => this.toast.error('Failed to save integration configuration'),
      });
  }

  decideOrgChangeRequest(requestId: string, decision: 'APPROVED' | 'REJECTED'): void {
    this.http
      .post<Record<string, any>>(this.api(API_ENDPOINTS.PLATFORM.ORG_CHANGE_REQUEST_DECISION(requestId)), {
        decision,
        notes: this.actionNotes || `Organization update ${decision.toLowerCase()} by Platform Admin`,
      })
      .subscribe({
        next: () => {
          this.toast.success(`Organization change ${decision.toLowerCase()}`);
          this.loadAll();
        },
        error: () => this.toast.error('Failed to process organization change decision'),
      });
  }

  downloadTenantProof(docId: string, fileName: string): void {
    this.http
      .get(this.api(API_ENDPOINTS.PLATFORM.DOCUMENT_DOWNLOAD(docId)), { responseType: 'blob' })
      .subscribe({
        next: (blob) => {
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = fileName || 'document.pdf';
          a.click();
          URL.revokeObjectURL(url);
        },
        error: () => this.toast.error('Failed to download tenant proof document'),
      });
  }

  loadTelemetry(): void {
    const tid = this.selectedTenantFilter ? `&tenant_id=${encodeURIComponent(this.selectedTenantFilter)}` : '';
    const sinceIso = new Date(Date.now() - this.windowHours * 3600_000).toISOString();

    this.http
      .get<Record<string, any>>(this.api(`${API_ENDPOINTS.PLATFORM_ADMIN.TELEMETRY_OVERVIEW}?hours=${this.windowHours}${tid}`))
      .subscribe({ next: (res) => this.telemetryOverview.set(res) });

    this.http
      .get<Record<string, any>>(this.api(`${API_ENDPOINTS.PLATFORM_ADMIN.TELEMETRY_MODULE_USAGE}?hours=${this.windowHours}${tid}`))
      .subscribe({ next: (res) => this.moduleUsage.set(res['modules'] ?? []) });

    const activeUsersUrl = this.selectedTenantFilter
      ? `${API_ENDPOINTS.PLATFORM_ADMIN.TELEMETRY_ACTIVE_USERS}?tenant_id=${encodeURIComponent(this.selectedTenantFilter)}`
      : API_ENDPOINTS.PLATFORM_ADMIN.TELEMETRY_ACTIVE_USERS;
    this.http.get<Record<string, any>>(this.api(activeUsersUrl)).subscribe({
      next: (res) => this.activeUsers.set(res['users'] ?? []),
    });

    this.http
      .get<Record<string, any>>(this.api(`${API_ENDPOINTS.PLATFORM_ADMIN.TELEMETRY_TENANT_TRAFFIC}?hours=${this.windowHours}`))
      .subscribe({ next: (res) => this.tenantTraffic.set(res['tenants'] ?? []) });

    this.http
      .get<Record<string, any>>(this.api(`${API_ENDPOINTS.PLATFORM_ADMIN.TELEMETRY_ISSUES_AND_APPROVALS}?hours=${this.windowHours}${tid}`))
      .subscribe({ next: (res) => this.issuesData.set(res) });

    this.http
      .get<Record<string, any>>(this.api(`${API_ENDPOINTS.PLATFORM_ADMIN.TELEMETRY_DB_ACTIVITY}?hours=${this.windowHours}${tid}`))
      .subscribe({ next: (res) => this.dbActivity.set(res) });

    this.http.get<Record<string, any>>(this.api(API_ENDPOINTS.DASHBOARD.OVERVIEW)).subscribe({
      next: (res) => this.dashboardOverview.set(res),
    });

    this.http
      .get<Record<string, any>>(this.api(`${API_ENDPOINTS.DASHBOARD.API_HEALTH}?since=${encodeURIComponent(sinceIso)}${tid}`))
      .subscribe({ next: (res) => this.apiHealth.set(res['endpoints'] ?? []) });

    this.http
      .get<Record<string, any>>(this.api(`${API_ENDPOINTS.DASHBOARD.SLOW_REQUESTS}?threshold_ms=500&since=${encodeURIComponent(sinceIso)}`))
      .subscribe({ next: (res) => this.slowRequests.set(res['slow_requests'] ?? []) });
  }

  loadTenants(): void {
    const q = this.tenantSearch.trim();
    const url = q
      ? `${this.api(API_ENDPOINTS.PLATFORM_ADMIN.TENANTS)}?search=${encodeURIComponent(q)}`
      : this.api(API_ENDPOINTS.PLATFORM_ADMIN.TENANTS);
    this.http.get<Record<string, any>>(url).subscribe({
      next: (res) => this.tenants.set(res['tenants'] ?? []),
    });
  }

  selectEntity(id: string, _kind: 'REGISTRATION' | 'TENANT'): void {
    this.selectedId.set(id);
    this.usage.set(null);
    this.envStatus.set(null);
    this.billingHistory.set([]);

    this.http.get<Record<string, any>>(this.api(API_ENDPOINTS.PLATFORM.TENANT_BY_ID(id))).subscribe({
      next: (res) => {
        this.selectedDetail.set(res);
        const tenantObj = res['tenant'];
        if (tenantObj?.['subscription_plan']) {
          this.selectedPlanCode = tenantObj['subscription_plan'];
        }
        if (tenantObj?.['id']) {
          const tId = tenantObj['id'];
          this.http.get<Record<string, any>>(this.api(API_ENDPOINTS.PLATFORM_ADMIN.USAGE(tId))).subscribe({
            next: (u) => this.usage.set(u),
          });
          this.http.get<Record<string, any>>(this.api(API_ENDPOINTS.PLATFORM_ADMIN.BILLING_HISTORY(tId))).subscribe({
            next: (b) => this.billingHistory.set(b['billing_history'] ?? b['invoices'] ?? []),
          });
          this.http.get<Record<string, any>>(this.api(API_ENDPOINTS.PLATFORM.TENANT_ENV_STATUS(tId))).subscribe({
            next: (e) => this.envStatus.set(e),
          });
        }
      },
    });
    this.http.get<Record<string, any>>(this.api(API_ENDPOINTS.PLATFORM.TENANT_VERIFICATION(id))).subscribe({
      next: (res) => this.verification.set(res),
    });
    this.http.get<Record<string, any>>(this.api(API_ENDPOINTS.PLATFORM.TENANT_STATUS_HISTORY(id))).subscribe({
      next: (res) => this.history.set(res['history'] ?? []),
    });
  }

  runLifecycleAction(action: 'approve' | 'reject' | 'request-information' | 'activate' | 'suspend' | 'reactivate'): void {
    const detail = this.selectedDetail();
    const isRegAction = action === 'approve' || action === 'reject' || action === 'request-information';
    const targetId = isRegAction
      ? (detail?.['registration']?.['id'] || this.selectedId())
      : (detail?.['tenant']?.['id'] || detail?.['registration']?.['tenant_id'] || this.selectedId());
    if (!targetId) return;

    const endpointMap = {
      approve: API_ENDPOINTS.PLATFORM.TENANT_APPROVE(targetId),
      reject: API_ENDPOINTS.PLATFORM.TENANT_REJECT(targetId),
      'request-information': API_ENDPOINTS.PLATFORM.TENANT_REQUEST_INFO(targetId),
      activate: API_ENDPOINTS.PLATFORM.TENANT_ACTIVATE(targetId),
      suspend: API_ENDPOINTS.PLATFORM.TENANT_SUSPEND(targetId),
      reactivate: API_ENDPOINTS.PLATFORM.TENANT_REACTIVATE(targetId),
    };

    const body =
      action === 'reject' || action === 'suspend'
        ? { reason: this.actionNotes || `Action: ${action}` }
        : { notes: this.actionNotes || `Action: ${action}` };

    this.http.post<Record<string, any>>(this.api(endpointMap[action]), body).subscribe({
      next: (res) => {
        if (res && res['ok'] === false) {
          this.toast.error(String(res['message'] || `Tenant action "${action}" failed`));
          return;
        }
        const baseEnv = res?.['result']?.['base_environment'];
        if (baseEnv?.['summary']) {
          this.envStatus.set(baseEnv);
          this.toast.success(`Tenant action "${action}" completed`, { description: String(baseEnv['summary']) });
        } else {
          this.toast.success(`Tenant action "${action}" completed`);
        }
        const nextId = String(res?.['result']?.['tenant_id'] || res?.['tenant']?.['id'] || targetId);
        this.loadAll();
        this.selectEntity(nextId, 'TENANT');
      },
    });
  }

  runBaseEnvSetup(): void {
    const tenantId = this.selectedDetail()?.['tenant']?.['id'] || this.selectedId();
    if (!tenantId) return;
    this.http.post<Record<string, any>>(this.api(API_ENDPOINTS.PLATFORM.TENANT_SETUP_BASE_ENV(tenantId)), {}).subscribe({
      next: (res) => {
        this.envStatus.set(res);
        if (res?.['ready_for_superuser_login']) {
          this.toast.success('Base Tenant Environment Ready', { description: String(res['summary'] || '') });
        } else {
          this.toast.info('Base Tenant Environment Verified', { description: String(res?.['summary'] || '') });
        }
      },
      error: () => this.toast.error('Failed to setup/verify base tenant environment'),
    });
  }

  updatePlan(): void {
    const tenantId = this.selectedDetail()?.['tenant']?.['id'];
    if (!tenantId) return;
    this.http
      .put<Record<string, any>>(this.api(API_ENDPOINTS.PLATFORM_ADMIN.SUBSCRIPTION(tenantId)), {
        subscription_plan: this.selectedPlanCode,
      })
      .subscribe({
        next: () => {
          this.toast.success(`Subscription updated to ${this.selectedPlanCode}`);
          this.loadAll();
          this.selectEntity(tenantId, 'TENANT');
        },
      });
  }

  formatBytes(bytes: number | null | undefined): string {
    const val = Number(bytes || 0);
    if (val < 1024) return `${val} B`;
    if (val < 1024 * 1024) return `${(val / 1024).toFixed(1)} KB`;
    if (val < 1024 * 1024 * 1024) return `${(val / (1024 * 1024)).toFixed(2)} MB`;
    return `${(val / (1024 * 1024 * 1024)).toFixed(2)} GB`;
  }
}
