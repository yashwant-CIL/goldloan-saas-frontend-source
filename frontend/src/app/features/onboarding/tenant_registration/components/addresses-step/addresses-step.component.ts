import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormArray, FormGroup } from '@angular/forms';
import { ReferenceDataService } from '../../../../../core/services/reference-data.service';
import { CardComponent } from '../../../../../shared/components/molecules/cards/card.component';
import { InputboxComponent } from '../../../../../shared/components/atomic/inputbox/inputbox.component';
import { DropdownComponent } from '../../../../../shared/components/atomic/dropdowns/dropdown.component';
import { ToggleswitchComponent } from '../../../../../shared/components/atomic/toggleswitch/toggleswitch.component';
import { TenantRegistrationFormService } from '../../services/tenant-registration-form.service';

@Component({
  selector: 'app-addresses-step',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    CardComponent,
    InputboxComponent,
    DropdownComponent,
    ToggleswitchComponent,
  ],
  templateUrl: './addresses-step.component.html',
  styleUrl: './addresses-step.component.scss',
})
export class AddressesStepComponent {
  private formService = inject(TenantRegistrationFormService);
  private refData = inject(ReferenceDataService);

  get addressesArray(): FormArray {
    return this.formService.addressesArray;
  }

  get addressTypeOptions() {
    return this.refData.optionsFor('ADDRESS_TYPE');
  }
  get stateOptions() {
    return this.refData.optionsFor('INDIA_STATES_UT');
  }
  get countryOptions() {
    return this.refData.optionsFor('COUNTRY');
  }
  get geocodeSourceOptions() {
    return this.refData.optionsFor('GEOCODE_SOURCE');
  }

  getFormGroup(index: number): FormGroup {
    return this.addressesArray.at(index) as FormGroup;
  }

  addAddress(type?: string): void {
    const isFirst = this.addressesArray.length === 0;
    this.formService.addAddress({
      address_type: type || 'REGISTERED',
      address_label: '',
      country_code: 'IN',
      state_ut_code: 'MH',
      geocode_source: 'GOOGLE_MAPS',
      geocode_accuracy_metres: null,
      is_primary: isFirst,
      operational_flag: true,
    });
  }

  removeAddress(index: number): void {
    this.formService.removeAddress(index);
  }

  setPrimary(selectedIndex: number): void {
    this.formService.setPrimaryAddress(selectedIndex);
  }
}
