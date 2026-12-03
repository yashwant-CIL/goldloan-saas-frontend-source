import { CommonModule } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth/auth.service';
import { getAppEnv } from '../../core/config/app-env';
import { ToastService } from '../../shared/services/toast.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-blue-950 text-white flex items-center justify-center p-4">
      <div class="max-w-5xl w-full grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
        <!-- Left SaaS Platform Hero -->
        <div class="space-y-6">
          <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/15 border border-amber-400/30 text-amber-300 text-xs font-bold uppercase tracking-wider">
            RBI Compliant Multi-Tenant Gold Loan SaaS
          </div>
          <h1 class="text-3xl sm:text-4xl font-black tracking-tight leading-tight">
            {{ appTitle }}
          </h1>
          <p class="text-slate-300 text-sm leading-relaxed">
            Enterprise multi-tenant NBFC gold loan core infrastructure powered by Keycloak OIDC + TOTP capability sessions, strict PostgreSQL RLS tenant isolation, and maker-checker governance.
          </p>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
            <a
              routerLink="/register"
              class="p-4 rounded-2xl bg-blue-600/20 hover:bg-blue-600/30 border border-blue-400/30 transition-all block"
            >
              <div class="text-xs font-bold text-blue-300 uppercase tracking-wider">New NBFC Applicant</div>
              <div class="text-sm font-bold text-white mt-1">Register Gold Loan NBFC →</div>
              <div class="text-[11px] text-slate-300 mt-1">7-step CIN, RBI CoR & compliance onboarding</div>
            </a>
            <a
              routerLink="/register/status"
              class="p-4 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/10 transition-all block"
            >
              <div class="text-xs font-bold text-emerald-300 uppercase tracking-wider">Applicant Tracker</div>
              <div class="text-sm font-bold text-white mt-1">Check Registration Status →</div>
              <div class="text-[11px] text-slate-300 mt-1">Upload docs, verify contacts & submit</div>
            </a>
          </div>

          <div class="pt-2 flex flex-wrap gap-3 text-xs text-slate-400">
            <a href="/developer/" class="hover:text-white underline">Developer Architecture & Live DB Portal</a>
            <span>•</span>
            <a href="/swagger-ui/index.html" class="hover:text-white underline">Swagger API Spec</a>
          </div>
        </div>

        <!-- Right Login Card -->
        <div class="bg-white text-slate-800 rounded-3xl p-6 sm:p-8 shadow-2xl border border-slate-200 space-y-5">
          <div>
            <h2 class="text-xl font-black text-slate-900">Sign In to Admin Console</h2>
            <p class="text-xs text-slate-500 mt-1">
              Authenticates via Keycloak OIDC and exchanges for a server-side capability session.
            </p>
          </div>

          <form (ngSubmit)="submitLogin()" class="space-y-4">
            <div>
              <label class="block text-xs font-bold text-slate-700 mb-1">Username or Email</label>
              <input
                type="text"
                name="username"
                [(ngModel)]="username"
                required
                placeholder="e.g. nilesh.admin"
                class="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
              />
            </div>

            <div>
              <label class="block text-xs font-bold text-slate-700 mb-1">Password</label>
              <input
                type="password"
                name="password"
                [(ngModel)]="password"
                required
                placeholder="Enter password"
                class="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
              />
            </div>

            <div>
              <label class="block text-xs font-bold text-slate-700 mb-1">TOTP Authenticator Code</label>
              <input
                type="text"
                name="totp"
                [(ngModel)]="totp"
                placeholder="6-digit OTP from Microsoft Authenticator (if enabled)"
                class="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
              />
            </div>

            <div class="pt-0.5">
              <button
                type="button"
                (click)="showTenantOverride.set(!showTenantOverride())"
                class="text-[11px] font-semibold text-slate-500 hover:text-slate-700 underline cursor-pointer"
              >
                {{ showTenantOverride() ? 'Hide optional Tenant Workspace override' : 'Have a specific Tenant UUID override? (Optional)' }}
              </button>
              @if (showTenantOverride()) {
                <div class="mt-2">
                  <label class="block text-[11px] font-bold text-slate-600 mb-1">Tenant UUID (Leave blank for Platform Admin & automatic NBFC resolution)</label>
                  <input
                    type="text"
                    name="tenantId"
                    [(ngModel)]="tenantId"
                    placeholder="Auto-resolved from your Keycloak identity"
                    class="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs font-mono focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                  />
                </div>
              }
            </div>

            @if (errorMsg()) {
              <div class="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800 font-medium space-y-2">
                <div>{{ errorMsg() }}</div>
                @if (needsTotpSetup()) {
                  <button
                    type="button"
                    (click)="openTotpSetup()"
                    class="w-full py-2 px-3 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs cursor-pointer"
                  >
                    📱 Enroll Microsoft Authenticator (TOTP QR Setup) →
                  </button>
                }
              </div>
            }

            @if (mfaStatusMessage()) {
              <div class="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 font-medium">
                {{ mfaStatusMessage() }}
              </div>
            }

            <button
              type="submit"
              [disabled]="auth.isAuthenticating()"
              class="w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm shadow-md shadow-blue-500/20 transition-all cursor-pointer disabled:opacity-50"
            >
              {{ auth.isAuthenticating() ? 'Authenticating with Keycloak...' : 'Sign In & Exchange Capability' }}
            </button>
          </form>
        </div>
      </div>
    </div>
  `,
})
export class LoginComponent implements OnInit {
  readonly auth = inject(AuthService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private toast = inject(ToastService);

  readonly appTitle = getAppEnv().appTitle;
  username = '';
  password = '';
  totp = '';
  tenantId = '';
  readonly showTenantOverride = signal(false);
  readonly errorMsg = signal<string | null>(null);
  readonly needsTotpSetup = signal(false);
  readonly mfaStatusMessage = signal<string | null>(null);

  async ngOnInit(): Promise<void> {
    const qp = this.route.snapshot.queryParamMap;
    const u = qp.get('username');
    const t = qp.get('tenantId');
    const code = qp.get('code');
    const kcActionStatus = qp.get('kc_action_status');

    if (u) this.username = u;
    if (t) {
      this.tenantId = t;
      this.showTenantOverride.set(true);
    }

    if (code) {
      const pending = this.auth.hasPendingPkceCallback();
      if (pending?.username && !this.username) this.username = pending.username;
      if (pending?.tenantId && !t) this.tenantId = pending.tenantId;

      try {
        const session = await this.auth.completePkceLogin(code);
        this.toast.success('Microsoft Authenticator Linked & Signed In', {
          description: `Welcome ${session.displayName || session.username}`,
        });
        await this.router.navigateByUrl(
          this.auth.isPlatformAdmin() ? '/platform' : '/select-role'
        );
        return;
      } catch (err: any) {
        const detail = err?.error?.detail || err?.error?.message || '';
        if (kcActionStatus === 'success' || String(detail).includes('TENANT_INACTIVE')) {
          this.mfaStatusMessage.set(
            'Microsoft Authenticator (TOTP) enrolled! If your tenant is awaiting final Platform Admin activation, you can sign in right after activation.'
          );
        } else {
          this.mfaStatusMessage.set(
            'Microsoft Authenticator setup returned. Enter your password and 6-digit OTP below to sign in.'
          );
        }
      }
    }
  }

  openTotpSetup(): void {
    void this.auth.launchTotpSetup(this.username, this.tenantId);
  }

  async submitLogin(): Promise<void> {
    this.errorMsg.set(null);
    this.needsTotpSetup.set(false);
    this.mfaStatusMessage.set(null);
    if (!this.username.trim() || !this.password) {
      this.errorMsg.set('Username and password are required.');
      return;
    }

    try {
      const session = await this.auth.login({
        username: this.username,
        password: this.password,
        totp: this.totp,
        tenantId: this.tenantId,
      });
      this.toast.success('Signed In', {
        description: `Welcome ${session.displayName || session.username}`,
      });
      if (this.auth.isPlatformAdmin()) {
        await this.router.navigateByUrl('/platform');
      } else {
        await this.router.navigateByUrl('/select-role');
      }
    } catch (err: any) {
      const msg =
        err?.error?.error_description ||
        err?.error?.detail ||
        err?.error?.message ||
        'Authentication failed. Verify username, password, and 6-digit TOTP code.';
      if (
        String(msg).toLowerCase().includes('not fully set up') ||
        (String(err?.error?.error || '') === 'invalid_grant' && !this.totp.trim())
      ) {
        this.needsTotpSetup.set(true);
      }
      this.errorMsg.set(msg);
    }
  }
}

