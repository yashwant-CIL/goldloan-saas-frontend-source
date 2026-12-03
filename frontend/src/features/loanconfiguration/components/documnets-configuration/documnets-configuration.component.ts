import { ChangeDetectionStrategy, Component, inject, OnInit } from '@angular/core';
import { CardComponent } from '../../../../shared/components/molecules/cards/card.component';
import { CheckboxComponent } from '../../../../shared/components/atomic/checkbox/checkbox.component';
import { DropdownComponent } from '../../../../shared/components/atomic/dropdowns/dropdown.component';
import { ButtonComponent } from '../../../../shared/components/atomic/buttons/button.component';
import { ToggleswitchComponent } from '../../../../shared/components/atomic/toggleswitch/toggleswitch.component';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { LoanWizardStateService, DocumentItem } from '../../services/loan-wizard-state.service';
import { IMAGES } from '../../../../utils/images.constants';

@Component({
  selector: 'app-documnets-configuration',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    CardComponent,
    CheckboxComponent,
    DropdownComponent,
    ButtonComponent,
    ToggleswitchComponent,
  ],
  templateUrl: './documnets-configuration.component.html',
  styleUrl: './documnets-configuration.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DocumnetsConfigurationComponent implements OnInit {
  img = IMAGES;
  private fb = inject(FormBuilder);
  private stateService = inject(LoanWizardStateService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  docsForm!: FormGroup;

  // Section-wise documents for UI mapping and initialization
  sections: Record<string, DocumentItem[]> = {
    identity: [
      { key: 'aadhaar', label: 'Aadhaar Card', required: true, value: true },
      { key: 'pan', label: 'PAN', required: true, value: true },
      { key: 'passport', label: 'Passport', required: false, value: false },
      { key: 'voterId', label: 'Voter ID', required: false, value: false },
    ],
    address: [
      { key: 'utilityBill', label: 'Utility Bill', required: true, value: false },
      { key: 'rentalAgreement', label: 'Rental Agreement', required: false, value: false },
      { key: 'bankStatement', label: 'Bank Statement', required: false, value: false },
    ],
    income: [
      { key: 'salarySlip', label: 'Salary Slips (3 months)', required: true, value: true },
      { key: 'bankStatements', label: 'Bank Statements (6 months)', required: true, value: true },
      { key: 'itr', label: 'ITR (2 years)', required: false, value: false },
    ],
    collateral: [
      { key: 'goldCertificate', label: 'Gold Purity Certificate', required: true, value: true },
      { key: 'purchaseInvoice', label: 'Purchase Invoice', required: true, value: true },
      { key: 'insurancePolicy', label: 'Insurance Policy', required: false, value: false },
    ],
  };

  // Dropdown options
  identityOptions: DocumentItem[] = [
    { key: 'drivingLicense', label: 'Driving License', required: false, value: false },
    { key: 'nationalId', label: 'National ID', required: false, value: false },
  ];

  addressOptions: DocumentItem[] = [
    { key: 'aadhaarLetter', label: 'Aadhaar Letter', required: false, value: false },
    { key: 'rentReceipt', label: 'Rent Receipt', required: false, value: false },
  ];

  incomeOptions: DocumentItem[] = [
    { key: 'bonusSlip', label: 'Bonus Slip', required: false, value: false },
  ];

  collateralOptions: DocumentItem[] = [
    { key: 'mortgageDoc', label: 'Mortgage Document', required: false, value: false },
  ];

  ngOnInit() {
    const savedData = this.stateService.getDocumentsData();
    if (savedData) {
      this.sections = { ...savedData.sections };
      this.initForm();
      this.docsForm.patchValue(savedData.formValue);
    } else {
      this.initForm();
    }
  }

  private initForm() {
    const formGroups: Record<string, FormGroup> = {};
    Object.keys(this.sections).forEach((section) => {
      const controls: Record<string, unknown> = {};
      this.sections[section].forEach((doc) => {
        controls[doc.key] = [doc.value, doc.required ? Validators.requiredTrue : null];
      });
      formGroups[section] = this.fb.group(controls);
    });
    this.docsForm = this.fb.group(formGroups);
  }

  addDocument(section: string, event?: DocumentItem | unknown): void {
    if (!this.isDocumentItem(event)) return;

    const doc = event;

    // prevent duplicate
    if (this.sections[section].some((d) => d.key === doc.key)) return;

    // Update UI state so loop renders it
    this.sections[section] = [...this.sections[section], { ...doc, value: true }];

    // Add control to Reactive Form
    const sectionGroup = this.docsForm.get(section) as FormGroup;
    sectionGroup.addControl(
      doc.key,
      this.fb.control(true, doc.required ? Validators.requiredTrue : null),
    );
  }

  toggleRequired(sectionKey: string, docKey: string, isRequired: boolean): void {
    const section = this.sections[sectionKey];
    const doc = section.find((d) => d.key === docKey);
    if (doc) {
      doc.required = isRequired;

      // Update form control validators dynamically
      const control = this.docsForm.get(sectionKey)?.get(docKey);
      if (control) {
        if (isRequired) {
          control.setValidators(Validators.requiredTrue);
        } else {
          control.clearValidators();
        }
        control.updateValueAndValidity();
      }
    }
  }

  private isDocumentItem(value: unknown): value is DocumentItem {
    return typeof value === 'object' && value !== null && 'key' in value && 'label' in value;
  }

  save(): void {
    if (this.docsForm.invalid) {
      this.docsForm.markAllAsTouched();
      console.warn('Documents form is invalid', this.docsForm.errors);

      // Look for nested group invalidations for console logging context
      Object.keys(this.sections).forEach((sectionKey) => {
        const group = this.docsForm.get(sectionKey) as FormGroup;
        if (group.invalid) {
          Object.keys(group.controls).forEach((key) => {
            if (group.get(key)?.invalid) {
              console.log(`Document missing in ${sectionKey} section:`, key);
            }
          });
        }
      });

      alert('Please check all required documents before saving!');
      return;
    }

    const payload = this.docsForm.value;
    console.log('Form Data:', payload);

    // Save to state
    this.stateService.setDocumentsData({
      sections: this.sections,
      formValue: payload,
    });

    // Navigate to next page
    this.router.navigate(['../penal-charges'], { relativeTo: this.route });
  }
}
