import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

// Interface for Registration Form Data
export interface RegistrationData {
  name: string;
  mobile: string;
  email: string;
  password: string;
}

// Interface for overall form state (supports multiple forms)
export interface FormState {
  registration: RegistrationData | null;
  // Add more form types as needed:
  // kyc: KycData | null;
  // bankDetails: BankData | null;
}

const initialState: FormState = {
  registration: null,
};

@Injectable({
  providedIn: 'root',
})
export class FormDataService {
  // Single state object holding all form data
  private formState = new BehaviorSubject<FormState>(initialState);

  // Observable for reactive access
  formState$: Observable<FormState> = this.formState.asObservable();

  // ─────────────────────────────────────────────────────────────
  // REGISTRATION FORM METHODS
  // ─────────────────────────────────────────────────────────────

  /**
   * Set registration form data
   */
  setRegistration(data: RegistrationData): void {
    const current = this.formState.getValue();
    this.formState.next({
      ...current,
      registration: data,
    });
  }

  /**
   * Get registration form data (snapshot)
   */
  getRegistration(): RegistrationData | null {
    return this.formState.getValue().registration;
  }

  /**
   * Get registration form data as observable (reactive)
   */
  getRegistration$(): Observable<RegistrationData | null> {
    return new Observable((subscriber) => {
      this.formState$.subscribe((state) => {
        subscriber.next(state.registration);
      });
    });
  }

  /**
   * Clear registration form data
   */
  clearRegistration(): void {
    const current = this.formState.getValue();
    this.formState.next({
      ...current,
      registration: null,
    });
  }

  // ─────────────────────────────────────────────────────────────
  // GLOBAL METHODS
  // ─────────────────────────────────────────────────────────────

  /**
   * Clear all form data
   */
  clearAll(): void {
    this.formState.next(initialState);
  }

  /**
   * Get entire form state (snapshot)
   */
  getFormState(): FormState {
    return this.formState.getValue();
  }
}
