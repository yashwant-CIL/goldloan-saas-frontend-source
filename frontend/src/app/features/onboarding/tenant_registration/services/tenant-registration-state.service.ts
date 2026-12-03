import { computed, inject, Injectable, signal } from '@angular/core';
import { Router } from '@angular/router';
import { ToastService } from '../../../../shared/services/toast.service';
import { TENANT_REGISTRATION_STEPS } from '../models/tenant-registration.constants';
import {
  TenantAddressItem,
  TenantContactItem,
  TenantRegistrationItem,
} from '../models/tenant-registration.model';
import { TenantRegistrationApiService } from './tenant-registration-api.service';
import { TenantRegistrationFormService } from './tenant-registration-form.service';

const DRAFT_STORAGE_KEY = 'mulyank_tenant_registration_draft_v1';
const LAST_REG_ID_KEY = 'mulyank_last_registration_id';

@Injectable({
  providedIn: 'root',
})
export class TenantRegistrationStateService {
  private formService = inject(TenantRegistrationFormService);
  private apiService = inject(TenantRegistrationApiService);
  private toastService = inject(ToastService);
  private router = inject(Router);

  readonly steps = TENANT_REGISTRATION_STEPS;
  readonly currentStepIndex = signal<number>(0);
  readonly isSubmitting = signal<boolean>(false);
  readonly isSubmitted = signal<boolean>(false);
  readonly lastRegistrationId = signal<string | null>(
    typeof localStorage !== 'undefined' ? localStorage.getItem(LAST_REG_ID_KEY) : null
  );
  readonly draftSavedTimestamp = signal<string | null>(null);

  readonly currentStepMeta = computed(() => {
    return this.steps[this.currentStepIndex()];
  });

  readonly isFirstStep = computed(() => this.currentStepIndex() === 0);
  readonly isLastStep = computed(() => this.currentStepIndex() === this.steps.length - 1);

  constructor() {
    this.restoreDraftIfAvailable();
  }

  goToStep(index: number): void {
    if (index >= 0 && index < this.steps.length) {
      this.currentStepIndex.set(index);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  nextStep(): void {
    if (this.currentStepIndex() < this.steps.length - 1) {
      this.goToStep(this.currentStepIndex() + 1);
    }
  }

  prevStep(): void {
    if (this.currentStepIndex() > 0) {
      this.goToStep(this.currentStepIndex() - 1);
    }
  }

  isStepValid(stepIndex: number): boolean {
    switch (stepIndex) {
      case 0:
        return this.formService.tenantGroup.valid;
      case 1:
        return this.formService.legalEntityGroup.valid;
      case 2:
        return (
          this.formService.registrationsArray.valid &&
          this.formService.registrationsArray.length > 0
        );
      case 3:
        return this.formService.addressesArray.valid && this.formService.addressesArray.length > 0;
      case 4:
        return this.formService.contactsArray.valid && this.formService.contactsArray.length > 0;
      case 5:
        return this.formService.credentialsGroup.valid;
      case 6:
        return this.formService.form.valid;
      default:
        return false;
    }
  }

  saveDraft(): boolean {
    try {
      const payload = this.formService.getRawPayload();
      localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(payload));
      const timestamp = new Date().toLocaleTimeString('en-IN', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      });
      this.draftSavedTimestamp.set(timestamp);
      return true;
    } catch {
      return false;
    }
  }

  restoreDraftIfAvailable(): boolean {
    try {
      const raw = localStorage.getItem(DRAFT_STORAGE_KEY);
      if (!raw) return false;
      const data = JSON.parse(raw);
      if (data && data.tenant && data.legalEntity) {
        this.formService.tenantGroup.patchValue(data.tenant);
        this.formService.legalEntityGroup.patchValue(data.legalEntity);

        if (Array.isArray(data.registrations) && data.registrations.length > 0) {
          this.formService.registrationsArray.clear();
          data.registrations.forEach((reg: Partial<TenantRegistrationItem>) => {
            this.formService.addRegistration(reg);
          });
        }

        if (Array.isArray(data.addresses) && data.addresses.length > 0) {
          this.formService.addressesArray.clear();
          data.addresses.forEach((addr: Partial<TenantAddressItem>) => {
            this.formService.addAddress(addr);
          });
        }

        if (Array.isArray(data.contacts) && data.contacts.length > 0) {
          this.formService.contactsArray.clear();
          data.contacts.forEach((contact: Partial<TenantContactItem>) => {
            this.formService.addContact(contact);
          });
        }

        if (data.credentials) {
          this.formService.credentialsGroup.patchValue(data.credentials);
        }

        this.draftSavedTimestamp.set('Restored from draft');
        return true;
      }
      return false;
    } catch {
      return false;
    }
  }

  clearDraft(): void {
    localStorage.removeItem(DRAFT_STORAGE_KEY);
    this.draftSavedTimestamp.set(null);
  }

  submitRegistration(): void {
    this.isSubmitting.set(true);
    const payload = this.formService.getFinalPayload();

    this.apiService.registerTenant(payload).subscribe({
      next: (response) => {
        this.isSubmitting.set(false);
        this.isSubmitted.set(true);
        this.clearDraft();

        const regId = String(response?.['registration_id'] || response?.tenant_id || '');
        if (regId) {
          this.lastRegistrationId.set(regId);
          try {
            localStorage.setItem(LAST_REG_ID_KEY, regId);
          } catch {
            // ignore
          }
        }

        this.toastService.success('Tenant Registration Initiated!', {
          description: `Organization "${payload.display_name}" saved (${response.tenant_code || regId}). Complete document upload & verification next.`,
        });

        if (regId) {
          void this.router.navigate(['/register/status', regId]);
        }
      },
      error: () => {
        this.isSubmitting.set(false);
      },
    });
  }
}
