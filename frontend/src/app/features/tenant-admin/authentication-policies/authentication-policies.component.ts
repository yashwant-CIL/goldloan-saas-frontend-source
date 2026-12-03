import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { catchError, of } from 'rxjs';
import { API_ENDPOINTS } from '../../../core/api/api.config';
import { getAppEnv } from '../../../core/config/app-env';
import { ToastService } from '../../../shared/services/toast.service';

@Component({
  selector: 'app-authentication-policies',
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
          >
            ←
          </button>
          <div>
            <h1 class="text-2xl font-bold text-gray-900">Authentication &amp; Session Policies</h1>
            <p class="text-sm text-gray-600">Configure SSO, MFA enforcement, password complexity, session limits &amp; IP allowlists</p>
          </div>
        </div>
        <button
          type="button"
          (click)="savePolicies()"
          class="px-4 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white text-sm font-semibold cursor-pointer"
        >
          Save Security Policies
        </button>
      </div>

      <!-- Tabs -->
      <div class="flex flex-wrap gap-2 border-b border-gray-200 pb-3">
        @for (tab of tabs; track tab.key) {
          <button
            type="button"
            (click)="activeTab.set(tab.key)"
            class="px-4 py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer"
            [ngClass]="
              activeTab() === tab.key
                ? 'bg-slate-900 text-white'
                : 'bg-white border border-gray-300 text-gray-700 hover:bg-gray-50'
            "
          >
            {{ tab.label }}
          </button>
        }
      </div>

      <!-- TAB: MFA -->
      @if (activeTab() === 'mfa') {
        <div class="bg-white border border-gray-200 rounded-xl p-6 space-y-4">
          <h3 class="font-bold text-lg text-gray-900">Role-Based MFA Enforcement</h3>
          <div class="space-y-3">
            @for (role of mfaRoles(); track role.roleId) {
              <div class="p-4 rounded-xl border border-gray-200 flex items-center justify-between">
                <div>
                  <p class="font-bold text-sm text-gray-900">{{ role.roleName }}</p>
                  <p class="text-xs text-gray-500">Methods: {{ role.methods.join(', ') || 'None' }}</p>
                </div>
                <label class="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer">
                  <input type="checkbox" [(ngModel)]="role.mfaRequired" class="w-4 h-4 accent-red-600" />
                  Require TOTP / MFA
                </label>
              </div>
            }
          </div>
        </div>
      }

      <!-- TAB: Password Policy -->
      @if (activeTab() === 'password') {
        <div class="bg-white border border-gray-200 rounded-xl p-6 space-y-4">
          <h3 class="font-bold text-lg text-gray-900">Password Complexity &amp; Lockout Rules</h3>
          <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label class="text-xs font-semibold text-gray-700 block mb-1">Minimum Length</label>
              <input type="number" [(ngModel)]="passwordPolicy.minLength" class="w-full px-3 py-2 rounded-lg border border-gray-300 text-sm" />
            </div>
            <div>
              <label class="text-xs font-semibold text-gray-700 block mb-1">Max Age (Days)</label>
              <input type="number" [(ngModel)]="passwordPolicy.maxAge" class="w-full px-3 py-2 rounded-lg border border-gray-300 text-sm" />
            </div>
            <div>
              <label class="text-xs font-semibold text-gray-700 block mb-1">Lockout Threshold (Attempts)</label>
              <input type="number" [(ngModel)]="passwordPolicy.lockoutThreshold" class="w-full px-3 py-2 rounded-lg border border-gray-300 text-sm" />
            </div>
          </div>
          <div class="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 text-xs font-medium text-gray-700">
            <label class="flex items-center gap-2"><input type="checkbox" [(ngModel)]="passwordPolicy.requireUppercase" /> Uppercase (A-Z)</label>
            <label class="flex items-center gap-2"><input type="checkbox" [(ngModel)]="passwordPolicy.requireLowercase" /> Lowercase (a-z)</label>
            <label class="flex items-center gap-2"><input type="checkbox" [(ngModel)]="passwordPolicy.requireNumbers" /> Numbers (0-9)</label>
            <label class="flex items-center gap-2"><input type="checkbox" [(ngModel)]="passwordPolicy.requireSpecialChars" /> Special Chars</label>
          </div>
        </div>
      }

      <!-- TAB: Session -->
      @if (activeTab() === 'session') {
        <div class="bg-white border border-gray-200 rounded-xl p-6 space-y-4">
          <h3 class="font-bold text-lg text-gray-900">Session Timeout &amp; Concurrency Controls</h3>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label class="text-xs font-semibold text-gray-700 block mb-1">Idle Timeout (Minutes)</label>
              <input type="number" [(ngModel)]="sessionConfig.timeout" class="w-full px-3 py-2 rounded-lg border border-gray-300 text-sm" />
            </div>
            <div>
              <label class="text-xs font-semibold text-gray-700 block mb-1">Max Concurrent Sessions</label>
              <input type="number" [(ngModel)]="sessionConfig.maxConcurrent" class="w-full px-3 py-2 rounded-lg border border-gray-300 text-sm" />
            </div>
          </div>
          <div class="space-y-2 text-xs font-medium text-gray-700">
            <label class="flex items-center gap-2"><input type="checkbox" [(ngModel)]="sessionConfig.deviceBinding" /> Bind session capability to device fingerprint</label>
            <label class="flex items-center gap-2"><input type="checkbox" [(ngModel)]="sessionConfig.requireReauthForSensitive" /> Require step-up re-authentication for high-value sanctions</label>
          </div>
        </div>
      }

      <!-- TAB: IP Allowlist -->
      @if (activeTab() === 'geo') {
        <div class="bg-white border border-gray-200 rounded-xl p-6 space-y-4">
          <h3 class="font-bold text-lg text-gray-900">Branch &amp; Office IP Allowlist</h3>
          <div class="space-y-2">
            @for (ip of ipAllowlist(); track ip.id) {
              <div class="p-3 rounded-lg border border-gray-200 flex items-center justify-between text-xs">
                <div>
                  <span class="font-bold text-gray-900">{{ ip.name }}</span>
                  <span class="ml-2 font-mono text-gray-500">{{ ip.ip }}</span>
                </div>
                <span class="px-2 py-0.5 rounded-full bg-green-100 text-green-700 font-semibold">{{ ip.type }}</span>
              </div>
            }
          </div>
        </div>
      }
    </div>
  `,
})
export class AuthenticationPoliciesComponent implements OnInit {
  private http = inject(HttpClient);
  private router = inject(Router);
  private toast = inject(ToastService);

  readonly activeTab = signal<'mfa' | 'password' | 'session' | 'geo'>('mfa');
  readonly tabs: { key: 'mfa' | 'password' | 'session' | 'geo'; label: string }[] = [
    { key: 'mfa', label: 'MFA Enforcement' },
    { key: 'password', label: 'Password Policy' },
    { key: 'session', label: 'Session & Timeout' },
    { key: 'geo', label: 'IP Allowlist' },
  ];

  readonly mfaRoles = signal([
    { roleId: 'admin', roleName: 'Tenant Superuser / System Admin', mfaRequired: true, methods: ['TOTP (Microsoft Auth)', 'SMS'] },
    { roleId: 'branch-mgr', roleName: 'Branch Manager / Checker', mfaRequired: true, methods: ['TOTP', 'SMS'] },
    { roleId: 'appraiser', roleName: 'Gold Appraiser', mfaRequired: true, methods: ['TOTP'] },
    { roleId: 'maker', roleName: 'Loan Officer / Maker', mfaRequired: false, methods: ['TOTP'] },
  ]);

  passwordPolicy = {
    minLength: 12,
    requireUppercase: true,
    requireLowercase: true,
    requireNumbers: true,
    requireSpecialChars: true,
    maxAge: 90,
    lockoutThreshold: 5,
  };

  sessionConfig = {
    timeout: 30,
    maxConcurrent: 2,
    deviceBinding: true,
    requireReauthForSensitive: true,
  };

  readonly ipAllowlist = signal([
    { id: '1', name: 'Head Office Network', ip: '203.45.67.0/24', type: 'Office' },
    { id: '2', name: 'Mumbai Central Branch', ip: '103.21.45.0/24', type: 'Branch' },
  ]);

  private api(path: string): string {
    return `${getAppEnv().apiBaseUrl}${path}`;
  }

  ngOnInit(): void {
    this.http
      .get<any>(this.api(API_ENDPOINTS.ADMIN_SETUP.AUTH_POLICIES))
      .pipe(catchError(() => of(null)))
      .subscribe((res) => {
        if (res?.found) {
          if (Array.isArray(res.mfaRoles) && res.mfaRoles.length > 0) this.mfaRoles.set(res.mfaRoles);
          if (res.passwordPolicy) this.passwordPolicy = { ...this.passwordPolicy, ...res.passwordPolicy };
          if (res.sessionConfig) this.sessionConfig = { ...this.sessionConfig, ...res.sessionConfig };
          if (Array.isArray(res.ipAllowlist) && res.ipAllowlist.length > 0) this.ipAllowlist.set(res.ipAllowlist);
        }
      });
  }

  savePolicies(): void {
    this.http
      .put<any>(this.api(API_ENDPOINTS.ADMIN_SETUP.AUTH_POLICIES), {
        mfaRoles: this.mfaRoles(),
        passwordPolicy: this.passwordPolicy,
        sessionConfig: this.sessionConfig,
        ipAllowlist: this.ipAllowlist(),
      })
      .pipe(catchError(() => of(null)))
      .subscribe(() => {
        this.toast.success('Authentication & session policies saved');
      });
  }

  goBack(): void {
    this.router.navigate(['/admin-console']);
  }
}
