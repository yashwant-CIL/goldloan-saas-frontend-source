import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormArray, FormGroup } from '@angular/forms';
import { ReferenceDataService } from '../../../../../core/services/reference-data.service';
import { CardComponent } from '../../../../../shared/components/molecules/cards/card.component';
import { InputboxComponent } from '../../../../../shared/components/atomic/inputbox/inputbox.component';
import { DropdownComponent } from '../../../../../shared/components/atomic/dropdowns/dropdown.component';
import { DateinputComponent } from '../../../../../shared/components/atomic/dateinput/dateinput.component';
import { ToggleswitchComponent } from '../../../../../shared/components/atomic/toggleswitch/toggleswitch.component';
import { TenantRegistrationFormService } from '../../services/tenant-registration-form.service';

@Component({
  selector: 'app-statutory-registrations-step',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    CardComponent,
    InputboxComponent,
    DropdownComponent,
    DateinputComponent,
    ToggleswitchComponent,
  ],
  templateUrl: './statutory-registrations-step.component.html',
  styleUrl: './statutory-registrations-step.component.scss',
})
export class StatutoryRegistrationsStepComponent {
  private formService = inject(TenantRegistrationFormService);
  private refData = inject(ReferenceDataService);

  get registrationsArray(): FormArray {
    return this.formService.registrationsArray;
  }

  get registrationTypeOptions() {
    return this.refData.optionsFor('REGISTRATION_TYPE');
  }
  get issuingAuthorityOptions() {
    return this.refData.optionsFor('ISSUING_AUTHORITY');
  }
  get dataClassificationOptions() {
    return this.refData.optionsFor('DATA_CLASSIFICATION');
  }
  get countryOptions() {
    return this.refData.optionsFor('COUNTRY');
  }
  get stateOptions() {
    return this.refData.optionsFor('INDIA_STATES_UT');
  }

  getFormGroup(index: number): FormGroup {
    return this.registrationsArray.at(index) as FormGroup;
  }

  isRenewalRequired(index: number): boolean {
    return !!this.getFormGroup(index).get('renewal_required_flag')?.value;
  }

  getAttributeValue(index: number): string {
    const attrs = this.getFormGroup(index).get('registration_attributes')?.value as
      Record<string, string> | undefined;
    if (!attrs) return '';
    return (
      attrs['roc_office'] ||
      attrs['regional_office'] ||
      attrs['taxpayer_type'] ||
      attrs['office'] ||
      ''
    );
  }

  setAttributeValue(index: number, val: string): void {
    const type = this.getFormGroup(index).get('registration_type')?.value;
    const key =
      type === 'RBI_COR' ? 'regional_office' : type === 'GSTIN' ? 'taxpayer_type' : 'roc_office';
    this.getFormGroup(index)
      .get('registration_attributes')
      ?.setValue({ [key]: val });
  }

  getAttributeLabel(index: number): string {
    const type = this.getFormGroup(index).get('registration_type')?.value;
    if (type === 'RBI_COR') return 'Regional Office';
    if (type === 'GSTIN') return 'Taxpayer Type / Division';
    return 'RoC Office / Jurisdiction Office';
  }

  addRegistration(type?: string): void {
    const authorityMap: Record<string, { code: string; name: string; classification: string }> = {
      PAN: { code: 'CBDT', name: 'Income Tax Department of India', classification: 'RESTRICTED' },
      CIN: { code: 'MCA', name: 'Ministry of Corporate Affairs', classification: 'PUBLIC' },
      GSTIN: { code: 'GSTN', name: 'Goods & Services Tax Network', classification: 'CONFIDENTIAL' },
      RBI_COR: { code: 'RBI', name: 'Reserve Bank of India', classification: 'PUBLIC' },
      LEI: { code: 'LEIL', name: 'Legal Entity Identifier India Ltd', classification: 'PUBLIC' },
      TAN: { code: 'CBDT', name: 'Income Tax Department of India', classification: 'RESTRICTED' },
    };

    const preset = type ? authorityMap[type] : null;

    this.formService.addRegistration({
      legal_entity_id: null,
      registration_type: type || 'CIN',
      registration_label: '',
      data_classification: preset ? preset.classification : 'PUBLIC',
      registration_number_public: '',
      issuing_authority_code: preset ? preset.code : 'MCA',
      issuing_authority_name: preset ? preset.name : '',
      jurisdiction_country_code: 'IN',
      jurisdiction_state_ut_code: 'MH',
      licence_category: null,
      renewal_required_flag: false,
      renewal_due_date: null,
      is_primary: this.registrationsArray.length === 0,
      registration_attributes: {},
    });
  }

  removeRegistration(index: number): void {
    this.formService.removeRegistration(index);
  }
}
