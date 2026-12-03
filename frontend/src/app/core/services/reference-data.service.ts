import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { API_ENDPOINTS } from '../api/api.config';
import { getAppEnv } from '../config/app-env';
import { DropdownOption } from '../../shared/components/atomic/dropdowns/dropdown.component';

export interface SubscriptionPlanDto {
  plan_code: string;
  display_name: string;
  monthly_price_inr: number;
  max_branches: number;
  max_users: number;
  max_monthly_loans: number;
  storage_gb: number;
  features: string[];
}

export interface ReferenceDataResponse {
  ok: boolean;
  categories: Record<string, DropdownOption<any>[]>;
  subscription_plans: SubscriptionPlanDto[];
}

@Injectable({
  providedIn: 'root',
})
export class ReferenceDataService {
  private http = inject(HttpClient);
  private loaded = false;

  readonly isLoading = signal(false);
  readonly categories = signal<Record<string, DropdownOption<any>[]>>({});
  readonly subscriptionPlans = signal<SubscriptionPlanDto[]>([]);

  readonly subscriptionPlanOptions = computed<DropdownOption<string>[]>(() =>
    this.subscriptionPlans().map((p) => ({
      label: `${p.display_name}${p.monthly_price_inr > 0 ? ` (₹${p.monthly_price_inr.toLocaleString('en-IN')}/mo)` : ''}`,
      value: p.plan_code,
    }))
  );

  constructor() {
    this.ensureLoaded();
  }

  ensureLoaded(): void {
    if (this.loaded) return;
    this.loaded = true;
    this.isLoading.set(true);

    const url = `${getAppEnv().apiBaseUrl}${API_ENDPOINTS.TENANTS.REFERENCE_DATA}`;
    this.http.get<ReferenceDataResponse>(url).subscribe({
      next: (res) => {
        this.isLoading.set(false);
        if (res?.categories) {
          this.categories.set(res.categories);
        }
        if (Array.isArray(res?.subscription_plans)) {
          this.subscriptionPlans.set(res.subscription_plans);
        }
      },
      error: () => {
        this.isLoading.set(false);
        this.loaded = false;
      },
    });
  }

  optionsFor<T = string>(categoryCode: string): DropdownOption<T>[] {
    return (this.categories()[categoryCode] ?? []) as DropdownOption<T>[];
  }
}

