import { Injectable, signal, computed } from '@angular/core';
// import { } from './onboarding-form-service';

import { FormState, KycData } from './onboarding-model';
export type Mode = 'create' | 'edit' | 'view';
export interface CustomerContext {
  id: string | null | number;
  mode: Mode;
  applicationType: string;
}

const initialState: FormState = {
  customer_onboarding: null,
};

@Injectable({ providedIn: 'root' })
export class CustomerOnboardingFormStateService {
  private readonly state = signal<FormState>(initialState);

  // ───────── SELECTORS ─────────
  readonly kyc = computed(() => this.state().customer_onboarding);

  private _context = signal<CustomerContext>({
    id: null,
    mode: 'create',
    applicationType: '',
  });

  context = this._context.asReadonly();

  setContext(data: CustomerContext) {
    this._context.set(data);
  }

  reset() {
    this._context.set({
      id: null,
      mode: 'create',
      applicationType: '',
    });
  }

  getKyc(): KycData | null {
    return this.state().customer_onboarding!;
  }

  // ───────── MUTATIONS ─────────

  // FULL replace – use only on final submit
  setKyc(data: KycData): void {
    this.state.update((s) => ({
      ...s,
      customer_onboarding: data,
    }));
  }

  patchKyc(partial: Partial<KycData>): void {
    this.state.update((s): FormState => {
      const current = s.customer_onboarding ?? {};

      return {
        ...s,
        customer_onboarding: {
          ...current,
          ...partial,
        },
      };
    });
  }

  clearKyc(): void {
    this.state.set(initialState);
  }
}
