import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { catchError, forkJoin, of } from 'rxjs';
import { API_ENDPOINTS } from '../../../core/api/api.config';
import { getAppEnv } from '../../../core/config/app-env';
import { ToastService } from '../../../shared/services/toast.service';

interface BusinessUnit {
  id: string;
  name: string;
  code: string;
  head: string;
  employees: number;
  status: 'active' | 'inactive';
}

interface OrgRegion {
  id: string;
  name: string;
  code: string;
  head: string;
  branches: number;
  states: string[];
  status: 'active' | 'inactive';
}

type OrgSetupTab =
  | 'profile'
  | 'legal'
  | 'statutory'
  | 'addresses'
  | 'contacts'
  | 'documents'
  | 'structure'
  | 'operating-hours'
  | 'approvals';

@Component({
  selector: 'app-organization-setup',
  standalone: true,
  imports: [CommonModule, FormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="p-6 space-y-6 bg-gray-50 min-h-screen font-sans">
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
          <div class="flex items-center gap-3">
            <div class="w-12 h-12 bg-emerald-100 rounded-lg flex items-center justify-center text-emerald-600">
              <svg class="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <rect x="4" y="2" width="16" height="20" rx="2" ry="2" />
                <path d="M9 22v-4h6v4" />
                <path d="M8 6h.01M16 6h.01M12 6h.01M12 10h.01M12 14h.01M16 10h.01M16 14h.01M8 10h.01M8 14h.01" />
              </svg>
            </div>
            <div>
              <h1 class="text-2xl font-bold text-gray-900">Organization Setup</h1>
              <p class="text-sm text-gray-600">
                Complete Tenant Registration profile, legal entity, statutory licences, addresses, contacts &amp; operating policies
              </p>
            </div>
          </div>
        </div>
        <div class="flex flex-wrap gap-2">
          <button
            type="button"
            (click)="saveOperatingPolicies()"
            class="px-4 py-2 rounded-lg border border-gray-300 bg-white text-sm font-semibold text-gray-700 hover:bg-gray-50 cursor-pointer"
          >
            Save Hours &amp; Cutoffs
          </button>
          <button
            type="button"
            (click)="submitForPlatformApproval()"
            class="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold cursor-pointer"
          >
            <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z" />
              <polyline points="17 21 17 13 7 13 7 21" />
              <polyline points="7 3 7 8 15 8" />
            </svg>
            Submit Update for Platform Approval
          </button>
        </div>
      </div>

      <!-- Setup Status Banner -->
      <div class="rounded-xl border p-4 bg-gradient-to-r from-emerald-50 to-green-50 border-emerald-200">
        <div class="flex items-center justify-between flex-wrap gap-3">
          <div class="flex items-center gap-3">
            <svg class="w-6 h-6 text-green-600 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
              <polyline points="22 4 12 14.01 9 11.01" />
            </svg>
            <div>
              <p class="font-bold text-green-900">
                {{ orgDetails.legalName || tenantProfile.display_name }} ({{ tenantProfile.tenant_code || 'TENANT' }})
              </p>
              <p class="text-sm text-green-700">
                {{ statutoryRegistrations().length }} statutory registration(s) •
                {{ addresses().length }} address(es) •
                {{ contacts().length }} contact(s) •
                {{ branchesCount() }} branch(es)
              </p>
            </div>
          </div>
          <span class="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold bg-green-600 text-white">
            ✓ {{ tenantProfile.status || 'ACTIVE' }}
          </span>
        </div>
      </div>

      <!-- Quick Actions -->
      <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div
          class="bg-white rounded-xl border border-gray-200 p-4 cursor-pointer hover:shadow-lg transition-shadow border-l-4 border-l-indigo-500"
          (click)="goTo('/admin-console/branches')"
        >
          <div class="flex items-center justify-between mb-2">
            <span class="font-bold text-gray-900">Branch Management</span>
            <span class="px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-700 text-xs font-semibold">Active</span>
          </div>
          <p class="text-xs text-gray-600">{{ branchesCount() }} branches configured • Manage branch network &amp; locations</p>
        </div>

        <div
          class="bg-white rounded-xl border border-gray-200 p-4 cursor-pointer hover:shadow-lg transition-shadow border-l-4 border-l-purple-500"
          (click)="goTo('/admin-console/holiday-calendar')"
        >
          <div class="flex items-center justify-between mb-2">
            <span class="font-bold text-gray-900">Holiday Calendar</span>
            <span class="px-2 py-0.5 rounded-full bg-purple-100 text-purple-700 text-xs font-semibold">Active</span>
          </div>
          <p class="text-xs text-gray-600">Define state holidays, weekend rules &amp; working days</p>
        </div>

        <div
          class="bg-white rounded-xl border border-gray-200 p-4 cursor-pointer hover:shadow-lg transition-shadow border-l-4 border-l-pink-500"
          (click)="goTo('/admin-console/employee-hierarchy')"
        >
          <div class="flex items-center justify-between mb-2">
            <span class="font-bold text-gray-900">Employee Hierarchy</span>
            <span class="px-2 py-0.5 rounded-full bg-pink-100 text-pink-700 text-xs font-semibold">Active</span>
          </div>
          <p class="text-xs text-gray-600">{{ membersCount() }} employees configured • Org chart &amp; approval limits</p>
        </div>
      </div>

      <!-- Tabs (Combined Tenant Registration + Organization Setup) -->
      <div class="border-b border-gray-200 overflow-x-auto">
        <div class="flex gap-5 min-w-max">
          @for (t of tabs; track t.key) {
            <button
              type="button"
              (click)="activeTab.set(t.key)"
              class="pb-3 px-1 border-b-2 text-sm transition-colors cursor-pointer inline-flex items-center gap-1.5"
              [ngClass]="
                activeTab() === t.key
                  ? 'border-emerald-600 text-emerald-600 font-semibold'
                  : 'border-transparent text-gray-600 hover:text-gray-900'
              "
            >
              <span>{{ t.label }}</span>
              @if (t.key === 'approvals' && pendingApprovalsCount() > 0) {
                <span class="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-xs font-bold">
                  {{ pendingApprovalsCount() }}
                </span>
              }
            </button>
          }
        </div>
      </div>

      <!-- Tab Content Grid -->
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div class="lg:col-span-2 space-y-6">
          <!-- TAB 1: Tenant Profile (Step 1 of Tenant Registration) -->
          @if (activeTab() === 'profile') {
            <div class="bg-white rounded-xl border border-gray-200 p-6 space-y-4">
              <div class="flex items-center justify-between border-b border-gray-100 pb-3">
                <div>
                  <h3 class="font-bold text-lg text-gray-900">Core Tenant Profile</h3>
                  <p class="text-xs text-gray-500">Captured during Tenant Registration Step 1 (Profile &amp; Residency)</p>
                </div>
                <span class="px-2.5 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-[11px] font-semibold">
                  Platform Approval on Edit
                </span>
              </div>
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                <div>
                  <label class="text-xs font-semibold text-gray-600 mb-1 block">Tenant Display Name *</label>
                  <input type="text" [(ngModel)]="tenantProfile.display_name" class="w-full px-3 py-2 rounded-lg border border-gray-300" />
                </div>
                <div>
                  <label class="text-xs font-semibold text-gray-600 mb-1 block">Short Name</label>
                  <input type="text" [(ngModel)]="tenantProfile.short_name" class="w-full px-3 py-2 rounded-lg border border-gray-300" />
                </div>
                <div>
                  <label class="text-xs font-semibold text-gray-600 mb-1 block">Tenant Code</label>
                  <input type="text" [value]="tenantProfile.tenant_code" disabled class="w-full px-3 py-2 rounded-lg border border-gray-200 bg-gray-100 font-mono" />
                </div>
                <div>
                  <label class="text-xs font-semibold text-gray-600 mb-1 block">Tenant Category</label>
                  <input type="text" [(ngModel)]="tenantProfile.tenant_category" class="w-full px-3 py-2 rounded-lg border border-gray-300" />
                </div>
                <div>
                  <label class="text-xs font-semibold text-gray-600 mb-1 block">Deployment Model</label>
                  <input type="text" [(ngModel)]="tenantProfile.deployment_model" class="w-full px-3 py-2 rounded-lg border border-gray-300" />
                </div>
                <div>
                  <label class="text-xs font-semibold text-gray-600 mb-1 block">Environment Class</label>
                  <input type="text" [(ngModel)]="tenantProfile.environment_class" class="w-full px-3 py-2 rounded-lg border border-gray-300" />
                </div>
                <div>
                  <label class="text-xs font-semibold text-gray-600 mb-1 block">Country / Currency</label>
                  <div class="grid grid-cols-2 gap-2">
                    <input type="text" [(ngModel)]="tenantProfile.default_country_code" class="w-full px-3 py-2 rounded-lg border border-gray-300 font-mono" />
                    <input type="text" [(ngModel)]="tenantProfile.default_currency_code" class="w-full px-3 py-2 rounded-lg border border-gray-300 font-mono" />
                  </div>
                </div>
                <div>
                  <label class="text-xs font-semibold text-gray-600 mb-1 block">Language / Timezone</label>
                  <div class="grid grid-cols-2 gap-2">
                    <input type="text" [(ngModel)]="tenantProfile.default_language_tag" class="w-full px-3 py-2 rounded-lg border border-gray-300 font-mono" />
                    <input type="text" [(ngModel)]="tenantProfile.default_timezone" class="w-full px-3 py-2 rounded-lg border border-gray-300 font-mono" />
                  </div>
                </div>
                <div>
                  <label class="text-xs font-semibold text-gray-600 mb-1 block">Data Residency Country</label>
                  <input type="text" [(ngModel)]="tenantProfile.data_residency_country_code" class="w-full px-3 py-2 rounded-lg border border-gray-300 font-mono" />
                </div>
                <div>
                  <label class="text-xs font-semibold text-gray-600 mb-1 block">Subscription Plan &amp; Risk Tier</label>
                  <div class="grid grid-cols-2 gap-2">
                    <input type="text" [value]="tenantProfile.subscription_plan" disabled class="w-full px-3 py-2 rounded-lg border border-gray-200 bg-gray-100 font-mono" />
                    <input type="text" [(ngModel)]="tenantProfile.risk_tier" class="w-full px-3 py-2 rounded-lg border border-gray-300 font-mono" />
                  </div>
                </div>
              </div>
            </div>
          }

          <!-- TAB 2: Legal Entity & Governance (Step 2 of Tenant Registration) -->
          @if (activeTab() === 'legal') {
            <div class="bg-white rounded-xl border border-gray-200 p-6 space-y-5">
              <div class="flex items-center justify-between border-b border-gray-100 pb-3">
                <div>
                  <h3 class="font-bold text-lg text-gray-900">Legal Entity &amp; Regulatory Information</h3>
                  <p class="text-xs text-gray-500">All fields from Tenant Registration Step 2 (Legal Entity, RBI Classification &amp; DPDP)</p>
                </div>
                <span class="px-2.5 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-[11px] font-semibold">
                  Platform Approval Required
                </span>
              </div>

              <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                <div>
                  <label class="text-xs font-semibold text-gray-600 mb-1 block">Legal Entity Code</label>
                  <input type="text" [(ngModel)]="orgDetails.legalEntityCode" class="w-full px-3 py-2 rounded-lg border border-gray-300 font-mono" />
                </div>
                <div>
                  <label class="text-xs font-semibold text-gray-600 mb-1 block">Legal Name *</label>
                  <input type="text" [(ngModel)]="orgDetails.legalName" class="w-full px-3 py-2 rounded-lg border border-gray-300" />
                </div>
                <div>
                  <label class="text-xs font-semibold text-gray-600 mb-1 block">Trade / Brand Name</label>
                  <input type="text" [(ngModel)]="orgDetails.tradeName" class="w-full px-3 py-2 rounded-lg border border-gray-300" />
                </div>
                <div>
                  <label class="text-xs font-semibold text-gray-600 mb-1 block">Former Legal Name</label>
                  <input type="text" [(ngModel)]="orgDetails.formerLegalName" class="w-full px-3 py-2 rounded-lg border border-gray-300" />
                </div>
                <div>
                  <label class="text-xs font-semibold text-gray-600 mb-1 block">Constitution Type</label>
                  <input type="text" [(ngModel)]="orgDetails.constitutionType" placeholder="PRIVATE_LIMITED / PUBLIC_LIMITED" class="w-full px-3 py-2 rounded-lg border border-gray-300" />
                </div>
                <div>
                  <label class="text-xs font-semibold text-gray-600 mb-1 block">Company Class &amp; Subcategory</label>
                  <div class="grid grid-cols-2 gap-2">
                    <input type="text" [(ngModel)]="orgDetails.companyClass" placeholder="Private / Public" class="w-full px-3 py-2 rounded-lg border border-gray-300" />
                    <input type="text" [(ngModel)]="orgDetails.companySubcategory" placeholder="Non-Govt" class="w-full px-3 py-2 rounded-lg border border-gray-300" />
                  </div>
                </div>
                <div>
                  <label class="text-xs font-semibold text-gray-600 mb-1 block">Incorporation Date</label>
                  <input type="date" [(ngModel)]="orgDetails.incorporationDate" class="w-full px-3 py-2 rounded-lg border border-gray-300" />
                </div>
                <div>
                  <label class="text-xs font-semibold text-gray-600 mb-1 block">Business Commencement Date</label>
                  <input type="date" [(ngModel)]="orgDetails.businessCommencementDate" class="w-full px-3 py-2 rounded-lg border border-gray-300" />
                </div>
                <div>
                  <label class="text-xs font-semibold text-gray-600 mb-1 block">Incorporation Country / State</label>
                  <div class="grid grid-cols-2 gap-2">
                    <input type="text" [(ngModel)]="orgDetails.incorporationCountryCode" class="w-full px-3 py-2 rounded-lg border border-gray-300 font-mono" />
                    <input type="text" [(ngModel)]="orgDetails.incorporationStateCode" class="w-full px-3 py-2 rounded-lg border border-gray-300 font-mono" />
                  </div>
                </div>
                <div>
                  <label class="text-xs font-semibold text-gray-600 mb-1 block">Regulated Entity Type &amp; RBI Layer</label>
                  <div class="grid grid-cols-2 gap-2">
                    <input type="text" [(ngModel)]="orgDetails.nbfcCategory" class="w-full px-3 py-2 rounded-lg border border-gray-300" />
                    <select [(ngModel)]="orgDetails.nbfcLayer" class="w-full px-3 py-2 rounded-lg border border-gray-300 bg-white">
                      <option value="BASE">BASE</option>
                      <option value="MIDDLE">MIDDLE</option>
                      <option value="UPPER">UPPER</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label class="text-xs font-semibold text-gray-600 mb-1 block">CIN *</label>
                  <input type="text" [(ngModel)]="orgDetails.cin" class="w-full px-3 py-2 rounded-lg border border-gray-300 font-mono uppercase" />
                </div>
                <div>
                  <label class="text-xs font-semibold text-gray-600 mb-1 block">RBI Certificate of Registration (CoR)</label>
                  <input type="text" [(ngModel)]="orgDetails.rbiLicense" class="w-full px-3 py-2 rounded-lg border border-gray-300 font-mono uppercase" />
                </div>
                <div>
                  <label class="text-xs font-semibold text-gray-600 mb-1 block">PAN / GSTIN / TAN</label>
                  <div class="grid grid-cols-3 gap-2">
                    <input type="text" [(ngModel)]="orgDetails.pan" placeholder="PAN" class="w-full px-2.5 py-2 rounded-lg border border-gray-300 font-mono uppercase text-xs" />
                    <input type="text" [(ngModel)]="orgDetails.gstin" placeholder="GSTIN" class="w-full px-2.5 py-2 rounded-lg border border-gray-300 font-mono uppercase text-xs" />
                    <input type="text" [(ngModel)]="orgDetails.tan" placeholder="TAN" class="w-full px-2.5 py-2 rounded-lg border border-gray-300 font-mono uppercase text-xs" />
                  </div>
                </div>
                <div>
                  <label class="text-xs font-semibold text-gray-600 mb-1 block">NIC Code &amp; Listed Status</label>
                  <div class="grid grid-cols-2 gap-2">
                    <input type="text" [(ngModel)]="orgDetails.nicCode" placeholder="64920" class="w-full px-3 py-2 rounded-lg border border-gray-300 font-mono" />
                    <input type="text" [(ngModel)]="orgDetails.listedStatus" placeholder="UNLISTED" class="w-full px-3 py-2 rounded-lg border border-gray-300" />
                  </div>
                </div>
                <div>
                  <label class="text-xs font-semibold text-gray-600 mb-1 block">Authorized Capital (INR)</label>
                  <input type="text" [(ngModel)]="orgDetails.authorizedCapital" class="w-full px-3 py-2 rounded-lg border border-gray-300 font-mono" />
                </div>
                <div>
                  <label class="text-xs font-semibold text-gray-600 mb-1 block">Paid-up Capital (INR)</label>
                  <input type="text" [(ngModel)]="orgDetails.paidUpCapital" class="w-full px-3 py-2 rounded-lg border border-gray-300 font-mono" />
                </div>
                <div>
                  <label class="text-xs font-semibold text-gray-600 mb-1 block">DPDP Role &amp; Privacy Notice URL</label>
                  <div class="grid grid-cols-2 gap-2">
                    <input type="text" [(ngModel)]="orgDetails.dpdpRole" class="w-full px-3 py-2 rounded-lg border border-gray-300" />
                    <input type="text" [(ngModel)]="orgDetails.privacyNoticeUrl" class="w-full px-3 py-2 rounded-lg border border-gray-300" />
                  </div>
                </div>
                <div>
                  <label class="text-xs font-semibold text-gray-600 mb-1 block">Website URL</label>
                  <input type="text" [(ngModel)]="orgDetails.website" class="w-full px-3 py-2 rounded-lg border border-gray-300" />
                </div>
                <div class="sm:col-span-2 flex flex-wrap gap-6 pt-1 text-xs">
                  <label class="inline-flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" [(ngModel)]="orgDetails.rbiRegulatedFlag" /> RBI Regulated NBFC
                  </label>
                  <label class="inline-flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" [(ngModel)]="orgDetails.depositTakingFlag" /> Deposit Taking
                  </label>
                  <label class="inline-flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" [(ngModel)]="orgDetails.significantDataFiduciaryFlag" /> Significant Data Fiduciary (DPDP)
                  </label>
                  <label class="inline-flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" [(ngModel)]="orgDetails.dpoRequiredFlag" /> DPO Appointed
                  </label>
                </div>
                <div class="sm:col-span-2 pt-3 border-t border-gray-200">
                  <h4 class="font-bold text-sm text-gray-900 mb-3">
                    RBI Master Direction, PMLA 2002, CERSAI, CKYC &amp; Grievance Governance
                  </h4>
                  <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label class="text-xs font-semibold text-gray-600 mb-1 block">LEI Code (20-char Legal Entity Identifier)</label>
                      <input type="text" [(ngModel)]="orgDetails.leiCode" class="w-full px-3 py-2 rounded-lg border border-gray-300 font-mono uppercase" />
                    </div>
                    <div>
                      <label class="text-xs font-semibold text-gray-600 mb-1 block">CKYC Institution Code (CKYCRR)</label>
                      <input type="text" [(ngModel)]="orgDetails.ckycInstitutionCode" class="w-full px-3 py-2 rounded-lg border border-gray-300 font-mono uppercase" />
                    </div>
                    <div>
                      <label class="text-xs font-semibold text-gray-600 mb-1 block">CERSAI Entity ID</label>
                      <input type="text" [(ngModel)]="orgDetails.cersaiEntityId" class="w-full px-3 py-2 rounded-lg border border-gray-300 font-mono uppercase" />
                    </div>
                    <div>
                      <label class="text-xs font-semibold text-gray-600 mb-1 block">FIU-IND Reporting Entity ID (PMLA)</label>
                      <input type="text" [(ngModel)]="orgDetails.fiuIndReId" class="w-full px-3 py-2 rounded-lg border border-gray-300 font-mono uppercase" />
                    </div>
                    <div>
                      <label class="text-xs font-semibold text-gray-600 mb-1 block">Udyam / MSME Reg. No. &amp; RBI Regional Office</label>
                      <div class="grid grid-cols-2 gap-2">
                        <input type="text" [(ngModel)]="orgDetails.udyamRegistrationNo" placeholder="UDYAM-..." class="w-full px-3 py-2 rounded-lg border border-gray-300 font-mono" />
                        <input type="text" [(ngModel)]="orgDetails.rbiRegionalOffice" placeholder="Mumbai RO" class="w-full px-3 py-2 rounded-lg border border-gray-300" />
                      </div>
                    </div>
                    <div>
                      <label class="text-xs font-semibold text-gray-600 mb-1 block">RBI Ombudsman Zone &amp; Max LTV Cap (%)</label>
                      <div class="grid grid-cols-2 gap-2">
                        <input type="text" [(ngModel)]="orgDetails.rbiOmbudsmanZone" placeholder="West Zone" class="w-full px-3 py-2 rounded-lg border border-gray-300" />
                        <input type="number" [(ngModel)]="orgDetails.maxLtvCapPct" class="w-full px-3 py-2 rounded-lg border border-gray-300 font-mono" />
                      </div>
                    </div>
                    <div>
                      <label class="text-xs font-semibold text-gray-600 mb-1 block">Statutory Auditor Name &amp; ICAI Firm No.</label>
                      <div class="grid grid-cols-2 gap-2">
                        <input type="text" [(ngModel)]="orgDetails.statutoryAuditorName" class="w-full px-3 py-2 rounded-lg border border-gray-300" />
                        <input type="text" [(ngModel)]="orgDetails.statutoryAuditorFirmNo" placeholder="FRN" class="w-full px-3 py-2 rounded-lg border border-gray-300 font-mono" />
                      </div>
                    </div>
                    <div>
                      <label class="text-xs font-semibold text-gray-600 mb-1 block">Grievance Redressal Officer (Name / Email / Phone)</label>
                      <div class="grid grid-cols-3 gap-1.5">
                        <input type="text" [(ngModel)]="orgDetails.grievanceOfficerName" placeholder="Name" class="w-full px-2 py-2 rounded-lg border border-gray-300 text-xs" />
                        <input type="email" [(ngModel)]="orgDetails.grievanceOfficerEmail" placeholder="Email" class="w-full px-2 py-2 rounded-lg border border-gray-300 text-xs" />
                        <input type="text" [(ngModel)]="orgDetails.grievanceOfficerPhone" placeholder="Phone" class="w-full px-2 py-2 rounded-lg border border-gray-300 text-xs" />
                      </div>
                    </div>
                    <div>
                      <label class="text-xs font-semibold text-gray-600 mb-1 block">PMLA Principal Officer (Name / Email / Phone)</label>
                      <div class="grid grid-cols-3 gap-1.5">
                        <input type="text" [(ngModel)]="orgDetails.principalOfficerPmlaName" placeholder="Name" class="w-full px-2 py-2 rounded-lg border border-gray-300 text-xs" />
                        <input type="email" [(ngModel)]="orgDetails.principalOfficerPmlaEmail" placeholder="Email" class="w-full px-2 py-2 rounded-lg border border-gray-300 text-xs" />
                        <input type="text" [(ngModel)]="orgDetails.principalOfficerPmlaPhone" placeholder="Phone" class="w-full px-2 py-2 rounded-lg border border-gray-300 text-xs" />
                      </div>
                    </div>
                    <div>
                      <label class="text-xs font-semibold text-gray-600 mb-1 block">DPDP Data Protection Officer (Name / Email)</label>
                      <div class="grid grid-cols-2 gap-2">
                        <input type="text" [(ngModel)]="orgDetails.dpoName" placeholder="DPO Name" class="w-full px-3 py-2 rounded-lg border border-gray-300 text-xs" />
                        <input type="email" [(ngModel)]="orgDetails.dpoEmail" placeholder="dpo@..." class="w-full px-3 py-2 rounded-lg border border-gray-300 text-xs" />
                      </div>
                    </div>
                  </div>
                </div>
                <div class="sm:col-span-2">
                  <label class="text-xs font-semibold text-gray-600 mb-1 block">Business Description</label>
                  <textarea rows="2" [(ngModel)]="orgDetails.businessDescription" class="w-full px-3 py-2 rounded-lg border border-gray-300 text-xs"></textarea>
                </div>
                <div class="sm:col-span-2">
                  <label class="text-xs font-semibold text-gray-600 mb-1 block">Change Summary for Platform Admin Approval</label>
                  <input
                    type="text"
                    [(ngModel)]="changeSummary"
                    placeholder="Describe what was updated for Platform Admin verification..."
                    class="w-full px-3 py-2 rounded-lg border border-gray-300"
                  />
                </div>
              </div>
            </div>
          }

          <!-- TAB 3: Statutory Registrations & Licences (Step 3 of Tenant Registration) -->
          @if (activeTab() === 'statutory') {
            <div class="bg-white rounded-xl border border-gray-200 p-6 space-y-4">
              <div>
                <h3 class="font-bold text-lg text-gray-900">Statutory Registrations &amp; Licences</h3>
                <p class="text-xs text-gray-500">All CIN, PAN, TAN, GSTIN, RBI CoR, CKYC, FIU-IND &amp; CIBIL registrations captured at onboarding</p>
              </div>
              <div class="space-y-3">
                @for (sr of statutoryRegistrations(); track $index) {
                  <div class="p-4 rounded-xl border border-gray-200 bg-gray-50/70 space-y-1.5 text-xs">
                    <div class="flex items-center justify-between">
                      <span class="font-bold text-sm text-gray-900">
                        {{ sr['registration_type'] }}
                        @if (sr['registration_label']) { — {{ sr['registration_label'] }} }
                      </span>
                      <span class="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 font-mono font-bold">
                        {{ sr['registration_number_public'] || sr['registration_number'] || '-' }}
                      </span>
                    </div>
                    <p class="text-gray-600">
                      Authority: {{ sr['issuing_authority_name'] || sr['issuing_authority_code'] || '-' }} •
                      Jurisdiction: {{ sr['jurisdiction_country_code'] || 'IN' }} {{ sr['jurisdiction_state_ut_code'] || '' }} •
                      Effective: {{ sr['effective_from'] || sr['registration_date'] || '-' }}
                    </p>
                  </div>
                } @empty {
                  <p class="text-sm text-gray-500 py-4 text-center">
                    No separate statutory rows stored; primary CIN ({{ orgDetails.cin }}), PAN ({{ orgDetails.pan }}), GSTIN ({{ orgDetails.gstin }}), and RBI CoR ({{ orgDetails.rbiLicense }}) are in Legal Entity.
                  </p>
                }
              </div>
            </div>
          }

          <!-- TAB 4: Registered & Operational Addresses (Step 4 of Tenant Registration) -->
          @if (activeTab() === 'addresses') {
            <div class="bg-white rounded-xl border border-gray-200 p-6 space-y-4">
              <div>
                <h3 class="font-bold text-lg text-gray-900">Registered &amp; Corporate Addresses</h3>
                <p class="text-xs text-gray-500">Addresses submitted in Tenant Registration Step 4</p>
              </div>
              <div class="space-y-3">
                @for (addr of addresses(); track $index) {
                  <div class="p-4 rounded-xl border border-gray-200 bg-gray-50/70 text-xs space-y-1">
                    <div class="flex items-center justify-between">
                      <span class="font-bold text-sm text-gray-900">{{ addr['address_type'] || 'REGISTERED' }} {{ addr['address_label'] ? '(' + addr['address_label'] + ')' : '' }}</span>
                      @if (addr['is_primary']) {
                        <span class="px-2 py-0.5 rounded-full bg-blue-100 text-blue-700 font-bold">Primary</span>
                      }
                    </div>
                    <p class="text-gray-700">
                      {{ addr['unit_flat_office_no'] || '' }} {{ addr['building_premise_name'] || '' }} {{ addr['street_road'] || '' }} {{ addr['locality_area'] || '' }}
                    </p>
                    <p class="text-gray-600">
                      {{ addr['village_town_city'] || '-' }}, {{ addr['district'] || '-' }}, {{ addr['state_ut_code'] || '-' }} - {{ addr['pin_code'] || '-' }} ({{ addr['country_code'] || 'IN' }})
                    </p>
                  </div>
                } @empty {
                  <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                    <div class="sm:col-span-2">
                      <label class="text-xs font-semibold text-gray-600 mb-1 block">Registered Office Address</label>
                      <input type="text" [(ngModel)]="orgDetails.registeredAddress" class="w-full px-3 py-2 rounded-lg border border-gray-300" />
                    </div>
                    <div>
                      <label class="text-xs font-semibold text-gray-600 mb-1 block">City</label>
                      <input type="text" [(ngModel)]="orgDetails.city" class="w-full px-3 py-2 rounded-lg border border-gray-300" />
                    </div>
                    <div>
                      <label class="text-xs font-semibold text-gray-600 mb-1 block">State / PIN</label>
                      <div class="grid grid-cols-2 gap-2">
                        <input type="text" [(ngModel)]="orgDetails.state" class="w-full px-3 py-2 rounded-lg border border-gray-300" />
                        <input type="text" [(ngModel)]="orgDetails.pincode" class="w-full px-3 py-2 rounded-lg border border-gray-300 font-mono" />
                      </div>
                    </div>
                  </div>
                }
              </div>
            </div>
          }

          <!-- TAB 5: Key Contacts, Nodal Officers & Directors (Step 5 of Tenant Registration + KMPs) -->
          @if (activeTab() === 'contacts') {
            <div class="bg-white rounded-xl border border-gray-200 p-6 space-y-4">
              <div>
                <h3 class="font-bold text-lg text-gray-900">Key Contacts, Nodal Officers &amp; Directors</h3>
                <p class="text-xs text-gray-500">All contacts captured in Tenant Registration Step 5 + Board Directors / KMPs</p>
              </div>
              <div class="space-y-3">
                @for (c of contacts(); track $index) {
                  <div class="p-4 rounded-xl border border-gray-200 bg-gray-50/70 text-xs space-y-1">
                    <div class="flex items-center justify-between">
                      <span class="font-bold text-sm text-gray-900">{{ c['contact_display_name'] || c['person_name_public'] }}</span>
                      <span class="px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-700 font-semibold">{{ c['contact_type'] }}</span>
                    </div>
                    <p class="text-gray-600">{{ c['designation'] || '-' }} {{ c['department'] ? '• ' + c['department'] : '' }}</p>
                    <p class="text-gray-700 font-mono">{{ c['email_public'] || '-' }} • {{ c['mobile_public_e164'] || '-' }}</p>
                  </div>
                } @empty {
                  <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                    <div>
                      <label class="text-xs font-semibold text-gray-600 mb-1 block">Official Email</label>
                      <input type="email" [(ngModel)]="orgDetails.officialEmail" class="w-full px-3 py-2 rounded-lg border border-gray-300" />
                    </div>
                    <div>
                      <label class="text-xs font-semibold text-gray-600 mb-1 block">Official Phone</label>
                      <input type="text" [(ngModel)]="orgDetails.officialPhone" class="w-full px-3 py-2 rounded-lg border border-gray-300" />
                    </div>
                  </div>
                }
              </div>

              @if (directors().length > 0) {
                <div class="pt-4 border-t border-gray-200 space-y-2">
                  <h4 class="font-bold text-sm text-gray-900">Board Directors &amp; Key Managerial Personnel ({{ directors().length }})</h4>
                  @for (d of directors(); track d['id']) {
                    <div class="p-3 rounded-lg border border-gray-200 text-xs flex justify-between">
                      <span class="font-semibold text-gray-900">{{ d['full_name'] || d['director_name'] }}</span>
                      <span class="font-mono text-gray-600">DIN: {{ d['din'] || '-' }} • {{ d['designation'] || 'Director' }}</span>
                    </div>
                  }
                </div>
              }
            </div>
          }

          <!-- TAB 6: Encrypted Statutory & Legal Documents -->
          @if (activeTab() === 'documents') {
            <div class="bg-white rounded-xl border border-gray-200 p-6 space-y-5">
              <div class="flex items-center justify-between border-b border-gray-100 pb-3">
                <div>
                  <h3 class="font-bold text-lg text-gray-900">Organization &amp; Statutory Documents</h3>
                  <p class="text-xs text-gray-500">
                    AES-256-GCM encrypted at rest &amp; SHA-256 verified. Bound to tenant, user &amp; session.
                  </p>
                </div>
                <span class="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 text-[11px] font-semibold">
                  {{ uploadedDocuments().length }} Document(s)
                </span>
              </div>

              <div class="space-y-3">
                @for (row of pendingDocRows(); track row.id) {
                  <div class="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end bg-gray-50 border border-gray-200 rounded-xl p-4 text-xs">
                    <div class="sm:col-span-4">
                      <label class="font-semibold text-gray-700 block mb-1">Document Type (One per option)</label>
                      <select
                        [ngModel]="row.documentType"
                        (ngModelChange)="updateRowDocType(row.id, $event)"
                        class="w-full px-3 py-2 rounded-lg border border-gray-300 bg-white"
                      >
                        @for (opt of documentTypeOptions; track opt.value) {
                          <option
                            [value]="opt.value"
                            [disabled]="isDocTypeTaken(opt.value, row.id)"
                          >
                            {{ opt.label }}{{ isDocTypeTaken(opt.value, row.id) ? ' (Already Added/Uploaded)' : '' }}
                          </option>
                        }
                      </select>
                    </div>
                    <div class="sm:col-span-5">
                      <label class="font-semibold text-gray-700 block mb-1">Select File (PDF / PNG / JPG, max 10MB)</label>
                      <input
                        type="file"
                        accept=".pdf,.png,.jpg,.jpeg,.webp"
                        (change)="onRowFileSelected(row.id, $event)"
                        class="w-full text-xs text-gray-700 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:bg-emerald-600 file:text-white file:font-semibold"
                      />
                      @if (row.file) {
                        <p class="text-[11px] text-emerald-700 mt-1 font-mono truncate">Selected: {{ row.file.name }} ({{ formatBytes(row.file.size) }})</p>
                      }
                    </div>
                    <div class="sm:col-span-3 flex items-center gap-2">
                      <button
                        type="button"
                        [disabled]="!row.file || row.uploading || isDocTypeUploaded(row.documentType)"
                        (click)="uploadRow(row)"
                        class="flex-1 py-2 px-3 rounded-lg bg-slate-900 hover:bg-emerald-600 disabled:opacity-50 text-white font-semibold cursor-pointer"
                      >
                        {{ row.uploading ? 'Uploading...' : 'Upload' }}
                      </button>
                      @if (pendingDocRows().length > 1) {
                        <button
                          type="button"
                          (click)="removeDocumentRow(row.id)"
                          title="Remove line"
                          class="px-2.5 py-2 rounded-lg border border-rose-200 text-rose-600 hover:bg-rose-50 font-bold cursor-pointer"
                        >
                          ✕
                        </button>
                      }
                    </div>
                  </div>
                }

                <div class="flex flex-wrap items-center justify-between gap-3 pt-1">
                  <button
                    type="button"
                    (click)="addDocumentRow()"
                    [disabled]="availableDocTypeOptions().length === 0"
                    class="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-dashed border-emerald-500 text-emerald-700 hover:bg-emerald-50 disabled:opacity-50 text-xs font-bold cursor-pointer"
                  >
                    <span class="text-base leading-none font-bold">+</span>
                    <span>Upload Another Document</span>
                  </button>

                  @if (readyToUploadCount() > 1) {
                    <button
                      type="button"
                      (click)="uploadAllPendingDocs()"
                      class="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold cursor-pointer"
                    >
                      Upload All Selected ({{ readyToUploadCount() }})
                    </button>
                  }
                </div>
              </div>

              <div class="space-y-2.5">
                @for (doc of uploadedDocuments(); track doc['id']) {
                  <div class="p-3.5 rounded-xl border border-gray-200 flex items-center justify-between gap-3 text-xs">
                    <div class="min-w-0">
                      <div class="flex items-center gap-2 flex-wrap">
                        <span class="font-bold text-gray-900">{{ doc['document_type'] }}</span>
                        <span class="font-mono text-gray-600 truncate">{{ doc['file_name'] }}</span>
                        <span class="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[10px] font-bold">
                          {{ doc['approval_status'] }}
                        </span>
                      </div>
                      <p class="text-[11px] text-gray-500 mt-0.5 font-mono">
                        {{ formatBytes(doc['file_size_bytes']) }} • SHA-256: {{ (doc['sha256_hex'] || '').slice(0, 16) }}... • {{ doc['storage_provider'] }}
                      </p>
                    </div>
                    <button
                      type="button"
                      (click)="downloadDocument(doc['id'], doc['file_name'])"
                      class="px-3 py-1.5 rounded-lg border border-gray-300 bg-white hover:bg-gray-50 text-gray-800 font-semibold shrink-0 cursor-pointer"
                    >
                      Download
                    </button>
                  </div>
                } @empty {
                  <p class="text-sm text-gray-500 py-4 text-center">No encrypted proof documents uploaded yet.</p>
                }
              </div>
            </div>
          }

          <!-- TAB 7: Business Structure -->
          @if (activeTab() === 'structure') {
            <div class="bg-white rounded-xl border border-gray-200 p-6 space-y-4">
              <div class="flex items-center justify-between">
                <h3 class="font-bold text-lg text-gray-900">Business Units ({{ businessUnits().length }})</h3>
                <button
                  type="button"
                  (click)="addBusinessUnit()"
                  class="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold cursor-pointer"
                >
                  + Add Unit
                </button>
              </div>
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                @for (unit of businessUnits(); track unit.id) {
                  <div class="p-4 rounded-lg border border-gray-200 bg-gray-50/70 space-y-1">
                    <div class="flex items-center justify-between">
                      <span class="font-bold text-sm text-gray-900">{{ unit.name }}</span>
                      <span class="px-2 py-0.5 rounded bg-emerald-100 text-emerald-700 text-xs font-mono">{{ unit.code }}</span>
                    </div>
                    <p class="text-xs text-gray-600">Head: {{ unit.head }} • {{ unit.employees }} Staff</p>
                  </div>
                }
              </div>
            </div>

            <div class="bg-white rounded-xl border border-gray-200 p-6 space-y-4">
              <h3 class="font-bold text-lg text-gray-900">Operating Zones &amp; Regions ({{ regions().length }})</h3>
              <div class="space-y-3">
                @for (reg of regions(); track reg.id) {
                  <div class="p-4 rounded-lg border border-gray-200 flex items-center justify-between">
                    <div>
                      <p class="font-bold text-sm text-gray-900">{{ reg.name }} ({{ reg.code }})</p>
                      <p class="text-xs text-gray-500">Head: {{ reg.head }} • States: {{ reg.states.join(', ') }}</p>
                    </div>
                    <span class="px-2.5 py-1 rounded-full bg-indigo-100 text-indigo-700 text-xs font-semibold">
                      {{ reg.branches }} Branches
                    </span>
                  </div>
                }
              </div>
            </div>
          }

          <!-- TAB 7: Operating Hours & Cutoffs -->
          @if (activeTab() === 'operating-hours') {
            <div class="bg-white rounded-xl border border-gray-200 p-6 space-y-5">
              <h3 class="font-bold text-lg text-gray-900">Branch Working Hours &amp; Daily Cutoff Times</h3>
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                <div>
                  <label class="text-xs font-semibold text-gray-600 mb-1 block">Weekday Opening</label>
                  <input type="time" [(ngModel)]="operatingHours.weekdayStart" class="w-full px-3 py-2 rounded-lg border border-gray-300" />
                </div>
                <div>
                  <label class="text-xs font-semibold text-gray-600 mb-1 block">Weekday Closing</label>
                  <input type="time" [(ngModel)]="operatingHours.weekdayEnd" class="w-full px-3 py-2 rounded-lg border border-gray-300" />
                </div>
                <div>
                  <label class="text-xs font-semibold text-gray-600 mb-1 block">Saturday Opening</label>
                  <input type="time" [(ngModel)]="operatingHours.saturdayStart" class="w-full px-3 py-2 rounded-lg border border-gray-300" />
                </div>
                <div>
                  <label class="text-xs font-semibold text-gray-600 mb-1 block">Saturday Closing</label>
                  <input type="time" [(ngModel)]="operatingHours.saturdayEnd" class="w-full px-3 py-2 rounded-lg border border-gray-300" />
                </div>
                <div>
                  <label class="text-xs font-semibold text-gray-600 mb-1 block">NEFT / RTGS Disbursement Cutoff</label>
                  <input type="time" [(ngModel)]="cutoffs.disbursementCutoff" class="w-full px-3 py-2 rounded-lg border border-gray-300" />
                </div>
                <div>
                  <label class="text-xs font-semibold text-gray-600 mb-1 block">Vault End-of-Day Reconciliation</label>
                  <input type="time" [(ngModel)]="cutoffs.vaultEodCutoff" class="w-full px-3 py-2 rounded-lg border border-gray-300" />
                </div>
              </div>
            </div>
          }

          <!-- TAB 8: Pending Platform Approvals -->
          @if (activeTab() === 'approvals') {
            <div class="bg-white rounded-xl border border-gray-200 p-6 space-y-4">
              <div class="flex items-center justify-between">
                <div>
                  <h3 class="font-bold text-lg text-gray-900">Organization Change Requests</h3>
                  <p class="text-xs text-gray-500">Tracked audit history of legal &amp; profile updates sent to Platform Admin</p>
                </div>
                <span class="text-xs text-gray-500">{{ changeRequests().length }} request(s)</span>
              </div>
              <div class="space-y-3">
                @for (cr of changeRequests(); track cr['id']) {
                  <div class="p-4 rounded-xl border border-gray-200 bg-gray-50/70 space-y-2">
                    <div class="flex items-center justify-between gap-2 flex-wrap">
                      <span class="font-bold text-sm text-gray-900">{{ cr['change_summary'] }}</span>
                      <span
                        class="px-2.5 py-0.5 rounded-full text-[11px] font-bold"
                        [ngClass]="{
                          'bg-amber-100 text-amber-800': cr['status'] === 'PENDING_PLATFORM_APPROVAL',
                          'bg-emerald-100 text-emerald-800': cr['status'] === 'APPROVED',
                          'bg-rose-100 text-rose-800': cr['status'] === 'REJECTED'
                        }"
                      >
                        {{ cr['status'] }}
                      </span>
                    </div>
                    <p class="text-xs text-gray-600">
                      Proposed Legal Name: <span class="font-semibold">{{ cr['proposed_payload']?.['legalName'] || '-' }}</span> •
                      CIN: <span class="font-mono">{{ cr['proposed_payload']?.['cin'] || '-' }}</span> •
                      Submitted: {{ cr['created_at'] | date:'medium' }}
                    </p>
                    @if (cr['review_notes']) {
                      <p class="text-xs text-indigo-700 bg-indigo-50 px-3 py-1.5 rounded-lg">
                        Platform Reviewer Note: {{ cr['review_notes'] }}
                      </p>
                    }
                  </div>
                } @empty {
                  <p class="text-sm text-gray-500 py-6 text-center">No organization change requests submitted yet.</p>
                }
              </div>
            </div>
          }
        </div>

        <!-- Right Summary Card -->
        <div class="space-y-4">
          <div class="bg-white rounded-xl border border-gray-200 p-5 space-y-3">
            <h3 class="font-bold text-gray-900">Compliance &amp; Tenant Summary</h3>
            <div class="text-xs space-y-2 text-gray-600">
              <div class="flex justify-between"><span>Tenant Code</span><span class="font-mono font-bold text-gray-900">{{ tenantProfile.tenant_code || '-' }}</span></div>
              <div class="flex justify-between"><span>Status</span><span class="font-bold text-emerald-700">{{ tenantProfile.status || 'ACTIVE' }}</span></div>
              <div class="flex justify-between"><span>Legal Name</span><span class="font-semibold text-gray-900 truncate max-w-[160px]">{{ orgDetails.legalName }}</span></div>
              <div class="flex justify-between"><span>RBI Layer</span><span class="font-mono font-bold text-gray-900">{{ orgDetails.nbfcLayer }}</span></div>
              <div class="flex justify-between"><span>Branches</span><span class="font-bold text-gray-900">{{ branchesCount() }}</span></div>
              <div class="flex justify-between"><span>Staff Members</span><span class="font-bold text-gray-900">{{ membersCount() }}</span></div>
            </div>
            <button
              type="button"
              (click)="goTo('/tenant', { tab: 'profile' })"
              class="w-full py-2 px-3 rounded-lg bg-slate-900 hover:bg-emerald-600 text-white text-xs font-semibold cursor-pointer"
            >
              Manage Directors &amp; Signatories →
            </button>
          </div>
        </div>
      </div>
    </div>
  `,
})
export class OrganizationSetupComponent implements OnInit {
  private http = inject(HttpClient);
  private router = inject(Router);
  private toast = inject(ToastService);

  readonly tabs: { key: OrgSetupTab; label: string }[] = [
    { key: 'profile', label: 'Tenant Profile' },
    { key: 'legal', label: 'Legal Entity & RBI' },
    { key: 'statutory', label: 'Statutory Registrations' },
    { key: 'addresses', label: 'Addresses' },
    { key: 'contacts', label: 'Contacts & Directors' },
    { key: 'documents', label: 'Documents & Proofs' },
    { key: 'structure', label: 'Business Structure' },
    { key: 'operating-hours', label: 'Operating Hours & Cutoffs' },
    { key: 'approvals', label: 'Pending Platform Approvals' },
  ];

  readonly activeTab = signal<OrgSetupTab>('profile');
  readonly branchesCount = signal(0);
  readonly membersCount = signal(0);
  readonly statutoryRegistrations = signal<Record<string, any>[]>([]);
  readonly addresses = signal<Record<string, any>[]>([]);
  readonly contacts = signal<Record<string, any>[]>([]);
  readonly directors = signal<Record<string, any>[]>([]);
  readonly uploadedDocuments = signal<Record<string, any>[]>([]);
  readonly documentTypeOptions: { value: string; label: string }[] = [
    { value: 'CIN_CERTIFICATE', label: 'Certificate of Incorporation (CIN)' },
    { value: 'RBI_COR', label: 'RBI Certificate of Registration (CoR)' },
    { value: 'PAN_CARD', label: 'Corporate PAN Card' },
    { value: 'GST_CERTIFICATE', label: 'GST Registration Certificate' },
    { value: 'BOARD_RESOLUTION', label: 'Board Resolution' },
    { value: 'MOA_AOA', label: 'MOA & AOA' },
    { value: 'ADDRESS_PROOF', label: 'Registered Office Address Proof' },
  ];
  readonly pendingDocRows = signal<{ id: string; documentType: string; file: File | null; uploading: boolean }[]>([
    { id: 'row-1', documentType: 'CIN_CERTIFICATE', file: null, uploading: false },
  ]);
  readonly availableDocTypeOptions = computed(() => {
    const used = new Set<string>([
      ...this.uploadedDocuments().map((d) => String(d['document_type'] || '')),
      ...this.pendingDocRows().map((r) => r.documentType),
    ]);
    return this.documentTypeOptions.filter((o) => !used.has(o.value));
  });
  readonly readyToUploadCount = computed(
    () => this.pendingDocRows().filter((r) => !!r.file && !r.uploading && !this.isDocTypeUploaded(r.documentType)).length,
  );
  readonly changeRequests = signal<Record<string, any>[]>([]);
  readonly pendingApprovalsCount = computed(
    () => this.changeRequests().filter((r) => r['status'] === 'PENDING_PLATFORM_APPROVAL').length,
  );
  changeSummary = '';

  tenantProfile = {
    tenant_code: '',
    display_name: '',
    short_name: '',
    tenant_category: '',
    deployment_model: '',
    environment_class: '',
    default_country_code: '',
    default_currency_code: '',
    default_language_tag: '',
    default_timezone: '',
    data_residency_country_code: '',
    subscription_plan: '',
    risk_tier: '',
    status: '',
  };

  orgDetails = {
    legalEntityCode: '',
    legalName: '',
    tradeName: '',
    formerLegalName: '',
    constitutionType: '',
    companyClass: '',
    companySubcategory: '',
    incorporationDate: '',
    businessCommencementDate: '',
    incorporationCountryCode: '',
    incorporationStateCode: '',
    cin: '',
    pan: '',
    tan: '',
    gstin: '',
    rbiLicense: '',
    nbfcCategory: '',
    nbfcLayer: '',
    nicCode: '',
    listedStatus: '',
    rbiRegulatedFlag: false,
    depositTakingFlag: false,
    significantDataFiduciaryFlag: false,
    dpoRequiredFlag: false,
    dpdpRole: '',
    privacyNoticeUrl: '',
    businessDescription: '',
    authorizedCapital: '',
    paidUpCapital: '',
    registeredAddress: '',
    city: '',
    state: '',
    pincode: '',
    officialEmail: '',
    officialPhone: '',
    website: '',
    leiCode: '',
    ckycInstitutionCode: '',
    cersaiEntityId: '',
    fiuIndReId: '',
    udyamRegistrationNo: '',
    rbiRegionalOffice: '',
    rbiOmbudsmanZone: '',
    maxLtvCapPct: 75,
    statutoryAuditorName: '',
    statutoryAuditorFirmNo: '',
    grievanceOfficerName: '',
    grievanceOfficerEmail: '',
    grievanceOfficerPhone: '',
    principalOfficerPmlaName: '',
    principalOfficerPmlaEmail: '',
    principalOfficerPmlaPhone: '',
    dpoName: '',
    dpoEmail: '',
  };

  operatingHours = {
    weekdayStart: '',
    weekdayEnd: '',
    saturdayStart: '',
    saturdayEnd: '',
  };

  cutoffs = {
    disbursementCutoff: '',
    vaultEodCutoff: '',
  };

  readonly businessUnits = signal<BusinessUnit[]>([]);

  readonly regions = signal<OrgRegion[]>([]);

  private api(path: string): string {
    return `${getAppEnv().apiBaseUrl}${path}`;
  }

  ngOnInit(): void {
    forkJoin({
      profile: this.http.get<any>(this.api(API_ENDPOINTS.TENANT_ADMIN.PROFILE)).pipe(catchError(() => of(null))),
      legal: this.http.get<any>(this.api(API_ENDPOINTS.TENANT_ADMIN.LEGAL_INFO)).pipe(catchError(() => of(null))),
      directors: this.http.get<any>(this.api(API_ENDPOINTS.TENANT_ADMIN.DIRECTORS)).pipe(catchError(() => of(null))),
      configs: this.http.get<any>(this.api(API_ENDPOINTS.TENANT_ADMIN.CONFIGURATIONS)).pipe(catchError(() => of(null))),
      branches: this.http.get<any>(this.api(API_ENDPOINTS.BRANCHES.BASE)).pipe(catchError(() => of(null))),
      members: this.http.get<any>(this.api(API_ENDPOINTS.MEMBERS.BASE)).pipe(catchError(() => of(null))),
      regions: this.http.get<any>(this.api(API_ENDPOINTS.BRANCHES.REGIONS)).pipe(catchError(() => of(null))),
      documents: this.http.get<any>(this.api(`${API_ENDPOINTS.MEDIA.DOCUMENTS}?entityType=ORGANIZATION_SETUP`)).pipe(catchError(() => of(null))),
      changeReqs: this.http.get<any>(this.api(API_ENDPOINTS.ADMIN_SETUP.ORG_CHANGE_REQUESTS)).pipe(catchError(() => of(null))),
    }).subscribe(({ profile, legal, directors, configs, branches, members, regions, documents, changeReqs }) => {
      const t = profile?.tenant;
      if (t) {
        this.tenantProfile = {
          tenant_code: t.tenant_code || '',
          display_name: t.display_name || this.tenantProfile.display_name,
          short_name: t.short_name || '',
          tenant_category: t.tenant_category || 'NBFC',
          deployment_model: t.deployment_model || 'SHARED_SAAS',
          environment_class: t.environment_class || 'PRODUCTION',
          default_country_code: t.default_country_code || 'IN',
          default_currency_code: t.default_currency_code || 'INR',
          default_language_tag: t.default_language_tag || 'en-IN',
          default_timezone: t.default_timezone || 'Asia/Kolkata',
          data_residency_country_code: t.data_residency_country_code || 'IN',
          subscription_plan: t.subscription_plan || 'STANDARD',
          risk_tier: t.risk_tier || 'STANDARD',
          status: t.status || 'ACTIVE',
        };
        this.orgDetails.legalName = t.display_name || this.orgDetails.legalName;
        this.orgDetails.tradeName = t.short_name || t.display_name || this.orgDetails.tradeName;
        this.orgDetails.leiCode = t.lei_code || this.orgDetails.leiCode;
        this.orgDetails.ckycInstitutionCode = t.ckyc_institution_code || this.orgDetails.ckycInstitutionCode;
        this.orgDetails.cersaiEntityId = t.cersai_entity_id || this.orgDetails.cersaiEntityId;
        this.orgDetails.fiuIndReId = t.fiu_ind_re_id || this.orgDetails.fiuIndReId;
        this.orgDetails.grievanceOfficerName = t.grievance_officer_name || '';
        this.orgDetails.grievanceOfficerEmail = t.grievance_officer_email || '';
        this.orgDetails.grievanceOfficerPhone = t.grievance_officer_phone || '';
        this.orgDetails.principalOfficerPmlaName = t.principal_officer_pmla_name || '';
        this.orgDetails.principalOfficerPmlaEmail = t.principal_officer_pmla_email || '';
        this.orgDetails.principalOfficerPmlaPhone = t.principal_officer_pmla_phone || '';
        this.orgDetails.dpoName = t.dpo_name || '';
        this.orgDetails.dpoEmail = t.dpo_email || '';
        this.orgDetails.rbiRegionalOffice = t.rbi_regional_office || '';
      }

      const le = legal?.legal_entities?.[0];
      if (le) {
        const reg = le.regulatory_info || {};
        this.orgDetails.legalEntityCode = le.legal_entity_code || this.orgDetails.legalEntityCode;
        this.orgDetails.legalName = le.legal_name || le.entity_name || this.orgDetails.legalName;
        this.orgDetails.tradeName = le.trade_name || this.orgDetails.tradeName;
        this.orgDetails.formerLegalName = le.former_legal_name || '';
        this.orgDetails.constitutionType = le.constitution_type || this.orgDetails.constitutionType;
        this.orgDetails.companyClass = le.company_class || this.orgDetails.companyClass;
        this.orgDetails.companySubcategory = le.company_subcategory || this.orgDetails.companySubcategory;
        this.orgDetails.incorporationDate = le.incorporation_date || '';
        this.orgDetails.businessCommencementDate = le.business_commencement_date || '';
        this.orgDetails.incorporationCountryCode = le.incorporation_country_code || 'IN';
        this.orgDetails.incorporationStateCode = le.incorporation_state_ut_code || 'MH';
        this.orgDetails.rbiLicense = le.rbi_registration_no || reg.rbi_cor || le.registration_number || this.orgDetails.rbiLicense;
        this.orgDetails.cin = reg.cin || this.orgDetails.cin;
        this.orgDetails.pan = reg.pan || this.orgDetails.pan;
        this.orgDetails.tan = reg.tan || this.orgDetails.tan;
        this.orgDetails.gstin = reg.gstin || this.orgDetails.gstin;
        this.orgDetails.nbfcCategory = le.regulated_entity_type || reg.nbfc_category || this.orgDetails.nbfcCategory;
        this.orgDetails.nbfcLayer = le.nbfc_layer || reg.nbfc_layer || this.orgDetails.nbfcLayer;
        this.orgDetails.nicCode = le.nic_code || this.orgDetails.nicCode;
        this.orgDetails.listedStatus = le.listed_status || this.orgDetails.listedStatus;
        this.orgDetails.rbiRegulatedFlag = le.rbi_regulated_flag ?? true;
        this.orgDetails.depositTakingFlag = le.deposit_taking_flag ?? false;
        this.orgDetails.significantDataFiduciaryFlag = le.significant_data_fiduciary_flag ?? false;
        this.orgDetails.dpoRequiredFlag = le.dpo_required_flag ?? false;
        this.orgDetails.dpdpRole = le.dpdp_role || this.orgDetails.dpdpRole;
        this.orgDetails.privacyNoticeUrl = le.privacy_notice_url || '';
        this.orgDetails.businessDescription = le.business_description || '';
        this.orgDetails.authorizedCapital = reg.authorized_capital || this.orgDetails.authorizedCapital;
        this.orgDetails.paidUpCapital = reg.paid_up_capital || this.orgDetails.paidUpCapital;
        this.orgDetails.registeredAddress = le.address?.registered_address || le.address?.line1 || this.orgDetails.registeredAddress;
        this.orgDetails.city = le.address?.city || this.orgDetails.city;
        this.orgDetails.state = le.address?.state || this.orgDetails.state;
        this.orgDetails.pincode = le.address?.pincode || this.orgDetails.pincode;
        this.orgDetails.officialEmail = le.contact?.email || this.orgDetails.officialEmail;
        this.orgDetails.officialPhone = le.contact?.phone || this.orgDetails.officialPhone;
        this.orgDetails.website = le.website_url || le.contact?.website || this.orgDetails.website;
        this.orgDetails.udyamRegistrationNo = le.udyam_registration_no || '';
        this.orgDetails.rbiOmbudsmanZone = le.rbi_ombudsman_zone || '';
        this.orgDetails.statutoryAuditorName = le.statutory_auditor_name || '';
        this.orgDetails.statutoryAuditorFirmNo = le.statutory_auditor_firm_no || '';
        if (le.max_ltv_cap_pct != null) {
          this.orgDetails.maxLtvCapPct = Number(le.max_ltv_cap_pct);
        }
      }

      if (Array.isArray(legal?.statutory_registrations)) {
        this.statutoryRegistrations.set(legal.statutory_registrations);
      }
      if (Array.isArray(legal?.addresses)) {
        this.addresses.set(legal.addresses);
      }
      if (Array.isArray(legal?.contacts)) {
        this.contacts.set(legal.contacts);
      }
      if (Array.isArray(directors?.directors)) {
        this.directors.set(directors.directors);
      }
      if (Array.isArray(documents?.documents)) {
        this.uploadedDocuments.set(documents.documents);
      }
      const policyCfg = (configs?.configurations ?? []).find((c: any) => c.config_key === 'ORG_OPERATING_POLICIES')?.config_value;
      if (policyCfg?.operatingHours) {
        this.operatingHours = { ...this.operatingHours, ...policyCfg.operatingHours };
      }
      if (policyCfg?.cutoffs) {
        this.cutoffs = { ...this.cutoffs, ...policyCfg.cutoffs };
      }
      const buCfg = (configs?.configurations ?? []).find((c: any) => c.config_key === 'ORG_BUSINESS_UNITS')?.config_value;
      if (Array.isArray(buCfg?.units)) {
        this.businessUnits.set(buCfg.units);
      }
      if (changeReqs?.requests) {
        this.changeRequests.set(changeReqs.requests);
      }
      const branchList = branches?.branches ?? branches?.items ?? [];
      this.branchesCount.set(branchList.length);
      const memberList = members?.members ?? members?.items ?? [];
      this.membersCount.set(memberList.length);
      const regionList = regions?.regions ?? [];
      if (regionList.length > 0) {
        this.regions.set(
          regionList.map((r: any, idx: number) => ({
            id: String(r.id || idx + 1),
            name: r.region_name || r.name || 'Region',
            code: r.region_code || r.code || 'REG',
            head: 'Regional Manager',
            branches: branchList.length,
            states: ['Active Zone'],
            status: 'active',
          })),
        );
      }
    });
  }

  addBusinessUnit(): void {
    const next = this.businessUnits().length + 1;
    const updated: BusinessUnit[] = [
      ...this.businessUnits(),
      { id: String(next), name: `Unit ${next}`, code: `BU${next}`, head: 'Assigned Head', employees: 0, status: 'active' },
    ];
    this.businessUnits.set(updated);
    this.http
      .put<any>(this.api(`${API_ENDPOINTS.TENANT_ADMIN.CONFIGURATIONS}/ORG_BUSINESS_UNITS`), {
        category: 'OPERATIONS',
        description: 'Organization business units',
        config_value: { units: updated },
      })
      .subscribe({
        next: () => this.toast.success('Business unit saved'),
        error: () => this.toast.error('Failed to persist business unit'),
      });
  }

  saveOperatingPolicies(): void {
    this.http
      .put<any>(this.api(`${API_ENDPOINTS.TENANT_ADMIN.CONFIGURATIONS}/ORG_OPERATING_POLICIES`), {
        category: 'OPERATIONS',
        description: 'Branch operating hours & daily cutoff times',
        config_value: {
          operatingHours: this.operatingHours,
          cutoffs: this.cutoffs,
        },
      })
      .pipe(catchError(() => of(null)))
      .subscribe((res) => {
        if (res?.ok !== false) {
          this.toast.success('Operating hours & cutoff times saved');
        } else {
          this.toast.error('Failed to save operating policies');
        }
      });
  }

  isDocTypeUploaded(docType: string): boolean {
    return this.uploadedDocuments().some((d) => String(d['document_type'] || '') === docType);
  }

  isDocTypeTaken(docType: string, excludeRowId: string): boolean {
    if (this.isDocTypeUploaded(docType)) return true;
    return this.pendingDocRows().some((r) => r.id !== excludeRowId && r.documentType === docType);
  }

  updateRowDocType(rowId: string, docType: string): void {
    this.pendingDocRows.update((rows) =>
      rows.map((r) => (r.id === rowId ? { ...r, documentType: docType } : r)),
    );
  }

  onRowFileSelected(rowId: string, event: Event): void {
    const input = event.target as HTMLInputElement | null;
    const file = input?.files?.[0] ?? null;
    this.pendingDocRows.update((rows) =>
      rows.map((r) => (r.id === rowId ? { ...r, file } : r)),
    );
  }

  addDocumentRow(): void {
    const avail = this.availableDocTypeOptions();
    if (avail.length === 0) {
      this.toast.info('All statutory document types are already added or uploaded.');
      return;
    }
    const id = `row-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    this.pendingDocRows.update((rows) => [
      ...rows,
      { id, documentType: avail[0].value, file: null, uploading: false },
    ]);
  }

  removeDocumentRow(rowId: string): void {
    this.pendingDocRows.update((rows) => {
      if (rows.length <= 1) return rows;
      return rows.filter((r) => r.id !== rowId);
    });
  }

  uploadRow(row: { id: string; documentType: string; file: File | null; uploading: boolean }): void {
    if (!row.file) return;
    if (this.isDocTypeUploaded(row.documentType)) {
      this.toast.error('Only one document per document type option is allowed.');
      return;
    }
    this.pendingDocRows.update((rows) =>
      rows.map((r) => (r.id === row.id ? { ...r, uploading: true } : r)),
    );
    const formData = new FormData();
    formData.append('file', row.file);
    formData.append('documentType', row.documentType);
    formData.append('entityType', 'ORGANIZATION_SETUP');

    const fileName = row.file.name;
    this.http.post<any>(this.api(API_ENDPOINTS.MEDIA.DOCUMENTS), formData).subscribe({
      next: (res) => {
        if (res?.ok) {
          this.toast.success('Document encrypted & uploaded', { description: fileName });
          this.http
            .get<any>(this.api(`${API_ENDPOINTS.MEDIA.DOCUMENTS}?entityType=ORGANIZATION_SETUP`))
            .subscribe((d) => {
              if (Array.isArray(d?.documents)) {
                this.uploadedDocuments.set(d.documents);
              }
              this.pendingDocRows.update((rows) => {
                const remaining = rows.filter((r) => r.id !== row.id);
                if (remaining.length > 0) return remaining;
                const nextAvail = this.documentTypeOptions.find(
                  (o) => !this.uploadedDocuments().some((doc) => doc['document_type'] === o.value),
                );
                return [
                  {
                    id: `row-${Date.now()}`,
                    documentType: nextAvail?.value || 'CIN_CERTIFICATE',
                    file: null,
                    uploading: false,
                  },
                ];
              });
            });
        } else {
          this.pendingDocRows.update((rows) =>
            rows.map((r) => (r.id === row.id ? { ...r, uploading: false } : r)),
          );
          this.toast.error(res?.message || 'Document upload failed');
        }
      },
      error: (err) => {
        this.pendingDocRows.update((rows) =>
          rows.map((r) => (r.id === row.id ? { ...r, uploading: false } : r)),
        );
        const msg = err?.error?.message || err?.error?.detail || err?.message || 'Document upload failed';
        this.toast.error('Document upload failed', { description: msg });
      },
    });
  }

  uploadAllPendingDocs(): void {
    const rows = this.pendingDocRows().filter(
      (r) => !!r.file && !r.uploading && !this.isDocTypeUploaded(r.documentType),
    );
    for (const r of rows) {
      this.uploadRow(r);
    }
  }

  downloadDocument(docId: string, fileName: string): void {
    this.http
      .get(this.api(API_ENDPOINTS.MEDIA.DOCUMENT_DOWNLOAD(docId)), { responseType: 'blob' })
      .subscribe({
        next: (blob) => {
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = fileName || 'document.pdf';
          a.click();
          URL.revokeObjectURL(url);
        },
        error: () => this.toast.error('Failed to download document'),
      });
  }

  formatBytes(bytes?: number): string {
    const b = Number(bytes || 0);
    if (b < 1024) return `${b} B`;
    if (b < 1024 * 1024) return `${(b / 1024).toFixed(1)} KB`;
    return `${(b / (1024 * 1024)).toFixed(2)} MB`;
  }

  submitForPlatformApproval(): void {
    const payload = {
      tenantProfile: this.tenantProfile,
      ...this.orgDetails,
      operatingHours: this.operatingHours,
      cutoffs: this.cutoffs,
      documentIds: this.uploadedDocuments().map((d) => ({
        id: d['id'],
        document_type: d['document_type'],
        file_name: d['file_name'],
      })),
      changeSummary:
        this.changeSummary.trim() || `Organization & Legal Entity Update (${this.orgDetails.legalName})`,
    };
    this.http
      .post<any>(this.api(API_ENDPOINTS.ADMIN_SETUP.ORG_CHANGE_REQUESTS), payload)
      .subscribe({
        next: (res) => {
          if (res?.ok) {
            this.changeSummary = '';
            this.toast.success('Submitted for Platform Admin approval', {
              description: 'Changes will apply once verified by Platform Admin.',
            });
            this.http.get<any>(this.api(API_ENDPOINTS.ADMIN_SETUP.ORG_CHANGE_REQUESTS)).subscribe((r) => {
              if (r?.requests) this.changeRequests.set(r.requests);
            });
            this.activeTab.set('approvals');
          } else {
            this.toast.error(res?.message || res?.error || 'Failed to submit organization update');
          }
        },
        error: (err) => {
          const msg = err?.error?.message || err?.error?.detail || err?.message || `HTTP ${err?.status || 500}`;
          this.toast.error('Failed to submit organization update', { description: msg });
        },
      });
  }

  goTo(route: string, queryParams?: Record<string, string>): void {
    this.router.navigate([route], queryParams ? { queryParams } : undefined);
  }

  goBack(): void {
    this.router.navigate(['/admin-console']);
  }
}
