import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { catchError, of } from 'rxjs';
import { API_ENDPOINTS } from '../../../core/api/api.config';
import { getAppEnv } from '../../../core/config/app-env';
import { ToastService } from '../../../shared/services/toast.service';

interface GoldRateRow {
  id: string;
  rateDate: string;
  rate24k: number;
  rate22k: number;
  rate20k: number;
  rate18k: number;
  source: string;
}

@Component({
  selector: 'app-admin-gold-rates',
  standalone: true,
  imports: [CommonModule, FormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="p-6 space-y-6 bg-gray-50 min-h-screen font-sans">
      <div>
        <button type="button" (click)="goBack()" class="text-xs font-semibold text-gray-600 hover:text-gray-900 mb-2 cursor-pointer">
          ← Back to Admin Console
        </button>
        <h1 class="text-2xl font-bold text-gray-900">Daily Gold Rates Management</h1>
        <p class="text-sm text-gray-600">Publish and track 24K, 22K, 20K &amp; 18K per-gram gold rates for loan appraisal &amp; LTV limits</p>
      </div>

      <!-- Publish Today's Rate Card -->
      <div class="bg-white border border-amber-200 rounded-xl p-6 grid grid-cols-1 sm:grid-cols-6 gap-3 items-end text-xs">
        <div>
          <label class="font-semibold text-gray-700 block mb-1">24K Rate (₹/g) *</label>
          <input type="number" [(ngModel)]="form.rate24k" (ngModelChange)="recomputeKarats()" class="w-full px-3 py-2 rounded-lg border border-gray-300 font-bold" />
        </div>
        <div>
          <label class="font-semibold text-gray-700 block mb-1">22K Rate (₹/g) *</label>
          <input type="number" [(ngModel)]="form.rate22k" class="w-full px-3 py-2 rounded-lg border border-gray-300 font-bold" />
        </div>
        <div>
          <label class="font-semibold text-gray-700 block mb-1">20K Rate (₹/g)</label>
          <input type="number" [(ngModel)]="form.rate20k" class="w-full px-3 py-2 rounded-lg border border-gray-300" />
        </div>
        <div>
          <label class="font-semibold text-gray-700 block mb-1">18K Rate (₹/g)</label>
          <input type="number" [(ngModel)]="form.rate18k" class="w-full px-3 py-2 rounded-lg border border-gray-300" />
        </div>
        <div>
          <label class="font-semibold text-gray-700 block mb-1">Market Source</label>
          <select [(ngModel)]="form.source" class="w-full px-3 py-2 rounded-lg border border-gray-300">
            <option value="IBJA">IBJA Benchmark</option>
            <option value="MCX">MCX Spot</option>
            <option value="INTERNAL">Internal Treasury</option>
          </select>
        </div>
        <div>
          <button type="button" (click)="publishRate()" class="w-full py-2.5 px-4 rounded-lg bg-amber-600 hover:bg-amber-700 text-white font-semibold cursor-pointer">
            Publish Today's Rate
          </button>
        </div>
      </div>

      <!-- Rate History Table -->
      <div class="bg-white border border-gray-200 rounded-xl overflow-hidden">
        <table class="w-full text-left border-collapse text-xs">
          <thead>
            <tr class="border-b border-gray-200 bg-gray-50 text-gray-600 font-semibold">
              <th class="py-3 px-4">Effective Date</th>
              <th class="py-3 px-4">24K (999)</th>
              <th class="py-3 px-4">22K (916)</th>
              <th class="py-3 px-4">20K</th>
              <th class="py-3 px-4">18K (750)</th>
              <th class="py-3 px-4">Benchmark Source</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-gray-100">
            @for (r of rates(); track r.id) {
              <tr>
                <td class="py-3 px-4 font-mono font-semibold text-gray-900">{{ r.rateDate }}</td>
                <td class="py-3 px-4 font-bold text-amber-700">₹{{ r.rate24k.toLocaleString('en-IN') }}/g</td>
                <td class="py-3 px-4 font-bold text-gray-900">₹{{ r.rate22k.toLocaleString('en-IN') }}/g</td>
                <td class="py-3 px-4">₹{{ r.rate20k.toLocaleString('en-IN') }}/g</td>
                <td class="py-3 px-4">₹{{ r.rate18k.toLocaleString('en-IN') }}/g</td>
                <td class="py-3 px-4"><span class="px-2 py-0.5 rounded bg-amber-50 text-amber-800 font-semibold">{{ r.source }}</span></td>
              </tr>
            } @empty {
              <tr>
                <td colspan="6" class="py-8 text-center text-gray-400">No gold rates published yet. Publish your first benchmark above.</td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    </div>
  `,
})
export class AdminGoldRatesComponent implements OnInit {
  private http = inject(HttpClient);
  private router = inject(Router);
  private toast = inject(ToastService);

  readonly rates = signal<GoldRateRow[]>([]);
  form = {
    rate24k: 7650,
    rate22k: 7010,
    rate20k: 6375,
    rate18k: 5738,
    source: 'IBJA',
  };

  private api(path: string): string {
    return `${getAppEnv().apiBaseUrl}${path}`;
  }

  ngOnInit(): void {
    this.loadRates();
  }

  recomputeKarats(): void {
    const r24 = Number(this.form.rate24k || 0);
    this.form.rate22k = Math.round((r24 * 22) / 24);
    this.form.rate20k = Math.round((r24 * 20) / 24);
    this.form.rate18k = Math.round((r24 * 18) / 24);
  }

  loadRates(): void {
    this.http
      .get<any>(this.api(API_ENDPOINTS.GOLD_RATES.BASE))
      .pipe(catchError(() => of(null)))
      .subscribe((res) => {
        const list: any[] = res?.rates ?? res?.items ?? [];
        this.rates.set(
          list.map((r, i) => ({
            id: String(r.id || i),
            rateDate: String(r.rate_date || r.effective_date || r.created_at || '').slice(0, 10),
            rate24k: Number(r.rate_24k_per_gram ?? r.rate24k ?? 0),
            rate22k: Number(r.rate_22k_per_gram ?? r.rate22k ?? 0),
            rate20k: Number(r.rate_20k_per_gram ?? r.rate20k ?? 0),
            rate18k: Number(r.rate_18k_per_gram ?? r.rate18k ?? 0),
            source: String(r.benchmark_source || r.source || 'IBJA'),
          })),
        );
      });
  }

  publishRate(): void {
    this.http
      .post<any>(this.api(API_ENDPOINTS.GOLD_RATES.BASE), {
        rate_24k_per_gram: this.form.rate24k,
        rate_22k_per_gram: this.form.rate22k,
        rate_20k_per_gram: this.form.rate20k,
        rate_18k_per_gram: this.form.rate18k,
        benchmark_source: this.form.source,
      })
      .subscribe({
        next: () => {
          this.toast.success('Gold market rates published');
          this.loadRates();
        },
        error: () => this.toast.error('Failed to publish gold rate'),
      });
  }

  goBack(): void {
    this.router.navigate(['/admin-console']);
  }
}

