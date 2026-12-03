import { ChangeDetectionStrategy, Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { InputboxComponent } from '../../../../shared/components/atomic/inputbox/inputbox.component';
import { DropdownComponent } from '../../../../shared/components/atomic/dropdowns/dropdown.component';
import { CardComponent } from '../../../../shared/components/molecules/cards/card.component';
import { ToggleswitchComponent } from '../../../../shared/components/atomic/toggleswitch/toggleswitch.component';
import { IMAGES } from '../../../../utils/images.constants';
import { SchemeWizardStateService } from '../../services/scheme-wizard-state.service';
import { ToastService } from '../../../../shared/services/toast.service';

@Component({
  selector: 'app-ltvconfiguration',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    InputboxComponent,
    DropdownComponent,
    CardComponent,
    ToggleswitchComponent,
  ],
  templateUrl: './ltvconfiguration.component.html',
  styleUrl: './ltvconfiguration.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LtvconfigurationComponent implements OnInit {
  readonly IMAGES = IMAGES;
  private fb = inject(FormBuilder);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private stateService = inject(SchemeWizardStateService);
  private toast = inject(ToastService);

  ltvForm!: FormGroup;

  // Dropdown Options
  creditScoreOptions = [
    { label: '600+', value: '600' },
    { label: '650+', value: '650' },
    { label: '700+', value: '700' },
    { label: '750+', value: '750' },
  ];

  riskCategoryOptions = [
    { label: 'Low Risk', value: 'Low Risk' },
    { label: 'Medium Risk', value: 'Medium Risk' },
    { label: 'High Risk', value: 'High Risk' },
  ];

  goldPurityOptions = [
    { label: '18K', value: '18K' },
    { label: '20K', value: '20K' },
    { label: '22K', value: '22K' },
    { label: '24K', value: '24K' },
  ];

  hallmarkOptions = [
    { label: 'Yes', value: 'Yes' },
    { label: 'No', value: 'No' },
  ];

  goldRateSourceOptions = [
    { label: 'IBJA', value: 'IBJA' },
    { label: 'MCX', value: 'MCX' },
    { label: 'Bank feed', value: 'Bank feed' },
    { label: 'Custom spot rate', value: 'Custom spot rate' },
  ];

  valuationSourceOptions = [
    { label: 'Bank Assayer', value: 'Bank Assayer' },
    { label: 'External Appraiser', value: 'External Appraiser' },
    { label: 'API Feed', value: 'API Feed' },
  ];

  rateBasisOptions = [
    { label: 'Live', value: 'Live' },
    { label: 'Average', value: 'Average' },
  ];

  insuranceProviderOptions = [
    { label: 'Tata AIG', value: 'Tata AIG' },
    { label: 'HDFC Ergo', value: 'HDFC Ergo' },
    { label: 'ICICI Lombard', value: 'ICICI Lombard' },
  ];

  ngOnInit(): void {
    this.initForm();
    const saved = this.stateService.getLtvConfigurationData();
    if (saved) {
      this.ltvForm.patchValue(saved);
    }
  }

  private initForm() {
    this.ltvForm = this.fb.group({
      // Risk Parameters
      schemeLtv: [
        '75.00',
        [
          Validators.required,
          Validators.min(0),
          Validators.max(100),
          Validators.pattern(/^\d*\.?\d*$/),
        ],
      ],
      creditScore: [null],
      dti: ['40.00', [Validators.min(0), Validators.max(100), Validators.pattern(/^\d*\.?\d*$/)]],
      riskCategory: ['Low Risk'],

      // Security & Compliance
      goldPurity: [null, Validators.required],
      hallmarkRequired: [null, Validators.required],
      maxOrnament: ['40.00', [Validators.required, Validators.min(1), Validators.pattern(/^\d*$/)]],
      goldRateSource: [null, Validators.required],
      valuationSource: [null, Validators.required],
      rateBasis: [null, Validators.required],
      avgPeriod: ['15.00', [Validators.required, Validators.min(1), Validators.pattern(/^\d*$/)]],
      revaluation: [true, Validators.required],

      // Insurance
      insuranceRequired: [true, Validators.required],
      insurancePremium: [
        '0.20',
        [Validators.min(0), Validators.max(100), Validators.pattern(/^\d*\.?\d*$/)],
      ],
      insuranceProvider: [null],
    });
  }

  getErrorMessage(controlName: string): string {
    const control = this.ltvForm.get(controlName);
    if (!control || !control.touched || !control.invalid) {
      return '';
    }

    const { errors } = control;

    switch (controlName) {
      case 'schemeLtv':
        if (errors?.['required']) return 'Scheme LTV is required';
        if (errors?.['min']) return 'LTV cannot be negative';
        if (errors?.['max']) return 'LTV cannot exceed 100%';
        if (errors?.['pattern']) return 'Enter a valid percentage';
        break;

      case 'dti':
        if (errors?.['min']) return 'DTI cannot be negative';
        if (errors?.['max']) return 'DTI cannot exceed 100%';
        if (errors?.['pattern']) return 'Enter a valid percentage';
        break;

      case 'goldPurity':
        if (errors?.['required']) return 'Please select a gold purity type';
        break;

      case 'hallmarkRequired':
        if (errors?.['required']) return 'Please select if hallmark is required';
        break;

      case 'maxOrnament':
        if (errors?.['required']) return 'Max ornament count is required';
        if (errors?.['min']) return 'At least one ornament must be allowed';
        if (errors?.['pattern']) return 'Enter a valid whole number';
        break;

      case 'goldRateSource':
        if (errors?.['required']) return 'Please select a gold rate source';
        break;

      case 'valuationSource':
        if (errors?.['required']) return 'Please select a valuation source';
        break;

      case 'rateBasis':
        if (errors?.['required']) return 'Please select a rate basis';
        break;

      case 'avgPeriod':
        if (errors?.['required']) return 'Average period is required';
        if (errors?.['min']) return 'Period must be at least 1 day';
        if (errors?.['pattern']) return 'Enter a valid number of days';
        break;

      case 'insurancePremium':
        if (errors?.['min']) return 'Premium cannot be negative';
        if (errors?.['max']) return 'Premium cannot exceed 100%';
        if (errors?.['pattern']) return 'Enter a valid percentage';
        break;

      case 'insuranceRequired':
      case 'revaluation':
        if (errors?.['required']) return 'This selection is required';
        break;
    }

    // Default fallbacks for unhandled cases or specific error types not caught above
    if (errors?.['required']) return 'This field is required';
    if (errors?.['min']) return `Value must be at least ${errors['min'].min}`;
    if (errors?.['max']) return `Value cannot exceed ${errors['max'].max}`;
    if (errors?.['pattern']) return 'Invalid format';

    return 'Invalid value';
  }

  onSave() {
    if (this.ltvForm.valid) {
      this.stateService.setLtvConfigurationData(this.ltvForm.value);
      void this.router.navigate(['../scheme-disbursement-repayment'], { relativeTo: this.route });
    } else {
      this.toast.error('Please complete required LTV configuration fields.');
      this.ltvForm.markAllAsTouched();
    }
  }
}
