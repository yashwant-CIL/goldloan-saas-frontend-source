import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { API_ENDPOINTS } from '../../core/api/api.config';
import { getAppEnv } from '../../core/config/app-env';
import { ReferenceDataService } from '../../core/services/reference-data.service';
import { ToastService } from '../../shared/services/toast.service';

type TenantTab = 'onboarding' | 'profile' | 'features' | 'org' | 'audit' | 'workflows';

@Component({
  selector: 'app-tenant-admin',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="space-y-6">
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <span class="text-xs font-bold uppercase tracking-wider text-blue-600">NBFC Tenant Administration</span>
          <h1 class="text-2xl font-black text-slate-900">
            {{ profile()?.['display_name'] || 'Tenant Administration Workspace' }}
          </h1>
          <p class="text-xs text-slate-500 font-mono">
            Code: {{ profile()?.['tenant_code'] || '...' }} • Status: {{ profile()?.['status'] || '...' }} • Plan: {{ profile()?.['subscription_plan'] || '...' }}
          </p>
        </div>
        <div class="flex items-center gap-2">
          <a
            routerLink="/admin-console"
            class="px-4 py-2 rounded-xl bg-white border border-slate-300 text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            ← Back to Admin Console
          </a>
          <button
            type="button"
            (click)="loadAll()"
            class="px-4 py-2 rounded-xl bg-white border border-slate-300 text-xs font-bold hover:bg-slate-50 cursor-pointer"
          >
            ↻ Refresh Workspace
          </button>
        </div>
      </div>

      <!-- Navigation Tabs -->
      <div class="flex flex-wrap gap-2 border-b border-slate-200 pb-3">
        @for (tab of tabs; track tab.key) {
          <button
            type="button"
            (click)="activeTab.set(tab.key)"
            class="px-4 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer"
            [ngClass]="
              activeTab() === tab.key
                ? 'bg-blue-600 text-white shadow-xs'
                : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
            "
          >
            {{ tab.label }}
          </button>
        }
      </div>

      <!-- TAB 1: Post-Activation Onboarding Checklist -->
      @if (activeTab() === 'onboarding') {
        <section class="bg-white border border-slate-200 rounded-2xl p-6 shadow-2xs space-y-5">
          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 class="text-lg font-black text-slate-900">Post-Activation Operational Onboarding</h2>
              <p class="text-xs text-slate-500">
                Complete all mandatory setup steps before enabling live gold loan originations across branches.
              </p>
            </div>
            @if (progress()) {
              <div class="text-right">
                <div class="text-lg font-black text-blue-600">{{ progress()!['progress_percent'] ?? 0 }}% Ready</div>
                <div class="text-xs text-slate-500">
                  {{ progress()!['completed_steps'] ?? 0 }} / {{ progress()!['total_steps'] ?? 0 }} steps completed
                </div>
              </div>
            }
          </div>

          <div class="w-full h-2.5 rounded-full bg-slate-100 overflow-hidden">
            <div
              class="h-full bg-emerald-600 transition-all duration-300"
              [style.width.%]="progress()?.['progress_percent'] ?? 0"
            ></div>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
            @for (step of onboardingChecklist(); track step['step_code']) {
              <div class="p-4 rounded-xl border border-slate-200 bg-slate-50/70 flex items-center justify-between gap-3">
                <div>
                  <div class="text-xs font-mono font-bold text-slate-500">STEP {{ step['step_order'] }} • {{ step['step_code'] }}</div>
                  <div class="text-sm font-bold text-slate-900 mt-0.5">{{ step['step_title'] }}</div>
                </div>
                @if (step['is_completed']) {
                  <span class="px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold shrink-0">✓ Done</span>
                } @else {
                  <button
                    type="button"
                    (click)="completeStep(step['step_code'])"
                    class="px-3.5 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shrink-0 cursor-pointer"
                  >
                    Mark Complete
                  </button>
                }
              </div>
            }
          </div>
        </section>
      }

      <!-- TAB 2: Profile, Legal Info, Directors & Signatories -->
      @if (activeTab() === 'profile') {
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <section class="bg-white border border-slate-200 rounded-2xl p-5 shadow-2xs space-y-5">
            <h2 class="text-base font-black text-slate-900">NBFC Organization Profile & Legal Entities</h2>

            <!-- Update Tenant Profile -->
            <div class="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
              <div class="text-xs font-bold text-slate-700 uppercase">Update Display Profile</div>
              <div class="flex gap-2">
                <input
                  type="text"
                  [(ngModel)]="editDisplayName"
                  placeholder="Tenant display name"
                  class="flex-1 px-3 py-2 rounded-xl border border-slate-300 text-xs bg-white"
                />
                <button
                  type="button"
                  (click)="saveProfile()"
                  class="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold cursor-pointer"
                >
                  Save Profile
                </button>
              </div>
            </div>

            <!-- Legal Entities -->
            <div class="space-y-2">
              <div class="text-xs font-bold text-slate-700 uppercase">Legal Entities ({{ legalEntities().length }})</div>
              @for (le of legalEntities(); track le['id']) {
                <div class="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-1">
                  <div class="flex justify-between">
                    <span class="font-bold text-slate-900">{{ le['legal_name'] || le['entity_name'] }}</span>
                    <span class="font-mono text-blue-700 font-bold">{{ le['rbi_registration_no'] || le['registration_number'] || 'N/A' }}</span>
                  </div>
                  <div class="text-slate-500">
                    Layer: <span class="font-mono">{{ le['nbfc_layer'] || 'BASE' }}</span> •
                    Category: <span class="font-mono">{{ le['nbfc_category'] || le['regulated_entity_type'] || 'NBFC' }}</span>
                  </div>
                </div>
              } @empty {
                <p class="text-xs text-slate-400">No legal entity records found.</p>
              }
            </div>

            @if (statutoryRegistrations().length || orgAddresses().length || orgContacts().length) {
              <div class="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1 text-[11px]">
                <div class="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                  <div class="font-bold text-slate-700">Statutory IDs ({{ statutoryRegistrations().length }})</div>
                  @for (sr of statutoryRegistrations(); track sr['id']) {
                    <div class="font-mono text-slate-600 truncate">{{ sr['registration_type'] }}: {{ sr['registration_number_public'] }}</div>
                  }
                </div>
                <div class="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                  <div class="font-bold text-slate-700">Offices ({{ orgAddresses().length }})</div>
                  @for (a of orgAddresses(); track a['id']) {
                    <div class="text-slate-600 truncate">{{ a['address_type'] }}: {{ a['village_town_city'] }}, {{ a['state_ut_code'] }}</div>
                  }
                </div>
                <div class="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                  <div class="font-bold text-slate-700">Key Officers ({{ orgContacts().length }})</div>
                  @for (c of orgContacts(); track c['id']) {
                    <div class="text-slate-600 truncate">{{ c['contact_type'] }}: {{ c['contact_display_name'] }}</div>
                  }
                </div>
              </div>
            }

            <!-- Add Director -->
            <div class="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
              <div class="text-xs font-bold text-slate-700 uppercase">Add Director / KMP</div>
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <input
                  type="text"
                  [(ngModel)]="newDirectorName"
                  placeholder="Full Name *"
                  class="px-3 py-2 rounded-xl border border-slate-300 text-xs bg-white"
                />
                <input
                  type="text"
                  [(ngModel)]="newDirectorDin"
                  placeholder="DIN (8 digits)"
                  class="px-3 py-2 rounded-xl border border-slate-300 text-xs bg-white font-mono"
                />
                <input
                  type="text"
                  [(ngModel)]="newDirectorDesignation"
                  placeholder="Designation (e.g. Managing Director)"
                  class="px-3 py-2 rounded-xl border border-slate-300 text-xs bg-white"
                />
                <button
                  type="button"
                  (click)="addDirector()"
                  class="px-4 py-2 rounded-xl bg-slate-900 hover:bg-blue-600 text-white text-xs font-bold cursor-pointer"
                >
                  + Add Director
                </button>
              </div>
            </div>

            <!-- Directors List -->
            <div class="space-y-2">
              <h3 class="text-xs font-bold text-slate-700 uppercase">Board Directors ({{ directors().length }})</h3>
              @for (d of directors(); track d['id']) {
                <div class="p-3 rounded-xl bg-slate-50 border border-slate-100 text-xs flex justify-between items-center">
                  <div>
                    <div class="font-bold">{{ d['full_name'] || d['name'] }}</div>
                    <div class="text-slate-500">DIN: {{ d['din'] || 'N/A' }} • {{ d['designation'] }}</div>
                  </div>
                  <div class="flex items-center gap-2">
                    <span class="px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 font-semibold">{{ d['status'] || 'ACTIVE' }}</span>
                    @if (d['status'] !== 'REMOVED') {
                      <button
                        type="button"
                        (click)="removeDirector(d['id'])"
                        class="text-rose-600 hover:underline font-semibold cursor-pointer"
                      >
                        Remove
                      </button>
                    }
                  </div>
                </div>
              } @empty {
                <p class="text-xs text-slate-400">No directors recorded yet.</p>
              }
            </div>
          </section>

          <section class="bg-white border border-slate-200 rounded-2xl p-5 shadow-2xs space-y-4">
            <h2 class="text-base font-black text-slate-900">Authorized Signatories & Profile Change Audit</h2>

            <!-- Add Authorized Signatory -->
            <div class="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5">
              <div class="text-xs font-bold text-slate-700 uppercase">Add Authorized Signatory</div>
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <input
                  type="text"
                  [(ngModel)]="newSignatoryName"
                  placeholder="Signatory Full Name *"
                  class="px-3 py-2 rounded-xl border border-slate-300 text-xs bg-white"
                />
                <input
                  type="text"
                  [(ngModel)]="newSignatoryDesignation"
                  placeholder="Designation"
                  class="px-3 py-2 rounded-xl border border-slate-300 text-xs bg-white"
                />
                <input
                  type="email"
                  [(ngModel)]="newSignatoryEmail"
                  placeholder="Official Email"
                  class="px-3 py-2 rounded-xl border border-slate-300 text-xs bg-white"
                />
                <button
                  type="button"
                  (click)="addSignatory()"
                  class="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer"
                >
                  + Add Signatory
                </button>
              </div>
            </div>

            <div class="space-y-2">
              @for (s of signatories(); track s['id']) {
                <div class="p-3 rounded-xl bg-emerald-50/60 border border-emerald-200 text-xs flex justify-between">
                  <div>
                    <div class="font-bold text-slate-900">{{ s['full_name'] }}</div>
                    <div class="text-slate-600">{{ s['designation'] }} • {{ s['email'] || s['mobile'] }}</div>
                  </div>
                  <span class="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold h-fit">SIGNATORY</span>
                </div>
              } @empty {
                <p class="text-xs text-slate-400">No authorized signatories designated yet.</p>
              }
            </div>

            <div class="pt-3 border-t border-slate-200 space-y-2 max-h-80 overflow-y-auto">
              <div class="text-xs font-bold text-slate-700 uppercase">Profile & Status Audit History</div>
              @for (c of changeHistory(); track c['id']) {
                <div class="p-3 rounded-xl bg-slate-50 border border-slate-100 text-xs flex justify-between gap-2">
                  <div>
                    <div class="font-bold text-slate-800">
                      {{ c['from_status'] ? c['from_status'] + ' → ' + c['to_status'] : (c['change_type'] || c['field_name'] || c['to_status']) }}
                    </div>
                    <div class="text-slate-500">{{ c['reason'] || ('Status: ' + (c['approval_status'] || c['status'])) }}</div>
                  </div>
                  <span class="font-mono text-[11px] text-slate-500 shrink-0">{{ c['changed_by'] || c['requested_by'] }}</span>
                </div>
              } @empty {
                <p class="text-xs text-slate-400">No profile or status change history yet.</p>
              }
            </div>
          </section>
        </div>
      }

      <!-- TAB 3: Features, Regulatory Limits & Subscription -->
      @if (activeTab() === 'features') {
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <section class="bg-white border border-slate-200 rounded-2xl p-5 shadow-2xs space-y-4">
            <h2 class="text-base font-black text-slate-900">Tenant Feature Toggles</h2>

            <!-- Add/Enable Feature -->
            <div class="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex gap-2">
              <input
                type="text"
                [(ngModel)]="newFeatureCode"
                placeholder="Feature Code (e.g. DOORSTEP_GOLD_LOAN)"
                class="flex-1 px-3 py-2 rounded-xl border border-slate-300 text-xs bg-white font-mono"
              />
              <button
                type="button"
                (click)="addFeature()"
                class="px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold cursor-pointer shrink-0"
              >
                + Enable Feature
              </button>
            </div>

            <div class="space-y-2">
              @for (f of features(); track f['feature_code']) {
                <div class="p-3 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-between text-xs">
                  <div>
                    <div class="font-bold text-slate-900">{{ f['display_name'] || f['feature_code'] }}</div>
                    <div class="font-mono text-[10px] text-slate-500">{{ f['feature_code'] }}</div>
                  </div>
                  <button
                    type="button"
                    (click)="toggleFeature(f)"
                    class="px-3 py-1 rounded-full text-[11px] font-bold cursor-pointer"
                    [ngClass]="f['enabled'] ? 'bg-emerald-600 text-white' : 'bg-slate-300 text-slate-700'"
                  >
                    {{ f['enabled'] ? 'ENABLED' : 'DISABLED' }}
                  </button>
                </div>
              } @empty {
                <p class="text-xs text-slate-400">No feature toggles configured for this tenant.</p>
              }
            </div>
          </section>

          <section class="bg-white border border-slate-200 rounded-2xl p-5 shadow-2xs space-y-4">
            <h2 class="text-base font-black text-slate-900">RBI LTV, Cash (Sec 269ST) & Lending Limits</h2>

            <!-- Upsert Regulatory / Lending Limit -->
            <div class="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5">
              <div class="text-xs font-bold text-slate-700 uppercase">Configure Operational Limit</div>
              <div class="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <input
                  type="text"
                  [(ngModel)]="newLimitKey"
                  placeholder="e.g. max_ltv_percent"
                  class="px-3 py-2 rounded-xl border border-slate-300 text-xs bg-white font-mono"
                />
                <input
                  type="text"
                  [(ngModel)]="newLimitValue"
                  placeholder="e.g. 75"
                  class="px-3 py-2 rounded-xl border border-slate-300 text-xs bg-white font-mono"
                />
                <button
                  type="button"
                  (click)="saveLimit()"
                  class="px-3 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold cursor-pointer"
                >
                  Save Limit
                </button>
              </div>
            </div>

            <div class="space-y-2">
              @for (lim of limits()?.['configuration_limits'] ?? []; track lim['config_key']) {
                <div class="p-3 rounded-xl bg-slate-50 border border-slate-100 text-xs flex justify-between items-center">
                  <div>
                    <div class="font-mono font-bold text-slate-800">{{ lim['config_key'] }}</div>
                    <div class="text-slate-500">{{ lim['description'] }}</div>
                  </div>
                  <span class="px-2.5 py-1 rounded-lg bg-white border border-slate-200 font-mono font-bold">
                    {{ lim['config_value'] | json }}
                  </span>
                </div>
              }
            </div>

            <div class="p-4 rounded-xl bg-blue-50/70 border border-blue-200 text-xs space-y-2">
              <div class="font-black text-blue-900 uppercase">Subscription & Quota</div>
              <div>Active Plan: <strong>{{ subscription()?.['subscription_plan'] }}</strong> ({{ subscription()?.['status'] }})</div>
              <div class="flex gap-2">
                <select [(ngModel)]="selectedSubPlan" class="flex-1 px-3 py-2 rounded-xl border border-blue-200 text-xs bg-white">
                  @for (p of refData.subscriptionPlans(); track p.plan_code) {
                    <option [value]="p.plan_code">{{ p.display_name }} ({{ p.plan_code }})</option>
                  }
                </select>
                <button
                  type="button"
                  (click)="updateOwnSubscription()"
                  class="px-3.5 py-2 rounded-xl bg-blue-600 text-white text-xs font-bold cursor-pointer"
                >
                  Update Plan
                </button>
              </div>
            </div>

            <!-- Business Rules & Portal Branding -->
            <div class="pt-3 border-t border-slate-200 space-y-3">
              <div class="text-xs font-bold text-slate-700 uppercase">Business Rules ({{ businessRules().length }}) & Portal Branding</div>
              <div class="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <input
                  type="text"
                  [(ngModel)]="newRuleCode"
                  placeholder="Rule Code (e.g. RBI_MAX_LTV)"
                  class="px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-mono"
                />
                <input
                  type="text"
                  [(ngModel)]="newRuleCategory"
                  placeholder="Category (LENDING)"
                  class="px-3 py-1.5 rounded-lg border border-slate-300 text-xs"
                />
                <button
                  type="button"
                  (click)="saveBusinessRule()"
                  class="px-3 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-bold cursor-pointer"
                >
                  + Save Rule
                </button>
              </div>
              @for (br of businessRules(); track br['id']) {
                <div class="p-2.5 rounded-lg bg-slate-50 border border-slate-200 text-xs flex justify-between">
                  <span class="font-mono font-bold text-slate-900">{{ br['rule_code'] }} ({{ br['category'] }})</span>
                  <span class="font-mono text-[11px] text-slate-600">{{ br['rule_payload'] | json }}</span>
                </div>
              }
              <div class="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                <div class="text-[11px] font-bold text-slate-700 uppercase">NBFC Portal Branding</div>
                <div class="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <input type="text" [(ngModel)]="brandingTitle" placeholder="Portal Title" class="px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs bg-white" />
                  <input type="text" [(ngModel)]="brandingSupportEmail" placeholder="Support Email" class="px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs bg-white" />
                  <button type="button" (click)="saveBranding()" class="px-3 py-1.5 rounded-lg bg-indigo-600 text-white text-xs font-bold cursor-pointer">Save Branding</button>
                </div>
              </div>
            </div>
          </section>
        </div>
      }

      <!-- TAB 4: Organizational Hierarchy, Branches, Members & Roles -->
      @if (activeTab() === 'org') {
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <!-- Zones, Regions & Branches -->
          <section class="bg-white border border-slate-200 rounded-2xl p-5 shadow-2xs space-y-4">
            <div class="flex items-center justify-between">
              <h2 class="text-base font-black text-slate-900">Branches ({{ branches().length }}), Zones ({{ zones().length }}) & Regions ({{ regions().length }})</h2>
            </div>

            <!-- Quick Create Zone & Region -->
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3.5 rounded-xl bg-slate-50 border border-slate-200">
              <div class="space-y-1.5">
                <div class="text-[11px] font-bold text-slate-600 uppercase">Add Zone</div>
                <div class="flex gap-1.5">
                  <input
                    type="text"
                    [(ngModel)]="newZoneCode"
                    placeholder="WEST"
                    class="w-20 px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs bg-white font-mono"
                  />
                  <input
                    type="text"
                    [(ngModel)]="newZoneName"
                    placeholder="West Zone"
                    class="flex-1 px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs bg-white"
                  />
                  <button
                    type="button"
                    (click)="createZone()"
                    class="px-2.5 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-bold cursor-pointer"
                  >
                    +
                  </button>
                </div>
              </div>
              <div class="space-y-1.5">
                <div class="text-[11px] font-bold text-slate-600 uppercase">Add Region</div>
                <div class="flex gap-1.5">
                  <input
                    type="text"
                    [(ngModel)]="newRegionCode"
                    placeholder="MH-01"
                    class="w-20 px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs bg-white font-mono"
                  />
                  <input
                    type="text"
                    [(ngModel)]="newRegionName"
                    placeholder="Mumbai Region"
                    class="flex-1 px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs bg-white"
                  />
                  <button
                    type="button"
                    (click)="createRegion()"
                    class="px-2.5 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-bold cursor-pointer"
                  >
                    +
                  </button>
                </div>
              </div>
            </div>

            <!-- Quick Create Branch -->
            <div class="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5">
              <div class="text-xs font-bold text-slate-700 uppercase">Create New Branch</div>
              <div class="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  [(ngModel)]="newBranchCode"
                  placeholder="Branch Code (e.g. BR-MUM-01)"
                  class="px-3 py-2 rounded-xl border border-slate-300 text-xs bg-white font-mono"
                />
                <input
                  type="text"
                  [(ngModel)]="newBranchName"
                  placeholder="Branch Name *"
                  class="px-3 py-2 rounded-xl border border-slate-300 text-xs bg-white"
                />
                <input
                  type="text"
                  [(ngModel)]="newBranchCity"
                  placeholder="City"
                  class="px-3 py-2 rounded-xl border border-slate-300 text-xs bg-white"
                />
                <button
                  type="button"
                  (click)="createBranch()"
                  class="px-3 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold cursor-pointer"
                >
                  + Create Branch
                </button>
              </div>
            </div>

            <div class="space-y-2 max-h-72 overflow-y-auto">
              @for (b of branches(); track (b['id'] || b['branch_id'])) {
                <div class="p-3 rounded-xl bg-slate-50 border border-slate-100 text-xs flex items-center justify-between">
                  <div>
                    <div class="font-bold text-slate-900">{{ b['branch_name'] || b['display_name'] }}</div>
                    <div class="font-mono text-[11px] text-slate-500">{{ b['branch_code'] }} • {{ b['city'] || b['state'] || b['branch_type'] }}</div>
                  </div>
                  <button
                    type="button"
                    (click)="toggleBranchStatus(b)"
                    class="px-2.5 py-0.5 rounded-full text-[10px] font-bold cursor-pointer"
                    [ngClass]="b['status'] === 'ACTIVE' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'"
                  >
                    {{ b['status'] }}
                  </button>
                </div>
              } @empty {
                <p class="text-xs text-slate-400">No branches configured.</p>
              }
            </div>
          </section>

          <!-- Members & Roles -->
          <section class="bg-white border border-slate-200 rounded-2xl p-5 shadow-2xs space-y-4">
            <h2 class="text-base font-black text-slate-900">NBFC Users ({{ members().length }}) & Roles ({{ roles().length }})</h2>

            <!-- Provision Member (Keycloak + PostgreSQL + Role + Branch + TOTP MFA) -->
            <div class="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5">
              <div class="flex items-center justify-between">
                <div class="text-xs font-bold text-slate-700 uppercase">Provision NBFC Staff User</div>
                <span class="text-[10px] font-semibold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded-full">
                  MFA (Microsoft Authenticator TOTP) enforced on first login
                </span>
              </div>
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <input
                  type="text"
                  [(ngModel)]="newMemberSubject"
                  placeholder="Login Username (lowercase) *"
                  class="px-3 py-2 rounded-xl border border-slate-300 text-xs bg-white font-mono"
                />
                <input
                  type="text"
                  [(ngModel)]="newMemberName"
                  placeholder="Display Name *"
                  class="px-3 py-2 rounded-xl border border-slate-300 text-xs bg-white"
                />
                <input
                  type="email"
                  [(ngModel)]="newMemberEmail"
                  placeholder="Official Email *"
                  class="px-3 py-2 rounded-xl border border-slate-300 text-xs bg-white"
                />
                <input
                  type="password"
                  [(ngModel)]="newMemberPassword"
                  placeholder="Initial Password (min 8 chars) *"
                  class="px-3 py-2 rounded-xl border border-slate-300 text-xs bg-white"
                />
                <select [(ngModel)]="newMemberRoleCode" class="px-3 py-2 rounded-xl border border-slate-300 text-xs bg-white">
                  <option value="">Select Initial Role...</option>
                  @for (r of roles(); track (r['id'] || r['role_id'])) {
                    <option [value]="r['role_code']">{{ r['role_code'] }} — {{ r['display_name'] }}</option>
                  }
                </select>
                <select [(ngModel)]="newMemberBranchId" class="px-3 py-2 rounded-xl border border-slate-300 text-xs bg-white">
                  <option value="">Select Home Branch...</option>
                  @for (b of branches(); track (b['id'] || b['branch_id'])) {
                    <option [value]="b['id'] || b['branch_id']">{{ b['branch_code'] }} — {{ b['branch_name'] || b['display_name'] }}</option>
                  }
                </select>
                <button
                  type="button"
                  (click)="provisionMember()"
                  class="sm:col-span-2 px-3 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold cursor-pointer"
                >
                  + Create User in Keycloak & PostgreSQL (With Mandatory TOTP)
                </button>
              </div>
            </div>

            <!-- Quick Create Role -->
            <div class="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex gap-2 items-center">
              <input
                type="text"
                [(ngModel)]="newRoleCode"
                placeholder="Role Code (e.g. GOLD_APPRAISER)"
                class="flex-1 px-3 py-2 rounded-xl border border-slate-300 text-xs bg-white font-mono"
              />
              <input
                type="text"
                [(ngModel)]="newRoleName"
                placeholder="Display Name"
                class="flex-1 px-3 py-2 rounded-xl border border-slate-300 text-xs bg-white"
              />
              <button
                type="button"
                (click)="createRole()"
                class="px-3 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold cursor-pointer shrink-0"
              >
                + Add Role
              </button>
            </div>

            <div class="space-y-2 max-h-72 overflow-y-auto">
              @for (m of members(); track (m['id'] || m['member_id'])) {
                <div class="p-3 rounded-xl bg-slate-50 border border-slate-100 text-xs space-y-2">
                  <div class="flex items-center justify-between gap-2">
                    <div>
                      <div class="font-bold text-slate-900">
                        {{ m['display_name'] }}
                        @if (m['roles']) {
                          <span class="ml-1.5 px-2 py-0.5 rounded bg-indigo-50 text-indigo-700 font-mono text-[10px]">{{ m['roles'] }}</span>
                        }
                      </div>
                      <div class="font-mono text-[11px] text-slate-500">
                        {{ m['username'] || m['keycloak_subject'] }} • {{ m['email'] }} • MFA: {{ m['mfa_enforced'] ? 'TOTP Required' : 'Optional' }}
                      </div>
                    </div>
                    <div class="flex items-center gap-1.5 shrink-0">
                      <span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-100 text-blue-800">{{ m['status'] }}</span>
                      @if (m['status'] === 'LOCKED') {
                        <button type="button" (click)="memberAction(m['id'] || m['member_id'], 'unlock')" class="px-2 py-1 rounded bg-emerald-600 text-white text-[10px] font-bold cursor-pointer">Unlock</button>
                      } @else if (m['status'] === 'SUSPENDED') {
                        <button type="button" (click)="memberAction(m['id'] || m['member_id'], 'reactivate')" class="px-2 py-1 rounded bg-emerald-600 text-white text-[10px] font-bold cursor-pointer">Reactivate</button>
                      } @else {
                        <button type="button" (click)="memberAction(m['id'] || m['member_id'], 'lock')" class="px-2 py-1 rounded bg-amber-500 text-white text-[10px] font-bold cursor-pointer">Lock</button>
                        <button type="button" (click)="memberAction(m['id'] || m['member_id'], 'suspend')" class="px-2 py-1 rounded bg-rose-600 text-white text-[10px] font-bold cursor-pointer">Suspend</button>
                      }
                    </div>
                  </div>
                  <div class="flex flex-wrap gap-1.5 items-center pt-1 border-t border-slate-200/70">
                    <select #roleSel class="px-2 py-1 rounded border border-slate-300 text-[11px] bg-white">
                      <option value="">Assign Role...</option>
                      @for (r of roles(); track (r['id'] || r['role_id'])) {
                        <option [value]="r['id'] || r['role_id']">{{ r['role_code'] }}</option>
                      }
                    </select>
                    <button type="button" (click)="assignMemberRole(m['id'] || m['member_id'], roleSel.value)" class="px-2 py-1 rounded bg-slate-800 text-white text-[10px] font-bold cursor-pointer">
                      Set Role
                    </button>
                    <select #brSel class="px-2 py-1 rounded border border-slate-300 text-[11px] bg-white">
                      <option value="">Assign Branch...</option>
                      @for (b of branches(); track (b['id'] || b['branch_id'])) {
                        <option [value]="b['id'] || b['branch_id']">{{ b['branch_code'] }}</option>
                      }
                    </select>
                    <button type="button" (click)="assignMemberBranch(m['id'] || m['member_id'], brSel.value)" class="px-2 py-1 rounded bg-indigo-700 text-white text-[10px] font-bold cursor-pointer">
                      Grant Branch
                    </button>
                  </div>
                </div>
              } @empty {
                <p class="text-xs text-slate-400">No members found.</p>
              }
            </div>

            <div class="pt-2 border-t border-slate-200 space-y-2">
              <h3 class="text-xs font-bold uppercase text-slate-600">RBAC Roles</h3>
              <div class="flex flex-wrap gap-1.5">
                @for (r of roles(); track (r['id'] || r['role_id'])) {
                  <span class="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-800 text-[11px] font-mono font-bold">
                    {{ r['role_code'] }}
                  </span>
                }
              </div>
            </div>

            <div class="pt-3 border-t border-slate-200 space-y-2">
              <h3 class="text-xs font-bold uppercase text-slate-600">IAM Responsibilities ({{ responsibilities().length }})</h3>
              <div class="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <input
                  type="text"
                  [(ngModel)]="newRespCode"
                  placeholder="Responsibility code (e.g. GOLD_CUSTODY)"
                  class="px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-mono"
                />
                <input
                  type="text"
                  [(ngModel)]="newRespName"
                  placeholder="Display name"
                  class="px-3 py-1.5 rounded-lg border border-slate-300 text-xs"
                />
                <div class="flex gap-1.5">
                  <input
                    type="text"
                    [(ngModel)]="newRespModule"
                    placeholder="Module (e.g. COLLATERAL)"
                    class="flex-1 px-3 py-1.5 rounded-lg border border-slate-300 text-xs"
                  />
                  <button
                    type="button"
                    (click)="createResponsibility()"
                    class="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold cursor-pointer shrink-0"
                  >
                    + Add
                  </button>
                </div>
              </div>
              <div class="space-y-1.5 max-h-40 overflow-y-auto">
                @for (resp of responsibilities(); track resp['id']) {
                  <div class="p-2.5 rounded-lg bg-slate-50 border border-slate-200 text-xs flex items-center justify-between">
                    <div>
                      <span class="font-mono font-bold text-slate-900">{{ resp['responsibility_code'] }}</span>
                      <span class="text-slate-600 ml-1.5">— {{ resp['display_name'] }}</span>
                    </div>
                    <span class="px-2 py-0.5 rounded bg-indigo-50 text-indigo-700 font-mono text-[10px] font-bold">
                      {{ resp['module'] || 'GENERAL' }} • {{ resp['action_count'] ?? 0 }} actions
                    </span>
                  </div>
                } @empty {
                  <p class="text-xs text-slate-400">No responsibilities defined yet.</p>
                }
              </div>
            </div>
          </section>
        </div>
      }

      <!-- TAB 5: Audit Feed & RBI Compliance Filings -->
      @if (activeTab() === 'audit') {
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <section class="bg-white border border-slate-200 rounded-2xl p-5 shadow-2xs space-y-4">
            <h2 class="text-base font-black text-slate-900">RBI Regulatory Filings ({{ rbiFilings().length }})</h2>

            <!-- Create RBI Filing -->
            <div class="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
              <div class="text-xs font-bold text-slate-700 uppercase">Record RBI / Statutory Return</div>
              <div class="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  [(ngModel)]="newFilingCode"
                  placeholder="Return Code (e.g. NBS-7)"
                  class="px-3 py-2 rounded-xl border border-slate-300 text-xs bg-white font-mono"
                />
                <input
                  type="text"
                  [(ngModel)]="newFilingTitle"
                  placeholder="Return Title"
                  class="px-3 py-2 rounded-xl border border-slate-300 text-xs bg-white"
                />
                <input
                  type="date"
                  [(ngModel)]="newFilingDueDate"
                  class="px-3 py-2 rounded-xl border border-slate-300 text-xs bg-white"
                />
                <button
                  type="button"
                  (click)="createRbiFiling()"
                  class="px-3 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold cursor-pointer"
                >
                  + Submit Return Record
                </button>
              </div>
            </div>

            <div class="space-y-2 max-h-80 overflow-y-auto">
              @for (f of rbiFilings(); track f['id']) {
                <div class="p-3 rounded-xl bg-slate-50 border border-slate-100 text-xs flex justify-between">
                  <div>
                    <div class="font-bold text-slate-900">{{ f['return_code'] }} — {{ f['return_title'] }}</div>
                    <div class="text-slate-500">{{ f['filing_frequency'] }} • Due: {{ f['due_date'] }}</div>
                  </div>
                  <span class="px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-800 font-bold h-fit">{{ f['status'] }}</span>
                </div>
              } @empty {
                <p class="text-xs text-slate-400">No RBI regulatory returns recorded yet.</p>
              }
            </div>
          </section>

          <section class="bg-white border border-slate-200 rounded-2xl p-5 shadow-2xs space-y-4">
            <h2 class="text-base font-black text-slate-900">Tenant Security & Regulatory Audit Feed</h2>
            <div class="space-y-2 max-h-96 overflow-y-auto">
              @for (ev of auditFeed(); track ev['id']) {
                <div class="p-3 rounded-xl bg-slate-50 border border-slate-100 text-xs flex justify-between gap-4">
                  <div>
                    <div class="font-bold text-slate-900">{{ ev['event_type'] || ev['action'] }}</div>
                    <div class="text-slate-500">{{ ev['summary'] || ev['entity_type'] }} • Actor: {{ ev['actor_id'] || ev['username'] }}</div>
                  </div>
                  <span class="font-mono text-[11px] text-slate-500 shrink-0">{{ ev['created_at'] }}</span>
                </div>
              } @empty {
                <p class="text-xs text-slate-400">No recent audit events found.</p>
              }
            </div>
          </section>
        </div>
      }
      <!-- TAB 6: Workflows & Maker-Checker Approval Matrix -->
      @if (activeTab() === 'workflows') {
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <section class="bg-white border border-slate-200 rounded-2xl p-5 shadow-2xs space-y-4">
            <h2 class="text-base font-black text-slate-900">NBFC Workflow Definitions ({{ workflows().length }})</h2>
            <div class="p-3.5 rounded-xl bg-slate-50 border border-slate-200 grid grid-cols-1 sm:grid-cols-4 gap-2">
              <input type="text" [(ngModel)]="newWfCode" placeholder="Code (LOAN_SANCTION)" class="px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs font-mono bg-white" />
              <input type="text" [(ngModel)]="newWfName" placeholder="Workflow Title" class="px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs bg-white" />
              <input type="text" [(ngModel)]="newWfModule" placeholder="Module (GOLD_LOAN)" class="px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs bg-white" />
              <button type="button" (click)="createWorkflow()" class="px-3 py-1.5 rounded-lg bg-blue-600 text-white text-xs font-bold cursor-pointer">+ Create</button>
            </div>
            <div class="space-y-2 max-h-96 overflow-y-auto">
              @for (wf of workflows(); track wf['id']) {
                <div class="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs flex items-center justify-between gap-2">
                  <div>
                    <div class="font-bold text-slate-900">{{ wf['display_name'] }}</div>
                    <div class="font-mono text-[11px] text-slate-500">{{ wf['workflow_code'] }} • {{ wf['module'] }} • v{{ wf['version'] }}</div>
                  </div>
                  <div class="flex items-center gap-1.5">
                    <span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-50 text-indigo-800">{{ wf['status'] }}</span>
                    @if (wf['status'] !== 'PUBLISHED') {
                      <button type="button" (click)="workflowStatus(wf['id'], 'publish')" class="px-2 py-1 rounded bg-emerald-600 text-white text-[10px] font-bold cursor-pointer">Publish</button>
                    } @else {
                      <button type="button" (click)="workflowStatus(wf['id'], 'disable')" class="px-2 py-1 rounded bg-slate-700 text-white text-[10px] font-bold cursor-pointer">Disable</button>
                    }
                  </div>
                </div>
              } @empty {
                <p class="text-xs text-slate-400">No workflows configured.</p>
              }
            </div>
          </section>

          <section class="bg-white border border-slate-200 rounded-2xl p-5 shadow-2xs space-y-4">
            <h2 class="text-base font-black text-slate-900">Maker-Checker Approval Matrix ({{ approvalMatrix().length }})</h2>
            <div class="p-3.5 rounded-xl bg-slate-50 border border-slate-200 grid grid-cols-2 sm:grid-cols-5 gap-2">
              <input type="text" [(ngModel)]="newAmModule" placeholder="GOLD_LOAN" class="px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs font-mono bg-white" />
              <input type="number" [(ngModel)]="newAmMin" placeholder="Min ₹" class="px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs bg-white" />
              <input type="number" [(ngModel)]="newAmMax" placeholder="Max ₹" class="px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs bg-white" />
              <input type="text" [(ngModel)]="newAmRole" placeholder="BRANCH_MANAGER" class="px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs font-mono bg-white" />
              <button type="button" (click)="saveApprovalRule()" class="px-3 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-bold cursor-pointer">+ Add Rule</button>
            </div>
            <div class="space-y-2 max-h-96 overflow-y-auto">
              @for (am of approvalMatrix(); track am['id']) {
                <div class="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs flex items-center justify-between">
                  <div>
                    <div class="font-bold text-slate-900">{{ am['module'] }} — Level {{ am['approval_level'] }} ({{ am['required_role_code'] }})</div>
                    <div class="text-slate-500">₹{{ am['min_amount'] }} – {{ am['max_amount'] ?? 'Unlimited' }} • Self-approval prohibited: {{ am['prohibit_self_approval'] ? 'Yes' : 'No' }}</div>
                  </div>
                  <span class="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800 font-bold text-[10px]">{{ am['status'] }}</span>
                </div>
              } @empty {
                <p class="text-xs text-slate-400">No approval matrix rules defined.</p>
              }
            </div>
          </section>
        </div>
      }
    </div>
  `,
})
export class TenantAdminComponent implements OnInit {
  private http = inject(HttpClient);
  private route = inject(ActivatedRoute);
  private toast = inject(ToastService);
  readonly refData = inject(ReferenceDataService);

  readonly activeTab = signal<TenantTab>('onboarding');
  readonly tabs: { key: TenantTab; label: string }[] = [
    { key: 'onboarding', label: '1. Onboarding Checklist' },
    { key: 'profile', label: '2. Profile & Legal Info' },
    { key: 'features', label: '3. Features & Limits' },
    { key: 'org', label: '4. Branches, Users, Roles & Responsibilities' },
    { key: 'audit', label: '5. Audit & RBI Filings' },
    { key: 'workflows', label: '6. Workflows & Approval Matrix' },
  ];

  readonly profile = signal<Record<string, any> | null>(null);
  readonly onboardingChecklist = signal<Record<string, any>[]>([]);
  readonly progress = signal<Record<string, any> | null>(null);
  readonly legalEntities = signal<Record<string, any>[]>([]);
  readonly statutoryRegistrations = signal<Record<string, any>[]>([]);
  readonly orgAddresses = signal<Record<string, any>[]>([]);
  readonly orgContacts = signal<Record<string, any>[]>([]);
  readonly directors = signal<Record<string, any>[]>([]);
  readonly signatories = signal<Record<string, any>[]>([]);
  readonly changeHistory = signal<Record<string, any>[]>([]);
  readonly features = signal<Record<string, any>[]>([]);
  readonly businessRules = signal<Record<string, any>[]>([]);
  readonly branding = signal<Record<string, any> | null>(null);
  readonly limits = signal<Record<string, any> | null>(null);
  readonly subscription = signal<Record<string, any> | null>(null);
  readonly zones = signal<Record<string, any>[]>([]);
  readonly regions = signal<Record<string, any>[]>([]);
  readonly branches = signal<Record<string, any>[]>([]);
  readonly members = signal<Record<string, any>[]>([]);
  readonly roles = signal<Record<string, any>[]>([]);
  readonly responsibilities = signal<Record<string, any>[]>([]);
  readonly auditFeed = signal<Record<string, any>[]>([]);
  readonly rbiFilings = signal<Record<string, any>[]>([]);
  readonly workflows = signal<Record<string, any>[]>([]);
  readonly approvalMatrix = signal<Record<string, any>[]>([]);

  editDisplayName = '';
  newDirectorName = '';
  newDirectorDin = '';
  newDirectorDesignation = 'Director';
  newSignatoryName = '';
  newSignatoryDesignation = 'Authorized Signatory';
  newSignatoryEmail = '';
  newFeatureCode = '';
  newRuleCode = '';
  newRuleCategory = 'LENDING';
  brandingTitle = '';
  brandingSupportEmail = '';
  newLimitKey = '';
  newLimitValue = '';
  selectedSubPlan = 'STANDARD';
  newZoneCode = '';
  newZoneName = '';
  newRegionCode = '';
  newRegionName = '';
  newBranchCode = '';
  newBranchName = '';
  newBranchCity = '';
  newMemberSubject = '';
  newMemberName = '';
  newMemberEmail = '';
  newMemberPassword = '';
  newMemberRoleCode = '';
  newMemberBranchId = '';
  newRoleCode = '';
  newRoleName = '';
  newRespCode = '';
  newRespName = '';
  newRespModule = 'GOLD_LOAN';
  newFilingCode = '';
  newFilingTitle = '';
  newFilingDueDate = '';
  newWfCode = '';
  newWfName = '';
  newWfModule = 'GOLD_LOAN';
  newAmModule = 'GOLD_LOAN';
  newAmMin = 0;
  newAmMax = 500000;
  newAmRole = 'BRANCH_MANAGER';

  private api(path: string): string {
    return `${getAppEnv().apiBaseUrl}${path}`;
  }

  ngOnInit(): void {
    this.route.queryParamMap.subscribe((qp) => {
      const tab = qp.get('tab') as TenantTab | null;
      if (tab && this.tabs.some((t) => t.key === tab)) {
        this.activeTab.set(tab);
      }
    });
    this.loadAll();
  }

  loadAll(): void {
    this.http.get<Record<string, any>>(this.api(API_ENDPOINTS.TENANT_ADMIN.PROFILE)).subscribe({
      next: (res) => {
        const t = res['tenant'] ?? null;
        this.profile.set(t);
        if (t?.['display_name']) this.editDisplayName = t['display_name'];
        if (t?.['subscription_plan']) this.selectedSubPlan = t['subscription_plan'];
      },
    });
    this.http.get<Record<string, any>>(this.api(API_ENDPOINTS.TENANT_ADMIN.ONBOARDING_CHECKLIST)).subscribe({
      next: (res) => this.onboardingChecklist.set(res['checklist'] ?? []),
    });
    this.http.get<Record<string, any>>(this.api(API_ENDPOINTS.TENANT_ADMIN.ONBOARDING_PROGRESS)).subscribe({
      next: (res) => this.progress.set(res),
    });
    this.http.get<Record<string, any>>(this.api(API_ENDPOINTS.TENANT_ADMIN.LEGAL_INFO)).subscribe({
      next: (res) => {
        this.legalEntities.set(res['legal_entities'] ?? []);
        this.statutoryRegistrations.set(res['statutory_registrations'] ?? []);
        this.orgAddresses.set(res['addresses'] ?? []);
        this.orgContacts.set(res['contacts'] ?? []);
      },
    });
    this.http.get<Record<string, any>>(this.api(API_ENDPOINTS.TENANT_ADMIN.DIRECTORS)).subscribe({
      next: (res) => this.directors.set(res['directors'] ?? []),
    });
    this.http.get<Record<string, any>>(this.api(API_ENDPOINTS.TENANT_ADMIN.SIGNATORIES)).subscribe({
      next: (res) => this.signatories.set(res['signatories'] ?? []),
    });
    this.http.get<Record<string, any>>(this.api(API_ENDPOINTS.TENANT_ADMIN.CHANGE_HISTORY)).subscribe({
      next: (res) => this.changeHistory.set(res['status_history'] ?? res['changes'] ?? res['history'] ?? []),
    });
    this.http.get<Record<string, any>>(this.api(API_ENDPOINTS.TENANT_ADMIN.FEATURES)).subscribe({
      next: (res) => this.features.set(res['features'] ?? []),
    });
    this.http.get<Record<string, any>>(this.api(API_ENDPOINTS.TENANT_ADMIN.BUSINESS_RULES)).subscribe({
      next: (res) => this.businessRules.set(res['business_rules'] ?? []),
    });
    this.http.get<Record<string, any>>(this.api(API_ENDPOINTS.TENANT_ADMIN.BRANDING)).subscribe({
      next: (res) => {
        const b = res['branding'] ?? null;
        this.branding.set(b);
        if (b?.['portal_title']) this.brandingTitle = b['portal_title'];
        if (b?.['support_email']) this.brandingSupportEmail = b['support_email'];
      },
    });
    this.http.get<Record<string, any>>(this.api(API_ENDPOINTS.TENANT_ADMIN.LIMITS)).subscribe({
      next: (res) => this.limits.set(res),
    });
    this.http.get<Record<string, any>>(this.api(API_ENDPOINTS.TENANT_ADMIN.SUBSCRIPTION)).subscribe({
      next: (res) => this.subscription.set(res['subscription'] ?? null),
    });
    this.http.get<Record<string, any>>(this.api(API_ENDPOINTS.BRANCHES.ZONES)).subscribe({
      next: (res) => this.zones.set(res['zones'] ?? []),
    });
    this.http.get<Record<string, any>>(this.api(API_ENDPOINTS.BRANCHES.REGIONS)).subscribe({
      next: (res) => this.regions.set(res['regions'] ?? []),
    });
    this.http.get<Record<string, any>>(this.api(API_ENDPOINTS.BRANCHES.BASE)).subscribe({
      next: (res) => this.branches.set(res['branches'] ?? res['items'] ?? []),
    });
    this.http.get<Record<string, any>>(this.api(API_ENDPOINTS.MEMBERS.BASE)).subscribe({
      next: (res) => this.members.set(res['members'] ?? res['items'] ?? []),
    });
    this.http.get<Record<string, any>>(this.api(API_ENDPOINTS.ROLES.BASE)).subscribe({
      next: (res) => this.roles.set(res['roles'] ?? res['items'] ?? []),
    });
    this.http.get<Record<string, any>>(this.api(API_ENDPOINTS.TENANT_ADMIN.RESPONSIBILITIES)).subscribe({
      next: (res) => this.responsibilities.set(res['responsibilities'] ?? []),
    });
    this.http.get<Record<string, any>>(this.api(API_ENDPOINTS.AUDIT.FEED)).subscribe({
      next: (res) => this.auditFeed.set(res['events'] ?? res['logs'] ?? res['items'] ?? []),
    });
    this.http.get<Record<string, any>>(this.api(API_ENDPOINTS.AUDIT.RBI_FILINGS)).subscribe({
      next: (res) => this.rbiFilings.set(res['filings'] ?? []),
    });
    this.http.get<Record<string, any>>(this.api(API_ENDPOINTS.WORKFLOW.DEFINITIONS)).subscribe({
      next: (res) => this.workflows.set(res['definitions'] ?? []),
    });
    this.http.get<Record<string, any>>(this.api(API_ENDPOINTS.WORKFLOW.APPROVAL_MATRIX)).subscribe({
      next: (res) => this.approvalMatrix.set(res['rules'] ?? []),
    });
  }

  completeStep(stepCode: string): void {
    this.http
      .post<Record<string, any>>(this.api(API_ENDPOINTS.TENANT_ADMIN.ONBOARDING_COMPLETE_STEP), {
        step_code: stepCode,
      })
      .subscribe({
        next: () => {
          this.toast.success(`Completed step ${stepCode}`);
          this.loadAll();
        },
      });
  }

  saveProfile(): void {
    if (!this.editDisplayName.trim()) return;
    this.http
      .put<Record<string, any>>(this.api(API_ENDPOINTS.TENANT_ADMIN.PROFILE), {
        display_name: this.editDisplayName.trim(),
      })
      .subscribe({
        next: () => {
          this.toast.success('Tenant profile updated');
          this.loadAll();
        },
      });
  }

  addDirector(): void {
    if (!this.newDirectorName.trim()) return;
    this.http
      .post<Record<string, any>>(this.api(API_ENDPOINTS.TENANT_ADMIN.DIRECTORS), {
        full_name: this.newDirectorName.trim(),
        din: this.newDirectorDin.trim() || null,
        designation: this.newDirectorDesignation.trim() || 'Director',
      })
      .subscribe({
        next: () => {
          this.toast.success('Director added');
          this.newDirectorName = '';
          this.newDirectorDin = '';
          this.loadAll();
        },
      });
  }

  removeDirector(id: string): void {
    this.http.delete<Record<string, any>>(this.api(`${API_ENDPOINTS.TENANT_ADMIN.DIRECTORS}/${id}`)).subscribe({
      next: () => {
        this.toast.info('Director marked removed');
        this.loadAll();
      },
    });
  }

  addSignatory(): void {
    if (!this.newSignatoryName.trim()) return;
    this.http
      .post<Record<string, any>>(this.api(API_ENDPOINTS.TENANT_ADMIN.SIGNATORIES), {
        full_name: this.newSignatoryName.trim(),
        designation: this.newSignatoryDesignation.trim() || 'Authorized Signatory',
        email: this.newSignatoryEmail.trim() || null,
      })
      .subscribe({
        next: () => {
          this.toast.success('Authorized signatory added');
          this.newSignatoryName = '';
          this.newSignatoryEmail = '';
          this.loadAll();
        },
      });
  }

  addFeature(): void {
    const code = this.newFeatureCode.trim().toUpperCase();
    if (!code) return;
    this.http
      .put<Record<string, any>>(this.api(API_ENDPOINTS.TENANT_ADMIN.FEATURES), {
        feature_code: code,
        display_name: code.replace(/_/g, ' '),
        enabled: true,
      })
      .subscribe({
        next: () => {
          this.toast.success(`Feature ${code} enabled`);
          this.newFeatureCode = '';
          this.loadAll();
        },
      });
  }

  toggleFeature(feature: Record<string, any>): void {
    this.http
      .put<Record<string, any>>(this.api(API_ENDPOINTS.TENANT_ADMIN.FEATURES), {
        feature_code: feature['feature_code'],
        display_name: feature['display_name'],
        enabled: !feature['enabled'],
      })
      .subscribe({
        next: () => {
          this.toast.info(`Updated feature ${feature['feature_code']}`);
          this.loadAll();
        },
      });
  }

  saveLimit(): void {
    const key = this.newLimitKey.trim();
    if (!key) return;
    let parsedValue: unknown = this.newLimitValue.trim();
    const numeric = Number(parsedValue);
    if (parsedValue !== '' && !Number.isNaN(numeric)) {
      parsedValue = numeric;
    }
    this.http
      .put<Record<string, any>>(this.api(API_ENDPOINTS.TENANT_ADMIN.LIMITS), {
        limit_key: key,
        limit_value: parsedValue,
      })
      .subscribe({
        next: () => {
          this.toast.success(`Saved limit ${key}`);
          this.newLimitKey = '';
          this.newLimitValue = '';
          this.loadAll();
        },
      });
  }

  updateOwnSubscription(): void {
    this.http
      .put<Record<string, any>>(this.api(API_ENDPOINTS.TENANT_ADMIN.SUBSCRIPTION), {
        subscription_plan: this.selectedSubPlan,
      })
      .subscribe({
        next: () => {
          this.toast.success(`Subscription plan updated to ${this.selectedSubPlan}`);
          this.loadAll();
        },
      });
  }

  createZone(): void {
    if (!this.newZoneCode.trim() || !this.newZoneName.trim()) return;
    this.http
      .post<Record<string, any>>(this.api(API_ENDPOINTS.BRANCHES.ZONES), {
        zone_code: this.newZoneCode.trim().toUpperCase(),
        zone_name: this.newZoneName.trim(),
      })
      .subscribe({
        next: () => {
          this.toast.success('Zone created');
          this.newZoneCode = '';
          this.newZoneName = '';
          this.loadAll();
        },
      });
  }

  createRegion(): void {
    if (!this.newRegionCode.trim() || !this.newRegionName.trim()) return;
    this.http
      .post<Record<string, any>>(this.api(API_ENDPOINTS.BRANCHES.REGIONS), {
        region_code: this.newRegionCode.trim().toUpperCase(),
        region_name: this.newRegionName.trim(),
        zone_id: this.zones()[0]?.['id'] ?? null,
      })
      .subscribe({
        next: () => {
          this.toast.success('Region created');
          this.newRegionCode = '';
          this.newRegionName = '';
          this.loadAll();
        },
      });
  }

  createBranch(): void {
    if (!this.newBranchCode.trim() || !this.newBranchName.trim()) return;
    this.http
      .post<Record<string, any>>(this.api(API_ENDPOINTS.BRANCHES.BASE), {
        branch_code: this.newBranchCode.trim(),
        branch_name: this.newBranchName.trim(),
        city: this.newBranchCity.trim() || 'Mumbai',
        branch_type: 'BRANCH',
      })
      .subscribe({
        next: () => {
          this.toast.success(`Branch ${this.newBranchCode} created`);
          this.newBranchCode = '';
          this.newBranchName = '';
          this.newBranchCity = '';
          this.loadAll();
        },
      });
  }

  toggleBranchStatus(branch: Record<string, any>): void {
    const branchId = branch['id'] || branch['branch_id'];
    if (!branchId) return;
    const nextStatus = branch['status'] === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
    this.http
      .patch<Record<string, any>>(this.api(`${API_ENDPOINTS.BRANCHES.BASE}/${branchId}/status`), {
        status: nextStatus,
      })
      .subscribe({
        next: () => {
          this.toast.info(`Branch status set to ${nextStatus}`);
          this.loadAll();
        },
      });
  }

  provisionMember(): void {
    if (!this.newMemberSubject.trim() || !this.newMemberName.trim()) return;
    const uname = this.newMemberSubject.trim().toLowerCase();
    this.http
      .post<Record<string, any>>(this.api(API_ENDPOINTS.MEMBERS.BASE), {
        username: uname,
        keycloak_subject: uname,
        display_name: this.newMemberName.trim(),
        email: this.newMemberEmail.trim() || null,
        password: this.newMemberPassword || null,
        initial_role_code: this.newMemberRoleCode || null,
        home_branch_id: this.newMemberBranchId || null,
        member_type: 'EMPLOYEE',
        employment_type: 'FULL_TIME',
      })
      .subscribe({
        next: () => {
          this.toast.success(`User ${this.newMemberName} provisioned (TOTP MFA required on 1st login)`);
          this.newMemberSubject = '';
          this.newMemberName = '';
          this.newMemberEmail = '';
          this.newMemberPassword = '';
          this.newMemberRoleCode = '';
          this.newMemberBranchId = '';
          this.loadAll();
        },
      });
  }

  assignMemberRole(memberId: string, roleId: string): void {
    if (!roleId) return;
    this.http
      .put<Record<string, any>>(this.api(`${API_ENDPOINTS.MEMBERS.BASE}/${memberId}/roles`), {
        role_ids: [roleId],
      })
      .subscribe({
        next: () => {
          this.toast.success('Member role assigned');
          this.loadAll();
        },
      });
  }

  assignMemberBranch(memberId: string, branchId: string): void {
    if (!branchId) return;
    this.http
      .put<Record<string, any>>(this.api(`${API_ENDPOINTS.MEMBERS.BASE}/${memberId}/branches`), {
        branch_id: branchId,
        access_level: 'FULL',
        is_home_branch: true,
      })
      .subscribe({
        next: () => {
          this.toast.success('Branch access granted');
          this.loadAll();
        },
      });
  }

  saveBusinessRule(): void {
    const code = this.newRuleCode.trim().toUpperCase();
    if (!code) return;
    this.http
      .put<Record<string, any>>(this.api(API_ENDPOINTS.TENANT_ADMIN.BUSINESS_RULES), {
        rule_code: code,
        category: this.newRuleCategory.trim().toUpperCase() || 'LENDING',
        rule_payload: { configured_by: 'TENANT_SUPER_ADMIN', active: true },
        status: 'ACTIVE',
      })
      .subscribe({
        next: () => {
          this.toast.success(`Business rule ${code} saved`);
          this.newRuleCode = '';
          this.loadAll();
        },
      });
  }

  saveBranding(): void {
    this.http
      .put<Record<string, any>>(this.api(API_ENDPOINTS.TENANT_ADMIN.BRANDING), {
        portal_title: this.brandingTitle.trim() || null,
        support_email: this.brandingSupportEmail.trim() || null,
      })
      .subscribe({
        next: () => {
          this.toast.success('Tenant branding updated');
          this.loadAll();
        },
      });
  }

  createWorkflow(): void {
    if (!this.newWfCode.trim() || !this.newWfName.trim()) return;
    this.http
      .post<Record<string, any>>(this.api(API_ENDPOINTS.WORKFLOW.DEFINITIONS), {
        workflow_code: this.newWfCode.trim().toUpperCase(),
        display_name: this.newWfName.trim(),
        module: this.newWfModule.trim().toUpperCase() || 'GOLD_LOAN',
      })
      .subscribe({
        next: () => {
          this.toast.success('Workflow definition created');
          this.newWfCode = '';
          this.newWfName = '';
          this.loadAll();
        },
      });
  }

  workflowStatus(id: string, action: 'publish' | 'disable'): void {
    const url = action === 'publish' ? API_ENDPOINTS.WORKFLOW.PUBLISH(id) : API_ENDPOINTS.WORKFLOW.DISABLE(id);
    this.http.post<Record<string, any>>(this.api(url), {}).subscribe({
      next: () => {
        this.toast.info(`Workflow ${action}ed`);
        this.loadAll();
      },
    });
  }

  saveApprovalRule(): void {
    if (!this.newAmModule.trim() || !this.newAmRole.trim()) return;
    this.http
      .put<Record<string, any>>(this.api(API_ENDPOINTS.WORKFLOW.APPROVAL_MATRIX), {
        module: this.newAmModule.trim().toUpperCase(),
        min_amount: this.newAmMin,
        max_amount: this.newAmMax,
        approval_level: 1,
        required_role_code: this.newAmRole.trim().toUpperCase(),
        prohibit_self_approval: true,
        branch_restricted: true,
      })
      .subscribe({
        next: () => {
          this.toast.success('Approval matrix rule saved');
          this.loadAll();
        },
      });
  }

  createRole(): void {
    if (!this.newRoleCode.trim() || !this.newRoleName.trim()) return;
    this.http
      .post<Record<string, any>>(this.api(API_ENDPOINTS.ROLES.BASE), {
        role_code: this.newRoleCode.trim().toUpperCase(),
        display_name: this.newRoleName.trim(),
      })
      .subscribe({
        next: () => {
          this.toast.success(`Role ${this.newRoleCode.toUpperCase()} created`);
          this.newRoleCode = '';
          this.newRoleName = '';
          this.loadAll();
        },
      });
  }

  createResponsibility(): void {
    if (!this.newRespCode.trim() || !this.newRespName.trim()) return;
    this.http
      .post<Record<string, any>>(this.api(API_ENDPOINTS.TENANT_ADMIN.RESPONSIBILITIES), {
        responsibility_code: this.newRespCode.trim().toUpperCase(),
        display_name: this.newRespName.trim(),
        module: this.newRespModule.trim().toUpperCase() || 'GOLD_LOAN',
      })
      .subscribe({
        next: () => {
          this.toast.success(`Responsibility ${this.newRespCode.toUpperCase()} created`);
          this.newRespCode = '';
          this.newRespName = '';
          this.loadAll();
        },
      });
  }

  memberAction(memberId: string, action: 'lock' | 'unlock' | 'suspend' | 'reactivate'): void {
    this.http
      .post<Record<string, any>>(this.api(`${API_ENDPOINTS.MEMBERS.BASE}/${memberId}/${action}`), {})
      .subscribe({
        next: () => {
          this.toast.info(`Member ${action} applied`);
          this.loadAll();
        },
      });
  }

  createRbiFiling(): void {
    if (!this.newFilingCode.trim() || !this.newFilingTitle.trim() || !this.newFilingDueDate) return;
    const yearStart = `${new Date(this.newFilingDueDate).getFullYear()}-01-01`;
    this.http
      .post<Record<string, any>>(this.api(API_ENDPOINTS.AUDIT.RBI_FILINGS), {
        regulator_code: 'RBI',
        return_code: this.newFilingCode.trim().toUpperCase(),
        return_title: this.newFilingTitle.trim(),
        filing_frequency: 'QUARTERLY',
        period_start: yearStart,
        period_end: this.newFilingDueDate,
        due_date: this.newFilingDueDate,
        status: 'SUBMITTED',
      })
      .subscribe({
        next: () => {
          this.toast.success(`Recorded RBI return ${this.newFilingCode.toUpperCase()}`);
          this.newFilingCode = '';
          this.newFilingTitle = '';
          this.newFilingDueDate = '';
          this.loadAll();
        },
      });
  }
}
