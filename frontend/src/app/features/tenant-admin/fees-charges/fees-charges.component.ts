import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { catchError, of } from 'rxjs';
import { API_ENDPOINTS } from '../../../core/api/api.config';
import { getAppEnv } from '../../../core/config/app-env';
import { ToastService } from '../../../shared/services/toast.service';

interface FeeChargeItem {
  code: string;
  name: string;
  activityType: string;
  chargeMode: 'PERCENTAGE' | 'FLAT';
  chargeValue: number;
  gstApplicable: boolean;
  gstRate: number;
  status: string;
}

@Component({
  selector: 'app-fees-charges',
  standalone: true,
  imports: [CommonModule, FormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="p-6 space-y-6 bg-gray-50 min-h-screen font-sans">
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <button type="button" (click)="goBack()" class="text-xs font-semibold text-gray-600 hover:text-gray-900 mb-2 cursor-pointer">
            ← Back to Admin Console
          </button>
          <h1 class="text-2xl font-bold text-gray-900">Fees &amp; Charges Configuration</h1>
          <p class="text-sm text-gray-600">Define processing, valuation, late penalty, foreclosure, and auction activity charges</p>
        </div>
      </div>

      <!-- Create Fee Card -->
      <div class="bg-white border border-gray-200 rounded-xl p-5 grid grid-cols-1 sm:grid-cols-6 gap-3 items-end text-xs">
        <div>
          <label class="font-semibold text-gray-700 block mb-1">Fee Code *</label>
          <input type="text" [(ngModel)]="form.code" placeholder="PROC_FEE" class="w-full px-3 py-2 rounded-lg border border-gray-300 font-mono" />
        </div>
        <div class="sm:col-span-2">
          <label class="font-semibold text-gray-700 block mb-1">Fee Name *</label>
          <input type="text" [(ngModel)]="form.name" placeholder="Loan Processing Fee" class="w-full px-3 py-2 rounded-lg border border-gray-300" />
        </div>
        <div>
          <label class="font-semibold text-gray-700 block mb-1">Activity</label>
          <select [(ngModel)]="form.activityType" class="w-full px-3 py-2 rounded-lg border border-gray-300">
            <option value="ORIGINATION">Origination</option>
            <option value="APPRAISAL">Gold Appraisal</option>
            <option value="PRECLOSURE">Preclosure</option>
            <option value="OVERDUE">Late Payment / Penal</option>
            <option value="AUCTION">Auction Notice</option>
          </select>
        </div>
        <div>
          <label class="font-semibold text-gray-700 block mb-1">Value (% / ₹)</label>
          <input type="number" [(ngModel)]="form.chargeValue" class="w-full px-3 py-2 rounded-lg border border-gray-300" />
        </div>
        <div>
          <button type="button" (click)="saveFee()" class="w-full py-2 px-4 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-semibold cursor-pointer">
            + Save Fee
          </button>
        </div>
      </div>

      <!-- Fees Table -->
      <div class="bg-white border border-gray-200 rounded-xl overflow-hidden">
        <table class="w-full text-left border-collapse text-xs">
          <thead>
            <tr class="border-b border-gray-200 bg-gray-50 text-gray-600 font-semibold">
              <th class="py-3 px-4">Code</th>
              <th class="py-3 px-4">Fee Name</th>
              <th class="py-3 px-4">Activity</th>
              <th class="py-3 px-4">Mode</th>
              <th class="py-3 px-4">Value</th>
              <th class="py-3 px-4">GST</th>
              <th class="py-3 px-4">Status</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-gray-100">
            @for (f of fees(); track f.code) {
              <tr>
                <td class="py-3 px-4 font-mono font-bold text-gray-900">{{ f.code }}</td>
                <td class="py-3 px-4 font-medium text-gray-900">{{ f.name }}</td>
                <td class="py-3 px-4 text-gray-600">{{ f.activityType }}</td>
                <td class="py-3 px-4 text-gray-600">{{ f.chargeMode }}</td>
                <td class="py-3 px-4 font-semibold">{{ f.chargeMode === 'PERCENTAGE' ? f.chargeValue + '%' : '₹' + f.chargeValue }}</td>
                <td class="py-3 px-4">{{ f.gstApplicable ? f.gstRate + '%' : 'Exempt' }}</td>
                <td class="py-3 px-4"><span class="px-2 py-0.5 rounded-full bg-green-100 text-green-700 font-semibold">{{ f.status }}</span></td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    </div>
  `,
})
export class FeesChargesComponent implements OnInit {
  private http = inject(HttpClient);
  private router = inject(Router);
  private toast = inject(ToastService);

  readonly fees = signal<FeeChargeItem[]>([]);
  form: FeeChargeItem = {
    code: '',
    name: '',
    activityType: 'ORIGINATION',
    chargeMode: 'PERCENTAGE',
    chargeValue: 1,
    gstApplicable: true,
    gstRate: 18,
    status: 'active',
  };

  private api(path: string): string {
    return `${getAppEnv().apiBaseUrl}${path}`;
  }

  ngOnInit(): void {
    this.loadFees();
  }

  loadFees(): void {
    this.http
      .get<any>(this.api(API_ENDPOINTS.ADMIN_SETUP.FEES_CHARGES))
      .pipe(catchError(() => of(null)))
      .subscribe((res) => {
        const list = res?.fees ?? [];
        if (list.length > 0) this.fees.set(list);
      });
  }

  saveFee(): void {
    if (!this.form.code.trim() || !this.form.name.trim()) return;
    this.http
      .put<any>(this.api(API_ENDPOINTS.ADMIN_SETUP.FEES_CHARGES), this.form)
      .subscribe({
        next: () => {
          this.toast.success('Fee configuration saved');
          this.form.code = '';
          this.form.name = '';
          this.loadFees();
        },
        error: () => this.toast.error('Failed to save fee'),
      });
  }

  goBack(): void {
    this.router.navigate(['/admin-console']);
  }
}

