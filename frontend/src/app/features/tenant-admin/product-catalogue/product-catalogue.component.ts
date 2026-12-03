import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { catchError, of } from 'rxjs';
import { API_ENDPOINTS } from '../../../core/api/api.config';
import { getAppEnv } from '../../../core/config/app-env';

interface ProductItem {
  id: string;
  code: string;
  name: string;
  loanType: string;
  status: string;
  minAmount: number;
  maxAmount: number;
  minRate: number;
  maxRate: number;
  minTenure: number;
  maxTenure: number;
  processingFee: number;
}

@Component({
  selector: 'app-product-catalogue',
  standalone: true,
  imports: [CommonModule, FormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="p-6 space-y-6 bg-gray-50 min-h-screen font-sans">
      <!-- Header -->
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <button
            type="button"
            (click)="goBack()"
            class="text-xs font-semibold text-gray-600 hover:text-gray-900 mb-2 inline-flex items-center gap-1 cursor-pointer"
          >
            ← Back to Admin Console
          </button>
          <h1 class="text-2xl font-bold text-gray-900">Product Catalogue</h1>
          <p class="text-sm text-gray-600">Manage gold loan products, schemes &amp; interest configurations</p>
        </div>
        <div class="flex gap-2">
          <button
            type="button"
            (click)="goTo('/scheme-configuration')"
            class="px-4 py-2 rounded-lg bg-white border border-gray-300 text-xs font-semibold text-gray-700 hover:bg-gray-50 cursor-pointer"
          >
            + Create Scheme
          </button>
          <button
            type="button"
            (click)="goTo('/loan-configuration')"
            class="px-4 py-2 rounded-lg bg-slate-900 hover:bg-blue-600 text-white text-xs font-semibold cursor-pointer"
          >
            + Create Product
          </button>
        </div>
      </div>

      <!-- 4 KPI Cards -->
      <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div class="bg-white border border-gray-200 rounded-xl p-5 flex items-center gap-4">
          <div class="w-11 h-11 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center font-bold">📦</div>
          <div>
            <p class="text-xs text-gray-500">Total Products &amp; Schemes</p>
            <p class="text-2xl font-bold text-gray-900">{{ products().length }}</p>
          </div>
        </div>
        <div class="bg-white border border-gray-200 rounded-xl p-5 flex items-center gap-4">
          <div class="w-11 h-11 rounded-lg bg-green-50 text-green-600 flex items-center justify-center font-bold">✓</div>
          <div>
            <p class="text-xs text-gray-500">Active</p>
            <p class="text-2xl font-bold text-gray-900">{{ activeCount() }}</p>
          </div>
        </div>
        <div class="bg-white border border-gray-200 rounded-xl p-5 flex items-center gap-4">
          <div class="w-11 h-11 rounded-lg bg-purple-50 text-purple-600 flex items-center justify-center font-bold">↗</div>
          <div>
            <p class="text-xs text-gray-500">Approved &amp; Published</p>
            <p class="text-2xl font-bold text-gray-900">{{ approvedCount() }}</p>
          </div>
        </div>
        <div class="bg-white border border-gray-200 rounded-xl p-5 flex items-center gap-4">
          <div class="w-11 h-11 rounded-lg bg-orange-50 text-orange-600 flex items-center justify-center font-bold">₹</div>
          <div>
            <p class="text-xs text-gray-500">Max Ticket Cap</p>
            <p class="text-2xl font-bold text-gray-900">₹50L</p>
          </div>
        </div>
      </div>

      <!-- Filter Bar -->
      <div class="bg-white border border-gray-200 rounded-xl p-4 flex flex-col sm:flex-row gap-3">
        <input
          type="text"
          [(ngModel)]="searchTerm"
          (ngModelChange)="searchSignal.set($event)"
          placeholder="Search products by name, code, or loan type..."
          class="flex-1 px-3.5 py-2 rounded-lg border border-gray-200 bg-gray-50 text-sm"
        />
        <select
          [(ngModel)]="statusFilter"
          (ngModelChange)="statusSignal.set($event)"
          class="px-3 py-2 rounded-lg border border-gray-200 bg-gray-50 text-xs font-medium"
        >
          <option value="ALL">All Status</option>
          <option value="ACTIVE">Active / Approved</option>
          <option value="PENDING">Pending</option>
        </select>
      </div>

      <!-- Product Cards Grid -->
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-5">
        @for (p of filteredProducts(); track p.id) {
          <div class="bg-white border border-gray-200 rounded-xl p-6 space-y-4 hover:shadow-md transition-shadow">
            <div class="flex items-start justify-between">
              <div class="flex items-start gap-3">
                <div class="w-11 h-11 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
                  📦
                </div>
                <div>
                  <div class="flex items-center gap-2">
                    <h3 class="font-bold text-base text-gray-900">{{ p.name }}</h3>
                    <span class="px-2 py-0.5 rounded bg-gray-100 text-gray-700 text-[11px] font-mono">{{ p.code }}</span>
                  </div>
                  <p class="text-xs text-gray-500 mt-0.5">{{ p.loanType }}</p>
                  <div class="flex gap-2 mt-2">
                    <span class="px-2 py-0.5 rounded-full bg-slate-900 text-white text-[10px] font-semibold">{{ p.status }}</span>
                    <span class="px-2 py-0.5 rounded-full bg-green-100 text-green-700 text-[10px] font-semibold">Secured Gold</span>
                  </div>
                </div>
              </div>
              <button
                type="button"
                (click)="goTo('/review-loan-scheme')"
                class="text-xs font-semibold text-blue-600 hover:underline cursor-pointer"
              >
                Manage →
              </button>
            </div>

            <div class="grid grid-cols-2 gap-4 text-xs pt-2 border-t border-gray-100">
              <div>
                <p class="text-gray-500">Loan Amount Range</p>
                <p class="font-bold text-gray-900">₹{{ p.minAmount.toLocaleString('en-IN') }} – ₹{{ p.maxAmount.toLocaleString('en-IN') }}</p>
              </div>
              <div>
                <p class="text-gray-500">Tenure Range</p>
                <p class="font-bold text-gray-900">{{ p.minTenure }} – {{ p.maxTenure }} months</p>
              </div>
              <div>
                <p class="text-gray-500">Interest Rate</p>
                <p class="font-bold text-gray-900">{{ p.minRate }}% – {{ p.maxRate }}% p.a.</p>
              </div>
              <div>
                <p class="text-gray-500">Processing Fee</p>
                <p class="font-bold text-gray-900">{{ p.processingFee }}% of loan amount</p>
              </div>
            </div>
          </div>
        }
      </div>
    </div>
  `,
})
export class ProductCatalogueComponent implements OnInit {
  private http = inject(HttpClient);
  private router = inject(Router);

  searchTerm = '';
  statusFilter = 'ALL';
  readonly searchSignal = signal('');
  readonly statusSignal = signal('ALL');

  readonly products = signal<ProductItem[]>([]);
  readonly activeCount = computed(() =>
    this.products().filter((p) => ['ACTIVE', 'APPROVED', 'PUBLISHED'].includes(p.status.toUpperCase())).length,
  );
  readonly approvedCount = computed(() => this.activeCount());

  readonly filteredProducts = computed(() => {
    const q = this.searchSignal().trim().toLowerCase();
    const st = this.statusSignal();
    return this.products().filter((p) => {
      const qOk = !q || p.name.toLowerCase().includes(q) || p.code.toLowerCase().includes(q) || p.loanType.toLowerCase().includes(q);
      const stOk = st === 'ALL' || (st === 'ACTIVE' ? ['ACTIVE', 'APPROVED', 'PUBLISHED'].includes(p.status.toUpperCase()) : p.status.toUpperCase().includes(st));
      return qOk && stOk;
    });
  });

  private api(path: string): string {
    return `${getAppEnv().apiBaseUrl}${path}`;
  }

  ngOnInit(): void {
    this.http
      .get<any>(this.api(API_ENDPOINTS.LOAN_SCHEMES.BASE))
      .pipe(catchError(() => of(null)))
      .subscribe((res) => {
        const list: any[] = res?.schemes ?? res?.items ?? [];
        if (list.length > 0) {
          this.products.set(
            list.map((s, idx) => ({
              id: String(s.id || idx + 1),
              code: String(s.scheme_code || `GL-${idx + 1}`),
              name: String(s.scheme_name || 'Gold Loan Scheme'),
              loanType: String(s.loan_type || 'Gold Loan'),
              status: String(s.approval_status || (s.active_status ? 'Active' : 'Draft')),
              minAmount: Number(s.min_loan_amount ?? 10000),
              maxAmount: Number(s.max_loan_amount ?? 5000000),
              minRate: Number(s.base_interest_rate ?? 10.5),
              maxRate: Number(s.max_interest_rate ?? 14.5),
              minTenure: Number(s.min_tenure_months ?? 3),
              maxTenure: Number(s.max_tenure_months ?? 36),
              processingFee: 1.0,
            })),
          );
        }
      });
  }

  goTo(route: string): void {
    this.router.navigate([route]);
  }

  goBack(): void {
    this.router.navigate(['/admin-console']);
  }
}

