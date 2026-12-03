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
  selector: 'app-contacts-step',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    CardComponent,
    InputboxComponent,
    DropdownComponent,
    ToggleswitchComponent,
  ],
  templateUrl: './contacts-step.component.html',
  styleUrl: './contacts-step.component.scss',
})
export class ContactsStepComponent {
  private formService = inject(TenantRegistrationFormService);
  private refData = inject(ReferenceDataService);

  get contactsArray(): FormArray {
    return this.formService.contactsArray;
  }

  get contactTypeOptions() {
    return this.refData.optionsFor('CONTACT_TYPE');
  }
  get contactKindOptions() {
    return this.refData.optionsFor('CONTACT_KIND');
  }
  get dataClassificationOptions() {
    return this.refData.optionsFor('DATA_CLASSIFICATION');
  }
  get preferredChannelOptions() {
    return this.refData.optionsFor('PREFERRED_CHANNEL');
  }
  get publicationBasisOptions() {
    return this.refData.optionsFor('PUBLICATION_BASIS');
  }
  get languageOptions() {
    return this.refData.optionsFor('LANGUAGE');
  }

  getFormGroup(index: number): FormGroup {
    return this.contactsArray.at(index) as FormGroup;
  }

  isNamedPerson(index: number): boolean {
    return this.getFormGroup(index).get('contact_kind')?.value === 'NAMED_PERSON';
  }

  setPrimary(selectedIndex: number): void {
    this.formService.setPrimaryContact(selectedIndex);
  }

  addContact(type?: string): void {
    this.formService.addContact({
      contact_type: type || 'NODAL_OFFICER',
      contact_kind: 'NAMED_PERSON',
      contact_display_name: '',
      designation: '',
      department: '',
      data_classification: 'PUBLIC',
      email_public: '',
      mobile_public_e164: '',
      employee_reference_id: '',
      preferred_channel: 'EMAIL',
      preferred_language_tag: 'en-IN',
      is_primary: this.contactsArray.length === 0,
      public_display_flag: false,
      publication_basis: 'NOT_PUBLIC',
    });
  }

  removeContact(index: number): void {
    this.formService.removeContact(index);
  }
}
