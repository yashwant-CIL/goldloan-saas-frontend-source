import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormGroup } from '@angular/forms';
import { ReferenceDataService } from '../../../../../core/services/reference-data.service';
import { CardComponent } from '../../../../../shared/components/molecules/cards/card.component';
import { InputboxComponent } from '../../../../../shared/components/atomic/inputbox/inputbox.component';
import { DropdownComponent } from '../../../../../shared/components/atomic/dropdowns/dropdown.component';
import { DateinputComponent } from '../../../../../shared/components/atomic/dateinput/dateinput.component';
import { ToggleswitchComponent } from '../../../../../shared/components/atomic/toggleswitch/toggleswitch.component';
import { UploadinputComponent } from '../../../../../shared/components/atomic/uploadinput/uploadinput.component';
import { TenantRegistrationFormService } from '../../services/tenant-registration-form.service';

@Component({
  selector: 'app-legal-entity-step',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    CardComponent,
    InputboxComponent,
    DropdownComponent,
    DateinputComponent,
    ToggleswitchComponent,
    UploadinputComponent,
  ],
  templateUrl: './legal-entity-step.component.html',
  styleUrl: './legal-entity-step.component.scss',
})
export class LegalEntityStepComponent {
  private formService = inject(TenantRegistrationFormService);
  private refData = inject(ReferenceDataService);

  get form(): FormGroup {
    return this.formService.legalEntityGroup;
  }

  get constitutionOptions() {
    return this.refData.optionsFor('CONSTITUTION_TYPE');
  }
  get companyClassOptions() {
    return this.refData.optionsFor('COMPANY_CLASS');
  }
  get companySubcategoryOptions() {
    return this.refData.optionsFor('COMPANY_SUBCATEGORY');
  }
  get countryOptions() {
    return this.refData.optionsFor('COUNTRY');
  }
  get stateOptions() {
    return this.refData.optionsFor('INDIA_STATES_UT');
  }
  get regulatedEntityTypeOptions() {
    return this.refData.optionsFor('REGULATED_ENTITY_TYPE');
  }
  get nbfcLayerOptions() {
    return this.refData.optionsFor('NBFC_LAYER');
  }
  get listedStatusOptions() {
    return this.refData.optionsFor('LISTED_STATUS');
  }
  get depositTakingOptions() {
    return this.refData.optionsFor<boolean>('DEPOSIT_TAKING');
  }
  get dpdpRoleOptions() {
    return this.refData.optionsFor('DPDP_ROLE');
  }

  get isNbfc(): boolean {
    return this.form.get('regulated_entity_type')?.value === 'NBFC';
  }
}
