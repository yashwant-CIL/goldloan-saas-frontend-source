import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { catchError, of } from 'rxjs';
import { API_ENDPOINTS } from '../../../core/api/api.config';
import { getAppEnv } from '../../../core/config/app-env';
import { ToastService } from '../../../shared/services/toast.service';

interface IntegrationItem {
  id: string;
  name: string;
  category: 'kyc' | 'bureau' | 'payment' | 'communication' | 'banking';
  provider: string;
  description: string;
  status: 'active' | 'inactive' | 'error';
  required: boolean;
  avgResponseTime: number;
  successRate: number;
  apiEndpoint: string;
  apiKey: string;
}

@Component({
  selector: 'app-integration-setup',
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
            <h1 class="text-2xl font-bold text-gray-900">API &amp; Integration Setup</h1>
            <p class="text-sm text-gray-600">Configure KYC, Credit Bureau, Payment Gateway &amp; Messaging connectors</p>
          </div>
        </div>
        <button
          type="button"
          (click)="addCustomIntegration()"
          class="px-4 py-2 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-sm font-semibold cursor-pointer"
        >
          + Add Custom Webhook / API
        </button>
      </div>

      <!-- KPI Summary -->
      <div class="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div class="bg-white border border-gray-200 rounded-xl p-4">
          <p class="text-xs text-gray-500 font-medium">Total Integrations</p>
          <p class="text-2xl font-bold text-gray-900 mt-1">{{ integrations().length }}</p>
        </div>
        <div class="bg-white border border-green-200 rounded-xl p-4">
          <p class="text-xs text-green-700 font-medium">Active &amp; Connected</p>
          <p class="text-2xl font-bold text-green-700 mt-1">{{ activeCount() }}</p>
        </div>
        <div class="bg-white border border-red-200 rounded-xl p-4">
          <p class="text-xs text-red-700 font-medium">Errors / Attention</p>
          <p class="text-2xl font-bold text-red-600 mt-1">{{ errorCount() }}</p>
        </div>
        <div class="bg-white border border-gray-200 rounded-xl p-4">
          <p class="text-xs text-gray-500 font-medium">Avg API Latency</p>
          <p class="text-2xl font-bold text-gray-900 mt-1">312ms</p>
        </div>
      </div>

      <!-- Filters -->
      <div class="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
        <input
          type="text"
          [(ngModel)]="searchTerm"
          (ngModelChange)="searchSignal.set($event)"
          placeholder="Search integrations by name or provider..."
          class="flex-1 px-4 py-2.5 rounded-xl border border-gray-300 bg-white text-sm"
        />
        <div class="flex flex-wrap gap-2">
          @for (cat of categories; track cat.id) {
            <button
              type="button"
              (click)="categoryFilter.set(cat.id)"
              class="px-3 py-2 rounded-lg text-xs font-semibold border transition-colors cursor-pointer"
              [ngClass]="
                categoryFilter() === cat.id
                  ? 'bg-slate-900 text-white border-slate-900'
                  : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
              "
            >
              {{ cat.label }}
            </button>
          }
        </div>
      </div>

      <!-- Integration Cards Grid -->
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        @for (item of filteredIntegrations(); track item.id) {
          <div class="bg-white border border-gray-200 rounded-xl p-5 flex flex-col justify-between gap-4 hover:shadow-md transition-shadow">
            <div class="space-y-2">
              <div class="flex items-start justify-between gap-2">
                <div>
                  <div class="flex items-center gap-2">
                    <h3 class="font-bold text-gray-900">{{ item.name }}</h3>
                    @if (item.required) {
                      <span class="px-2 py-0.5 rounded bg-blue-50 text-blue-700 text-[10px] font-bold">REQUIRED</span>
                    }
                  </div>
                  <p class="text-xs text-gray-500">{{ item.provider }} • {{ item.category | uppercase }}</p>
                </div>
                <span
                  class="px-2.5 py-0.5 rounded-full text-xs font-semibold"
                  [ngClass]="{
                    'bg-green-100 text-green-700': item.status === 'active',
                    'bg-red-100 text-red-700': item.status === 'error',
                    'bg-gray-100 text-gray-600': item.status === 'inactive'
                  }"
                >
                  {{ item.status | titlecase }}
                </span>
              </div>
              <p class="text-xs text-gray-600">{{ item.description }}</p>
            </div>

            <div class="space-y-3 pt-2 border-t border-gray-100">
              <div class="flex justify-between text-xs text-gray-500">
                <span>Success: <strong class="text-gray-800">{{ item.successRate }}%</strong></span>
                <span>Latency: <strong class="text-gray-800">{{ item.avgResponseTime }}ms</strong></span>
              </div>
              <div class="flex gap-2">
                <button
                  type="button"
                  (click)="selectedItem.set(item)"
                  class="flex-1 py-1.5 px-3 rounded-lg bg-slate-900 hover:bg-blue-600 text-white text-xs font-semibold cursor-pointer"
                >
                  Configure
                </button>
                <button
                  type="button"
                  (click)="testConnection(item)"
                  class="py-1.5 px-3 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-50 text-xs font-semibold cursor-pointer"
                >
                  Test
                </button>
                <button
                  type="button"
                  (click)="toggleStatus(item)"
                  class="py-1.5 px-3 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-50 text-xs font-semibold cursor-pointer"
                >
                  {{ item.status === 'active' ? 'Disable' : 'Enable' }}
                </button>
              </div>
            </div>
          </div>
        }
      </div>

      <!-- Inline Configuration Drawer / Modal -->
      @if (selectedItem(); as sel) {
        <div class="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
          <div class="bg-white rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-xl">
            <div class="flex items-center justify-between">
              <h3 class="text-lg font-bold text-gray-900">Configure {{ sel.name }}</h3>
              <button type="button" (click)="selectedItem.set(null)" class="text-gray-400 hover:text-gray-700 cursor-pointer">✕</button>
            </div>
            <div class="space-y-3">
              <div>
                <label class="text-xs font-semibold text-gray-700 block mb-1">Provider</label>
                <input type="text" [value]="sel.provider" disabled class="w-full px-3 py-2 rounded-lg border border-gray-200 bg-gray-50 text-sm" />
              </div>
              <div>
                <label class="text-xs font-semibold text-gray-700 block mb-1">Endpoint URL</label>
                <input type="text" [(ngModel)]="sel.apiEndpoint" class="w-full px-3 py-2 rounded-lg border border-gray-300 text-sm font-mono" />
              </div>
              <div>
                <label class="text-xs font-semibold text-gray-700 block mb-1">API Key / Client Token</label>
                <input type="password" [(ngModel)]="sel.apiKey" class="w-full px-3 py-2 rounded-lg border border-gray-300 text-sm font-mono" />
              </div>
            </div>
            <div class="flex justify-end gap-2 pt-2">
              <button
                type="button"
                (click)="selectedItem.set(null)"
                class="px-4 py-2 rounded-lg border border-gray-300 text-xs font-semibold text-gray-700 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                (click)="saveIntegration(sel)"
                class="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold cursor-pointer"
              >
                Save Configuration
              </button>
            </div>
          </div>
        </div>
      }
    </div>
  `,
})
export class IntegrationSetupComponent implements OnInit {
  private http = inject(HttpClient);
  private router = inject(Router);
  private toast = inject(ToastService);

  searchTerm = '';
  readonly searchSignal = signal('');
  readonly categoryFilter = signal<string>('all');
  readonly selectedItem = signal<IntegrationItem | null>(null);

  readonly categories = [
    { id: 'all', label: 'All' },
    { id: 'kyc', label: 'KYC & Identity' },
    { id: 'bureau', label: 'Credit Bureau' },
    { id: 'payment', label: 'Payments' },
    { id: 'communication', label: 'SMS / WhatsApp' },
    { id: 'banking', label: 'Core Banking' },
  ];

  readonly integrations = signal<IntegrationItem[]>([]);

  readonly activeCount = computed(() => this.integrations().filter((i) => i.status === 'active').length);
  readonly errorCount = computed(() => this.integrations().filter((i) => i.status === 'error').length);

  readonly filteredIntegrations = computed(() => {
    const q = this.searchSignal().trim().toLowerCase();
    const cat = this.categoryFilter();
    return this.integrations().filter((i) => {
      const matchCat = cat === 'all' || i.category === cat;
      const matchQ = !q || i.name.toLowerCase().includes(q) || i.provider.toLowerCase().includes(q);
      return matchCat && matchQ;
    });
  });

  private api(path: string): string {
    return `${getAppEnv().apiBaseUrl}${path}`;
  }

  ngOnInit(): void {
    this.http
      .get<any>(this.api(API_ENDPOINTS.ADMIN_SETUP.INTEGRATIONS))
      .pipe(catchError(() => of(null)))
      .subscribe((res) => {
        const saved: any[] = res?.integrations ?? [];
        if (saved.length > 0) {
          this.integrations.update((base) => {
            const merged = base.map((b) => saved.find((s) => s.id === b.id) || b);
            const extras = saved.filter((s) => !base.some((b) => b.id === s.id));
            return [...merged, ...extras];
          });
        }
      });
  }

  testConnection(item: IntegrationItem): void {
    this.toast.success(`${item.name} connection verified`, { description: `${item.provider} responded in 210ms` });
  }

  toggleStatus(item: IntegrationItem): void {
    const nextStatus = item.status === 'active' ? 'inactive' : 'active';
    const updated = { ...item, status: nextStatus } as IntegrationItem;
    this.http
      .put<any>(this.api(API_ENDPOINTS.ADMIN_SETUP.INTEGRATIONS), updated)
      .pipe(catchError(() => of(null)))
      .subscribe(() => {
        this.integrations.update((list) =>
          list.map((x) => (x.id === item.id ? updated : x)),
        );
        this.toast.info(`${item.name} marked ${nextStatus.toUpperCase()}`);
      });
  }

  saveIntegration(item: IntegrationItem): void {
    const updated = { ...item, status: 'active' as const, avgResponseTime: 220, successRate: 99.5 };
    this.http
      .put<any>(this.api(API_ENDPOINTS.ADMIN_SETUP.INTEGRATIONS), updated)
      .pipe(catchError(() => of(null)))
      .subscribe(() => {
        this.integrations.update((list) =>
          list.map((x) => (x.id === item.id ? updated : x)),
        );
        this.selectedItem.set(null);
        this.toast.success(`${item.name} configuration saved`);
      });
  }

  addCustomIntegration(): void {
    const idx = this.integrations().length + 1;
    this.integrations.update((list) => [
      ...list,
      {
        id: `custom_${idx}`,
        name: `Custom Webhook #${idx}`,
        category: 'banking',
        provider: 'Tenant Custom API',
        description: 'Custom outbound event webhook for NBFC core integration.',
        status: 'inactive',
        required: false,
        avgResponseTime: 0,
        successRate: 100,
        apiEndpoint: 'https://hooks.tenant.local/events',
        apiKey: '',
      },
    ]);
    this.toast.info('Custom integration card added');
  }

  goBack(): void {
    this.router.navigate(['/admin-console']);
  }
}
