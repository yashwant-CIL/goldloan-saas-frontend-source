import { ChangeDetectionStrategy, Component, inject, OnInit } from '@angular/core';
import { CardComponent } from '../../../../shared/components/molecules/cards/card.component';
import { InputboxComponent } from '../../../../shared/components/atomic/inputbox/inputbox.component';
import {
  DropdownComponent,
  DropdownOption,
} from '../../../../shared/components/atomic/dropdowns/dropdown.component';
import { ToggleswitchComponent } from '../../../../shared/components/atomic/toggleswitch/toggleswitch.component';
import { ButtonComponent } from '../../../../shared/components/atomic/buttons/button.component';
import { IMAGES } from '../../../../utils/images.constants';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { LoanWizardStateService } from '../../services/loan-wizard-state.service';

@Component({
  selector: 'app-preclosure-configuration',
  standalone: true,
  imports: [
    CardComponent,
    InputboxComponent,
    CommonModule,
    DropdownComponent,
    ToggleswitchComponent,
    ButtonComponent,
    ReactiveFormsModule,
  ],
  templateUrl: './preclosure-configuration.component.html',
  styleUrl: './preclosure-configuration.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PreclosureConfigurationComponent implements OnInit {
  img = IMAGES;
  private fb = inject(FormBuilder);
  private stateService = inject(LoanWizardStateService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  preclosureForm!: FormGroup;

  APPLY_LOCKIN_BASED_ON_OPTIONS: DropdownOption[] = [
    { label: 'Disbursement Date', value: 'DISBURSEMENT_DATE' },
    { label: 'Sanction Date', value: 'SANCTION_DATE' },
    { label: 'Loan Start Date', value: 'LOAN_START_DATE' },
    { label: 'Agreement Date', value: 'AGREEMENT_DATE' },
    { label: 'First EMI Date', value: 'FIRST_EMI_DATE' },
  ];

  LOCKIN_PERIOD_TYPE_OPTIONS: DropdownOption[] = [
    { label: 'Days', value: 'DAY' },
    { label: 'Weeks', value: 'WEEK' },
    { label: 'Months', value: 'MONTH' },
    { label: 'Years', value: 'YEAR' },
  ];

  CHARGE_TYPE_OPTIONS: DropdownOption[] = [
    { label: 'Percentage', value: 'PERCENTAGE' },
    { label: 'Fixed Amount', value: 'FIXED' },
  ];

  CHARGE_BASED_ON_OPTIONS: DropdownOption[] = [
    { label: 'Principal Outstanding', value: 'PRINCIPAL_OUTSTANDING' },
    { label: 'Original Loan Amount', value: 'ORIGINAL_AMOUNT' },
  ];

  APPROVAL_ROLE_OPTIONS: DropdownOption[] = [
    { label: 'Branch Manager', value: 'BRANCH_MANAGER' },
    { label: 'Regional Manager', value: 'REGIONAL_MANAGER' },
    { label: 'Credit Head', value: 'CREDIT_HEAD' },
  ];

  ADJUSTMENT_RULE_OPTIONS: DropdownOption[] = [
    { label: 'Reduce Tenure', value: 'REDUCE_TENURE' },
    { label: 'Reduce EMI', value: 'REDUCE_EMI' },
  ];

  ngOnInit() {
    this.initForm();

    const savedData = this.stateService.getPreclosureData();
    if (savedData) {
      this.preclosureForm.patchValue(savedData);
    }
  }

  private initForm() {
    this.preclosureForm = this.fb.group({
      basicPolicy: this.fb.group({
        enablePreclosure: [true],
        lockInBasedOn: ['DISBURSEMENT_DATE'],
        lockInType: ['MONTH'],
        lockInValue: ['3'],
        minimumNotice: ['15'],
        allowedOnOverdue: [false],
        remarks: ['Preclosure allowed only after lock-in period expires'],
      }),
      chargeConfig: this.fb.group({
        chargeType: ['PERCENTAGE'],
        chargeBasedOn: ['PRINCIPAL_OUTSTANDING'],
        chargeValue: ['2'],
        minCharge: ['500'],
        maxCharge: ['5000'],
        applyGst: [true],
        gstPercentage: ['18'],
      }),
      waiverSettings: this.fb.group({
        allowWaiver: [true],
        maxWaiverLimit: ['50'],
        approvalRole: ['BRANCH_MANAGER'],
        remarksMandatory: [true],
      }),
      partialPreclosure: this.fb.group({
        allowPartial: [true],
        minPartialPercentage: ['10'],
        adjustmentRule: ['REDUCE_TENURE'],
        partialLimit: ['2'],
      }),
    });
  }

  onSave() {
    if (this.preclosureForm.valid) {
      console.log('Saved Preclosure Config:', this.preclosureForm.value);

      // Save to state
      this.stateService.setPreclosureData(this.preclosureForm.value);

      // Navigate to review page
      // Route is /review-loan-scheme as per app.routes.ts
      this.router.navigate(['/review-loan-scheme']);
    } else {
      this.preclosureForm.markAllAsTouched();
    }
  }

  backTo() {
    console.log('......back to ');
  }
}
