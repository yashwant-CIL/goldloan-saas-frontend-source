import { CommonModule } from '@angular/common';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/auth/auth.service';
import { ReferenceDataService } from '../../../core/services/reference-data.service';
import { ToastService } from '../../../shared/services/toast.service';
import { TenantRegistrationApiService } from '../tenant_registration/services/tenant-registration-api.service';

@Component({
  selector: 'app-registration-status',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="min-h-screen bg-slate-50 text-slate-800">
      <header class="bg-white border-b border-slate-200 sticky top-0 z-20">
        <div class="max-w-6xl mx-auto px-4 sm:px-6 py-3.5 flex items-center justify-between gap-4">
          <div class="flex items-center gap-3">
            <a
              routerLink="/register"
              class="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50"
            >
              ← New Registration
            </a>
            <div>
              <h1 class="text-base sm:text-lg font-black text-slate-900">
                NBFC Onboarding Verification & Submission Tracker
              </h1>
              <p class="text-xs text-slate-500">
                Upload statutory documents, verify official contacts, and submit for Platform Super Admin approval
              </p>
            </div>
          </div>
          <div class="flex items-center gap-2">
            <a
              routerLink="/login"
              class="px-3.5 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold hover:bg-slate-800"
            >
              Admin Sign In →
            </a>
          </div>
        </div>
      </header>

      <main class="max-w-6xl mx-auto px-4 sm:px-6 py-6 space-y-6">
        <!-- Registration Lookup -->
        <div class="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 shadow-2xs flex flex-col sm:flex-row gap-3 items-end">
          <div class="flex-1 w-full">
            <label class="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1">
              Registration ID (UUID)
            </label>
            <input
              type="text"
              [(ngModel)]="lookupId"
              placeholder="Paste registration UUID from initiation step"
              class="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm font-mono focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none"
            />
          </div>
          <button
            type="button"
            (click)="loadRegistration()"
            [disabled]="loading()"
            class="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold cursor-pointer disabled:opacity-50"
          >
            {{ loading() ? 'Loading...' : 'Load Status' }}
          </button>
        </div>

        @if (registration()) {
          <!-- Summary Banner -->
          <div class="bg-white border border-slate-200 rounded-2xl p-5 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div class="space-y-1">
              <div class="flex items-center gap-2.5 flex-wrap">
                <span class="px-2.5 py-1 rounded-full text-xs font-bold bg-blue-50 text-blue-800 border border-blue-200 font-mono">
                  {{ registration()!['tenant_code'] }}
                </span>
                <span
                  class="px-2.5 py-1 rounded-full text-xs font-bold uppercase tracking-wider"
                  [ngClass]="statusBadgeClass(registration()!['status'])"
                >
                  {{ registration()!['status'] }}
                </span>
                @if (registration()!['rbi_layer']) {
                  <span class="px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-50 text-amber-800 border border-amber-200">
                    RBI: {{ registration()!['rbi_layer'] }}
                  </span>
                }
              </div>
              <h2 class="text-xl font-black text-slate-900">
                {{ registration()!['legal_name'] }}
              </h2>
              <p class="text-xs text-slate-500 font-mono">
                ID: {{ registration()!['id'] }} • Key: {{ registration()!['tenant_key'] }}
                @if (registration()!['tenant_id']) {
                  • Provisioned Tenant ID: <span class="text-emerald-700 font-bold">{{ registration()!['tenant_id'] }}</span>
                }
              </p>
              @if (registration()!['initial_admin_username'] || registration()!['initial_admin_email']) {
                <p class="text-xs text-slate-600 mt-1">
                  <strong>Root Tenant Superuser:</strong>
                  <span class="font-mono font-bold text-blue-700">{{ registration()!['initial_admin_username'] || registration()!['initial_admin_email'] }}</span>
                  @if (registration()!['initial_admin_email']) {
                    <span> ({{ registration()!['initial_admin_email'] }})</span>
                  }
                </p>
              }
              @if (registration()!['status'] === 'ACTIVATION_PENDING' || registration()!['status'] === 'ACTIVE') {
                <div class="mt-2 p-3.5 rounded-xl bg-indigo-50 border border-indigo-200 text-xs text-indigo-950 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <strong class="block text-sm">
                      @if (mfaConfigured()) {
                        ✓ Microsoft Authenticator (TOTP) Enrolled for {{ registration()!['initial_admin_username'] || registration()!['initial_admin_email'] }}
                      } @else {
                        🔐 Action Required: Setup Microsoft Authenticator (MFA) for Superuser {{ registration()!['initial_admin_username'] || registration()!['initial_admin_email'] }}
                      }
                    </strong>
                    <span class="text-indigo-800">
                      @if (mfaConfigured()) {
                        MFA is active. {{ registration()!['status'] === 'ACTIVE' ? 'Your NBFC Tenant Superuser can sign in now.' : 'Waiting for final Platform Admin activation.' }}
                      } @else {
                        Only the approved Root Superuser can enroll TOTP now; staff users created later will enroll on their first sign-in.
                      }
                    </span>
                  </div>
                  <div class="flex flex-wrap gap-2 shrink-0">
                    @if (!mfaConfigured()) {
                      <button
                        type="button"
                        (click)="setupSuperuserTotp()"
                        class="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs cursor-pointer"
                      >
                        📱 Setup Microsoft Authenticator QR →
                      </button>
                    }
                    @if (registration()!['status'] === 'ACTIVE' && registration()!['tenant_id']) {
                      <a
                        [routerLink]="['/login']"
                        [queryParams]="{
                          tenantId: registration()!['tenant_id'],
                          username: registration()!['initial_admin_username'] || registration()!['initial_admin_email']
                        }"
                        class="px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs text-center"
                      >
                        Sign In to Tenant Console →
                      </a>
                    }
                  </div>
                </div>
              }
              @if (registration()!['review_notes']) {
                <div class="mt-2 p-2.5 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900">
                  <strong>Platform Reviewer Notes:</strong> {{ registration()!['review_notes'] }}
                </div>
              }
            </div>

            <div class="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                (click)="submitForReview()"
                [disabled]="submitting() || !canSubmit()"
                class="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-sm cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
              >
                {{ submitting() ? 'Submitting...' : 'Submit Registration for Platform Verification' }}
              </button>
            </div>
          </div>

          <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <!-- Left: Contact Verification & Checklist -->
            <div class="space-y-6">
              <section class="bg-white border border-slate-200 rounded-2xl p-5 shadow-2xs space-y-4">
                <h3 class="text-sm font-black text-slate-900 uppercase tracking-wider">
                  1. Official Contact Verification
                </h3>
                <div class="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-200">
                  <div>
                    <div class="text-xs font-bold text-slate-800">Official Email</div>
                    <div class="text-[11px] text-slate-500">
                      {{ registration()!['email_verified'] ? 'Verified ✓' : 'Pending verification' }}
                    </div>
                  </div>
                  @if (!registration()!['email_verified']) {
                    <button
                      type="button"
                      (click)="verifyEmail()"
                      class="px-3 py-1.5 rounded-lg bg-blue-600 text-white text-xs font-bold hover:bg-blue-700 cursor-pointer"
                    >
                      Verify Email
                    </button>
                  } @else {
                    <span class="px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800">Verified</span>
                  }
                </div>

                <div class="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-200">
                  <div>
                    <div class="text-xs font-bold text-slate-800">Authorized Mobile</div>
                    <div class="text-[11px] text-slate-500">
                      {{ registration()!['mobile_verified'] ? 'Verified ✓' : 'Pending verification' }}
                    </div>
                  </div>
                  @if (!registration()!['mobile_verified']) {
                    <button
                      type="button"
                      (click)="verifyMobile()"
                      class="px-3 py-1.5 rounded-lg bg-blue-600 text-white text-xs font-bold hover:bg-blue-700 cursor-pointer"
                    >
                      Verify Mobile
                    </button>
                  } @else {
                    <span class="px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800">Verified</span>
                  }
                </div>
              </section>

              <section class="bg-white border border-slate-200 rounded-2xl p-5 shadow-2xs space-y-3">
                <h3 class="text-sm font-black text-slate-900 uppercase tracking-wider">
                  2. Onboarding Checklist
                </h3>
                @for (item of checklist(); track item['id'] || item['step_code']) {
                  <div class="flex items-start gap-2.5 p-2.5 rounded-xl border border-slate-100 bg-slate-50/70">
                    <span
                      class="w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold shrink-0 mt-0.5"
                      [ngClass]="item['is_completed'] ? 'bg-emerald-600 text-white' : 'bg-slate-200 text-slate-600'"
                    >
                      {{ item['is_completed'] ? '✓' : item['step_order'] }}
                    </span>
                    <div>
                      <div class="text-xs font-bold text-slate-800">{{ item['step_title'] }}</div>
                      <div class="text-[10px] text-slate-500 font-mono">{{ item['step_code'] }}</div>
                    </div>
                  </div>
                }
              </section>
            </div>

            <!-- Right 2 cols: Legal Documents & Status History -->
            <div class="lg:col-span-2 space-y-6">
              <section class="bg-white border border-slate-200 rounded-2xl p-5 shadow-2xs space-y-4">
                <div class="flex items-center justify-between">
                  <h3 class="text-sm font-black text-slate-900 uppercase tracking-wider">
                    3. Statutory & Legal Documents
                  </h3>
                  <span class="text-xs text-slate-500">COI, RBI CoR, PAN, MOA, AOA, Board Auth</span>
                </div>

                <div class="grid grid-cols-1 sm:grid-cols-4 gap-3 items-end p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                  <div>
                    <label class="block text-[11px] font-bold text-slate-600 mb-1">Document Type</label>
                    <select
                      [(ngModel)]="newDocType"
                      class="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs bg-white"
                    >
                      @for (opt of documentTypeOptions(); track opt.value) {
                        <option [value]="opt.value">{{ opt.label }}</option>
                      }
                    </select>
                  </div>
                  <div class="sm:col-span-2">
                    <label class="block text-[11px] font-bold text-slate-600 mb-1">File Name / Document Reference</label>
                    <input
                      type="text"
                      [(ngModel)]="newDocFileName"
                      placeholder="e.g. rbi_cor_certificate.pdf"
                      class="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs bg-white"
                    />
                  </div>
                  <button
                    type="button"
                    (click)="attachDocument()"
                    class="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold cursor-pointer"
                  >
                    + Attach Document
                  </button>
                </div>

                @if (documents().length === 0) {
                  <p class="text-xs text-slate-500 py-4 text-center">
                    No statutory documents uploaded yet. Attach RBI CoR, COI, and PAN before submitting.
                  </p>
                } @else {
                  <div class="overflow-x-auto">
                    <table class="w-full text-xs text-left">
                      <thead class="bg-slate-50 text-slate-600 uppercase text-[10px]">
                        <tr>
                          <th class="px-3 py-2">Type</th>
                          <th class="px-3 py-2">File Name</th>
                          <th class="px-3 py-2">Status</th>
                          <th class="px-3 py-2 text-right">Action</th>
                        </tr>
                      </thead>
                      <tbody class="divide-y divide-slate-100">
                        @for (doc of documents(); track doc['id']) {
                          <tr>
                            <td class="px-3 py-2.5 font-bold text-slate-800">{{ doc['document_type'] }}</td>
                            <td class="px-3 py-2.5 font-mono text-slate-600">{{ doc['file_name'] }}</td>
                            <td class="px-3 py-2.5">
                              <span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-800">
                                {{ doc['approval_status'] || 'PENDING' }}
                              </span>
                            </td>
                            <td class="px-3 py-2.5 text-right">
                              @if ((doc['approval_status'] || 'PENDING') === 'PENDING') {
                                <button
                                  type="button"
                                  (click)="removeDocument(doc['id'])"
                                  class="text-rose-600 hover:underline font-semibold cursor-pointer"
                                >
                                  Remove
                                </button>
                              }
                            </td>
                          </tr>
                        }
                      </tbody>
                    </table>
                  </div>
                }
              </section>

              <section class="bg-white border border-slate-200 rounded-2xl p-5 shadow-2xs space-y-3">
                <h3 class="text-sm font-black text-slate-900 uppercase tracking-wider">
                  4. Persisted Statutory Identifiers, Offices & Officers
                </h3>
                <div class="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                  <div class="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
                    <div class="font-bold text-slate-700 uppercase text-[10px]">Statutory Registrations ({{ statutoryRegistrations().length }})</div>
                    @for (sr of statutoryRegistrations(); track sr['id']) {
                      <div><span class="font-bold">{{ sr['registration_type'] }}:</span> <span class="font-mono">{{ sr['registration_number_public'] }}</span></div>
                    }
                  </div>
                  <div class="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
                    <div class="font-bold text-slate-700 uppercase text-[10px]">Addresses ({{ addresses().length }})</div>
                    @for (a of addresses(); track a['id']) {
                      <div><span class="font-bold">{{ a['address_type'] }}:</span> {{ a['village_town_city'] }}, {{ a['state_ut_code'] }} {{ a['pin_code'] }}</div>
                    }
                  </div>
                  <div class="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
                    <div class="font-bold text-slate-700 uppercase text-[10px]">Key Contacts ({{ contacts().length }})</div>
                    @for (c of contacts(); track c['id']) {
                      <div><span class="font-bold">{{ c['contact_type'] }}:</span> {{ c['contact_display_name'] }} ({{ c['email_public'] }})</div>
                    }
                  </div>
                </div>
              </section>

              <section class="bg-white border border-slate-200 rounded-2xl p-5 shadow-2xs space-y-3">
                <h3 class="text-sm font-black text-slate-900 uppercase tracking-wider">
                  5. Status Transition History
                </h3>
                @if (statusHistory().length === 0) {
                  <p class="text-xs text-slate-500">No status transitions recorded yet.</p>
                } @else {
                  <div class="space-y-2">
                    @for (h of statusHistory(); track h['id']) {
                      <div class="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 border border-slate-100 text-xs">
                        <div>
                          <span class="font-bold text-slate-800">{{ h['from_status'] || 'NEW' }} → {{ h['to_status'] }}</span>
                          <span class="text-slate-500 ml-2">{{ h['reason'] }}</span>
                        </div>
                        <span class="text-[11px] font-mono text-slate-500">{{ h['changed_by'] }}</span>
                      </div>
                    }
                  </div>
                }
              </section>
            </div>
          </div>
        } @else if (!loading()) {
          <div class="bg-white border border-slate-200 rounded-2xl p-10 text-center space-y-3">
            <h2 class="text-lg font-bold text-slate-900">Enter a Registration ID to Track Onboarding</h2>
            <p class="text-xs text-slate-500 max-w-md mx-auto">
              Once you submit the 7-step NBFC Tenant Registration wizard, your unique Registration ID appears here automatically.
            </p>
            <a
              routerLink="/register"
              class="inline-block px-5 py-2.5 rounded-xl bg-blue-600 text-white text-xs font-bold hover:bg-blue-700"
            >
              Start NBFC Registration →
            </a>
          </div>
        }
      </main>
    </div>
  `,
})
export class RegistrationStatusComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private api = inject(TenantRegistrationApiService);
  private auth = inject(AuthService);
  private toast = inject(ToastService);
  readonly refData = inject(ReferenceDataService);

  lookupId = '';
  newDocType = 'RBI_COR';
  newDocFileName = 'rbi_certificate_of_registration.pdf';

  readonly documentTypeOptions = computed(() =>
    this.refData.optionsFor('ONBOARDING_DOCUMENT_TYPE')
  );
  readonly loading = signal(false);
  readonly submitting = signal(false);
  readonly registration = signal<Record<string, any> | null>(null);
  readonly statutoryRegistrations = signal<Record<string, any>[]>([]);
  readonly addresses = signal<Record<string, any>[]>([]);
  readonly contacts = signal<Record<string, any>[]>([]);
  readonly documents = signal<Record<string, any>[]>([]);
  readonly checklist = signal<Record<string, any>[]>([]);
  readonly statusHistory = signal<Record<string, any>[]>([]);
  readonly mfaConfigured = signal(false);

  ngOnInit(): void {
    const paramId = this.route.snapshot.paramMap.get('id');
    const savedId = typeof localStorage !== 'undefined' ? localStorage.getItem('mulyank_last_registration_id') : null;
    this.lookupId = paramId || savedId || '';
    if (this.lookupId) {
      this.loadRegistration();
    }
  }

  loadRegistration(): void {
    const id = this.lookupId.trim();
    if (!id) return;
    this.loading.set(true);
    if (this.route.snapshot.paramMap.get('id') !== id) {
      void this.router.navigate(['/register/status', id]);
    }

    this.api.getRegistration(id).subscribe({
      next: (res) => {
        this.loading.set(false);
        if (res?.['ok'] === false) {
          this.registration.set(null);
          this.toast.error('Not Found', res?.['message'] || 'Registration ID not found.');
          return;
        }
        this.registration.set(res?.['registration'] ?? null);
        this.statutoryRegistrations.set(res?.['statutory_registrations'] ?? []);
        this.addresses.set(res?.['addresses'] ?? []);
        this.contacts.set(res?.['contacts'] ?? []);
        this.documents.set(res?.['documents'] ?? []);
        this.statusHistory.set(res?.['status_history'] ?? []);
        const status = String(res?.['registration']?.['status'] || '');
        if (status === 'ACTIVATION_PENDING' || status === 'ACTIVE') {
          this.api.getSuperuserMfaStatus(id).subscribe({
            next: (mfa) => this.mfaConfigured.set(Boolean(mfa?.['mfa_configured'])),
          });
        } else {
          this.mfaConfigured.set(false);
        }
        if (Array.isArray(res?.['checklist'])) {
          this.checklist.set(res['checklist']);
        } else {
          this.api.getChecklist(id).subscribe({
            next: (chk) => this.checklist.set(chk?.['checklist'] ?? []),
          });
        }
      },
      error: () => {
        this.loading.set(false);
      },
    });
  }

  setupSuperuserTotp(): void {
    const reg = this.registration();
    if (!reg) return;
    const uname = reg['initial_admin_username'] || reg['initial_admin_email'];
    const tid = reg['tenant_id'];
    void this.auth.launchTotpSetup(uname, tid);
  }

  canSubmit(): boolean {
    const status = String(this.registration()?.['status'] || '');
    return ['REGISTERED', 'DOCUMENTS_SUBMITTED', 'ADDITIONAL_INFORMATION_REQUIRED'].includes(status);
  }

  verifyEmail(): void {
    const id = this.registration()?.['id'];
    if (!id) return;
    this.api.verifyEmail(id).subscribe({
      next: () => {
        this.toast.success('Official email verified');
        this.loadRegistration();
      },
    });
  }

  verifyMobile(): void {
    const id = this.registration()?.['id'];
    if (!id) return;
    this.api.verifyMobile(id).subscribe({
      next: () => {
        this.toast.success('Mobile number verified');
        this.loadRegistration();
      },
    });
  }

  attachDocument(): void {
    const id = this.registration()?.['id'];
    const fileName = this.newDocFileName.trim();
    if (!id || !fileName) return;
    this.api
      .uploadDocument(id, {
        document_type: this.newDocType,
        file_name: fileName,
        storage_key: `onboarding/${id}/${Date.now()}_${fileName}`,
        mime_type: 'application/pdf',
        file_size_bytes: 245760,
      })
      .subscribe({
        next: () => {
          this.toast.success(`${this.newDocType} attached`);
          this.loadRegistration();
        },
      });
  }

  removeDocument(docId: string): void {
    const id = this.registration()?.['id'];
    if (!id || !docId) return;
    this.api.deleteDocument(id, docId).subscribe({
      next: () => {
        this.toast.info('Document removed');
        this.loadRegistration();
      },
    });
  }

  submitForReview(): void {
    const id = this.registration()?.['id'];
    if (!id) return;
    this.submitting.set(true);
    this.api.submitRegistrationForReview(id).subscribe({
      next: (res) => {
        this.submitting.set(false);
        if (res?.['ok']) {
          this.toast.success('Submitted for Platform Super Admin Verification');
        } else {
          this.toast.warning('Submission Notice', res?.['message'] || 'Unable to submit in current state');
        }
        this.loadRegistration();
      },
      error: () => this.submitting.set(false),
    });
  }

  statusBadgeClass(status: string): string {
    switch (status) {
      case 'ACTIVE':
        return 'bg-emerald-100 text-emerald-800';
      case 'UNDER_REVIEW':
      case 'ACTIVATION_PENDING':
        return 'bg-indigo-100 text-indigo-800';
      case 'REJECTED':
      case 'SUSPENDED':
        return 'bg-rose-100 text-rose-800';
      case 'ADDITIONAL_INFORMATION_REQUIRED':
        return 'bg-amber-100 text-amber-800';
      default:
        return 'bg-slate-100 text-slate-800';
    }
  }
}

