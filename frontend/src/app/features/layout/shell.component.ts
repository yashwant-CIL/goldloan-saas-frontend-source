import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from '../../core/auth/auth.service';
import { getAppEnv } from '../../core/config/app-env';

@Component({
  selector: 'app-shell',
  standalone: true,
  imports: [CommonModule, RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <div class="min-h-screen bg-slate-50 text-slate-800 flex flex-col">
      <header class="bg-slate-900 text-white border-b border-slate-800 sticky top-0 z-30">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-4">
          <div class="flex items-center gap-6">
            <div>
              <div class="text-sm font-black tracking-tight">{{ appTitle }}</div>
              @if (auth.isPlatformAdmin()) {
                <div class="text-[11px] text-emerald-300 font-semibold">
                  Platform Operator Console • Tenant Management, Monitoring, Load, Flow &amp; DB Telemetry
                </div>
              } @else {
                <div class="text-[11px] text-slate-400">
                  Tenant: <span class="text-amber-300 font-semibold">{{ auth.session()?.tenantName || auth.activeTenantId() }}</span>
                  @if (auth.session()?.tenantCode) {
                    <span class="font-mono ml-1">({{ auth.session()?.tenantCode }})</span>
                  }
                </div>
              }
            </div>

            <nav class="flex items-center gap-1.5 text-xs font-semibold">
              @if (auth.isPlatformAdmin()) {
                <a
                  routerLink="/platform"
                  routerLinkActive="bg-blue-600 text-white"
                  class="px-3 py-1.5 rounded-lg text-slate-200 hover:bg-slate-800 transition-colors"
                >
                  Platform Operations Console
                </a>
                <a
                  href="/developer/"
                  target="_blank"
                  rel="noopener"
                  class="px-3 py-1.5 rounded-lg text-slate-300 hover:bg-slate-800 transition-colors"
                >
                  Developer Portal ↗
                </a>
                <a
                  href="/swagger-ui/index.html"
                  target="_blank"
                  rel="noopener"
                  class="px-3 py-1.5 rounded-lg text-slate-300 hover:bg-slate-800 transition-colors"
                >
                  Swagger API ↗
                </a>
              } @else {
                <a
                  routerLink="/tenant"
                  routerLinkActive="bg-blue-600 text-white"
                  class="px-3 py-1.5 rounded-lg text-slate-200 hover:bg-slate-800 transition-colors"
                >
                  NBFC Tenant Console
                </a>
                <a
                  routerLink="/maintenance"
                  routerLinkActive="bg-blue-600 text-white"
                  class="px-3 py-1.5 rounded-lg text-slate-200 hover:bg-slate-800 transition-colors"
                >
                  System Data Master
                </a>
                <a
                  routerLink="/maintenance/branch-network/branch-registration"
                  routerLinkActive="bg-blue-600 text-white"
                  class="px-3 py-1.5 rounded-lg text-slate-200 hover:bg-slate-800 transition-colors"
                >
                  Branch Registration
                </a>
                <a
                  routerLink="/staff-management/employee-registration"
                  routerLinkActive="bg-blue-600 text-white"
                  class="px-3 py-1.5 rounded-lg text-slate-200 hover:bg-slate-800 transition-colors"
                >
                  Staff Registration
                </a>
                <a
                  routerLink="/staff-management/access-permission-setup"
                  routerLinkActive="bg-blue-600 text-white"
                  class="px-3 py-1.5 rounded-lg text-slate-200 hover:bg-slate-800 transition-colors"
                >
                  Access Permissions
                </a>
              }
            </nav>
          </div>

          <div class="flex items-center gap-3">
            <div class="text-right hidden sm:block">
              <div class="text-xs font-bold">{{ auth.session()?.displayName || auth.session()?.username }}</div>
              <div class="text-[10px] text-slate-400 font-mono">
                {{ auth.session()?.roles?.join(', ') || 'AUTHENTICATED' }}
              </div>
            </div>
            <button
              type="button"
              (click)="auth.logout()"
              class="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-rose-600 text-xs font-bold transition-colors cursor-pointer border border-slate-700"
            >
              Sign Out
            </button>
          </div>
        </div>
      </header>

      <main class="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6">
        <router-outlet />
      </main>
    </div>
  `,
})
export class ShellComponent {
  readonly auth = inject(AuthService);
  readonly appTitle = getAppEnv().appTitle;
}

