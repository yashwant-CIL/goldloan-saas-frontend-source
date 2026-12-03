import { CommonModule } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';
import { ReferenceDataService } from '../../../../../core/services/reference-data.service';
import { DateinputComponent } from '../../../../../shared/components/atomic/dateinput/dateinput.component';
import { DropdownComponent } from '../../../../../shared/components/atomic/dropdowns/dropdown.component';
import { InputboxComponent } from '../../../../../shared/components/atomic/inputbox/inputbox.component';
import { CardComponent } from '../../../../../shared/components/molecules/cards/card.component';
import { TenantRegistrationApiService } from '../../services/tenant-registration-api.service';
import { TenantRegistrationFormService } from '../../services/tenant-registration-form.service';

@Component({
  selector: 'app-tenant-profile-step',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    CardComponent,
    InputboxComponent,
    DropdownComponent,
    DateinputComponent,
  ],
  templateUrl: './tenant-profile-step.component.html',
  styleUrl: './tenant-profile-step.component.scss',
})
export class TenantProfileStepComponent {
  private formService = inject(TenantRegistrationFormService);
  private apiService = inject(TenantRegistrationApiService);
  private refData = inject(ReferenceDataService);

  readonly checkingAvailability = signal(false);
  readonly availabilityResult = signal<{
    tenant_key_available: boolean;
    tenant_code_available: boolean;
    checkedKey: string;
    checkedCode: string;
  } | null>(null);

  get form(): FormGroup {
    return this.formService.tenantGroup;
  }

  get categoryOptions() {
    return this.refData.optionsFor('TENANT_CATEGORY');
  }
  get deploymentOptions() {
    return this.refData.optionsFor('DEPLOYMENT_MODEL');
  }
  get environmentOptions() {
    return this.refData.optionsFor('ENVIRONMENT_CLASS');
  }
  get countryOptions() {
    return this.refData.optionsFor('COUNTRY');
  }
  get currencyOptions() {
    return this.refData.optionsFor('CURRENCY');
  }
  get languageOptions() {
    return this.refData.optionsFor('LANGUAGE');
  }
  get timezoneOptions() {
    return this.refData.optionsFor('TIMEZONE');
  }
  get planOptions() {
    return this.refData.subscriptionPlanOptions();
  }
  get riskTierOptions() {
    return this.refData.optionsFor('RISK_TIER');
  }

  checkAvailability(): void {
    const displayName = String(this.form.get('display_name')?.value || '').trim();
    const shortName = String(this.form.get('short_name')?.value || '').trim();
    const raw = shortName || displayName;
    if (!raw) return;

    const tenantKey = raw
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '_')
      .replace(/^_+|_+$/g, '')
      .slice(0, 48);
    const tenantCode = raw
      .toUpperCase()
      .replace(/[^A-Z0-9]+/g, '_')
      .replace(/^_+|_+$/g, '')
      .slice(0, 24);

    this.checkingAvailability.set(true);
    this.apiService.validateTenantName(tenantKey, tenantCode).subscribe({
      next: (res) => {
        this.checkingAvailability.set(false);
        this.availabilityResult.set({
          tenant_key_available: res.tenant_key_available,
          tenant_code_available: res.tenant_code_available,
          checkedKey: tenantKey,
          checkedCode: tenantCode,
        });
      },
      error: () => {
        this.checkingAvailability.set(false);
      },
    });
  }
}
