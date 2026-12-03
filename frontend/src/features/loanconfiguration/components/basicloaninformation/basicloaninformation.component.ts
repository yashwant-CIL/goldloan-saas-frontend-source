import { ChangeDetectionStrategy, Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Router, ActivatedRoute } from '@angular/router';
import { LoanWizardStateService, SlabPayload } from '../../services/loan-wizard-state.service';
import { ToastService } from '../../../../shared/services/toast.service';
import { API_ENDPOINTS } from '../../../../app/core/api/api.config';
import { getAppEnv } from '../../../../app/core/config/app-env';
import {
  ReactiveFormsModule,
  FormBuilder,
  FormGroup,
  Validators,
  FormArray,
  ValidatorFn,
  AbstractControl,
  ValidationErrors,
} from '@angular/forms';
import { InputboxComponent } from '../../../../shared/components/atomic/inputbox/inputbox.component';
import { DropdownComponent } from '../../../../shared/components/atomic/dropdowns/dropdown.component';
import { ToggleswitchComponent } from '../../../../shared/components/atomic/toggleswitch/toggleswitch.component';
import { CardComponent } from '../../../../shared/components/molecules/cards/card.component';
import { IMAGES } from '../../../../utils/images.constants';
import { DateinputComponent } from '../../../../shared/components/atomic/dateinput/dateinput.component';

const dateRangeValidator: ValidatorFn = (control: AbstractControl): ValidationErrors | null => {
  const start = control.get('effectiveDate')?.value;
  const end = control.get('endDate')?.value;
  return start && end && new Date(start) > new Date(end) ? { dateRange: true } : null;
};

const loanAmountValidator: ValidatorFn = (control: AbstractControl): ValidationErrors | null => {
  const min = control.get('minLoanAmount')?.value;
  const max = control.get('maxLoanAmount')?.value;
  return min && max && Number(min) > Number(max) ? { amountRange: true } : null;
};

const tenureRangeValidator: ValidatorFn = (control: AbstractControl): ValidationErrors | null => {
  const min = control.get('minTenure')?.value;
  const max = control.get('maxTenure')?.value;
  return min && max && Number(min) > Number(max) ? { tenureRange: true } : null;
};

interface Slab {
  id: number;
  tenure: string;
  interestRate: string;
}

@Component({
  selector: 'app-basicloaninformation',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    InputboxComponent,
    DropdownComponent,
    ToggleswitchComponent,
    CardComponent,
    DateinputComponent,
  ],
  templateUrl: './basicloaninformation.component.html',
  styleUrl: './basicloaninformation.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BasicloaninformationComponent implements OnInit {
  private fb = inject(FormBuilder);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private http = inject(HttpClient);
  private toast = inject(ToastService);
  private stateService = inject(LoanWizardStateService);

  loanForm!: FormGroup;
  IMAGES = IMAGES;

  loanProductTypes = [
    { label: 'Gold Loan', value: 'gold_loan' },
    { label: 'Home Loan', value: 'home_loan' },
    { label: 'Personal Loan', value: 'personal_loan' },
    { label: 'Vehicle Loan', value: 'vehicle_loan' },
    { label: 'Education Loan', value: 'education_loan' },
    { label: 'Business Loan', value: 'business_loan' },
    { label: 'Microfinance Loan', value: 'microfinance_loan' },
    { label: 'Agriculture Loan', value: 'agriculture_loan' },
  ];
  branches = [
    { label: 'Mumbai Branch', value: 'mumbai' },
    { label: 'Delhi Branch', value: 'delhi' },
    { label: 'Bangalore Branch', value: 'bangalore' },
  ];
  // loanPurposes = [
  //   { label: 'Personal', value: 'personal' },
  //   { label: 'Business', value: 'business' },
  //   { label: 'Education', value: 'education' },
  //   { label: 'Medical Emergency', value: 'medical' },
  //   { label: 'Wedding', value: 'wedding' },
  //   { label: 'Home Renovation', value: 'home_renovation' },
  //   { label: 'Travel', value: 'travel' },
  //   { label: 'Debt Consolidation', value: 'debt_consolidation' },
  //   { label: 'Appliance Purchase', value: 'appliance' },
  // ];
  accountTypes = [
    { label: 'Savings Account', value: 'savings' },
    { label: 'Current Account', value: 'current' },
    { label: 'All Account Types', value: 'all' },
  ];
  applicantTypes = [
    { label: 'Individual', value: 'individual' },
    { label: 'Non-Individual', value: 'non_individual' },
    { label: 'All Applicant Types', value: 'all' },
  ];
  interestRateTypes = [
    { label: 'Fixed', value: 'fixed' },
    { label: 'Floating', value: 'floating' },
  ];
  interestCalculationMethods = [
    { label: 'Daily Reducing', value: 'daily_reducing' },
    { label: 'Monthly Reducing', value: 'monthly_reducing' },
  ];
  interestPostingFrequencies = [
    { label: 'Monthly', value: 'monthly' },
    { label: 'Quarterly', value: 'quarterly' },
  ];
  roiLinkedToOptions = [
    { label: 'Repo Rate', value: 'repo_rate' },
    { label: 'MCLR', value: 'mclr' },
  ];

  loanTypes = [
    { label: 'Secured', value: 'Secured' },
    { label: 'Unsecured', value: 'Unsecured' },
    { label: 'Partially Secured', value: 'Partially Secured' },
  ];

  slabs: Slab[] = [
    { tenure: '3', interestRate: '9.5', id: 1 },
    { tenure: '6', interestRate: '10.0', id: 2 },
  ];

  slabForm!: FormGroup;

  ngOnInit(): void {
    this.initForm();
    this.initSlabForm();
    this.loadTenantBranches();

    const savedData = this.stateService.getBasicInformationData();
    if (savedData) {
      if (savedData.basicInfo) {
        this.basicInfo.patchValue(savedData.basicInfo);
      }
      if (savedData.configuration) {
        this.configuration.patchValue(savedData.configuration);
      }
      if (savedData.slabs && savedData.slabs.length > 0) {
        // Safe mapping to match the Slab interface
        this.slabs = savedData.slabs.map((s: SlabPayload) => ({
          id: s.id,
          tenure: s.tenure,
          interestRate: s.interestRate,
        }));
      }
    }
  }

  private loadTenantBranches(): void {
    this.http.get<Record<string, any>>(`${getAppEnv().apiBaseUrl}${API_ENDPOINTS.BRANCHES.BASE}`).subscribe({
      next: (res) => {
        const list = Array.isArray(res?.['branches'])
          ? res['branches']
          : Array.isArray(res?.['items'])
            ? res['items']
            : [];
        if (list.length > 0) {
          const seen = new Set(this.branches.map((b) => b.label.toLowerCase()));
          const merged = [...this.branches];
          for (const b of list) {
            const label = String(b['branch_name'] || b['branchName'] || b['branch_code'] || '');
            const value = String(b['branch_code'] || b['id'] || label.toLowerCase());
            if (label && !seen.has(label.toLowerCase())) {
              seen.add(label.toLowerCase());
              merged.push({ label, value });
            }
          }
          this.branches = merged;
        }
      },
      error: () => {
        // Retain built-in default options
      },
    });
  }

  private initSlabForm() {
    this.slabForm = this.fb.group({
      tenure: ['', [Validators.required, Validators.min(1)]],
      interestRate: ['', [Validators.required, Validators.min(0), Validators.max(100)]],
    });
  }

  private initForm() {
    this.loanForm = this.fb.group({
      basicInfo: this.fb.group(
        {
          loanType: ['', Validators.required],
          loanSchemeName: ['', Validators.required],
          loanProductCode: ['', Validators.required],
          loanProductType: ['Secured', Validators.required],
          branchApplicability: [[], Validators.required],
          effectiveDate: ['', Validators.required],
          endDate: [''],
          activeStatus: [true],
          linkedAccountType: ['Savings Account', Validators.required],
          allowedApplicantType: ['', Validators.required],
          autoApprovalCriteria: [''],
        },
        { validators: dateRangeValidator },
      ),
      configuration: this.fb.group(
        {
          minLoanAmount: ['', Validators.required],
          maxLoanAmount: ['', Validators.required],
          minTenure: ['', Validators.required],
          maxTenure: ['', Validators.required],
          interestRateType: ['', Validators.required],
          baseInterestRate: ['9.50', Validators.required],
          maxInterestRate: ['15.00', Validators.required],
          roiLinkedTo: [''],
          marginOnBaseRate: ['2.5'],
          calculationMethod: ['', Validators.required],
          postingFrequency: ['', Validators.required],
        },
        { validators: [loanAmountValidator, tenureRangeValidator] },
      ),
    });
  }

  get basicInfo() {
    return this.loanForm.get('basicInfo') as FormGroup;
  }

  get configuration() {
    return this.loanForm.get('configuration') as FormGroup;
  }

  addSlab() {
    if (this.slabForm.invalid) {
      this.slabForm.markAllAsTouched();
      return;
    }

    const tenure = Number(this.slabForm.get('tenure')?.value);
    const interestRate = Number(this.slabForm.get('interestRate')?.value);

    // Validation against global configuration
    const config = this.configuration.value;
    const minTenure = Number(config.minTenure);
    const maxTenure = Number(config.maxTenure);
    const baseInterestRate = Number(config.baseInterestRate);
    const maxInterestRate = Number(config.maxInterestRate);

    if (tenure < minTenure || tenure > maxTenure) {
      this.toast.error(`Tenure must be between ${minTenure} and ${maxTenure} months.`);
      return;
    }

    if (interestRate < baseInterestRate || interestRate > maxInterestRate) {
      this.toast.error(`Interest Rate must be between ${baseInterestRate}% and ${maxInterestRate}%.`);
      return;
    }

    const newSlab: Slab = {
      id: Date.now(),
      tenure: tenure.toString(),
      interestRate: interestRate.toString(),
    };

    this.slabs = [...this.slabs, newSlab];
    this.slabForm.reset();
  }

  editSlab(id: number) {
    console.log('Edit Slab', id);
    const slabToEdit = this.slabs.find((s) => s.id === id);
    if (slabToEdit) {
      this.slabForm.patchValue({
        tenure: slabToEdit.tenure,
        interestRate: slabToEdit.interestRate,
      });
      // Optionally remove it so it can be re-added as updated, or handle update logic separately
      this.deleteSlab(id);
    }
  }

  deleteSlab(id: number) {
    this.slabs = this.slabs.filter((s) => s.id !== id);
  }

  getErrorMessage(groupName: string, controlName: string): string {
    const group = this.loanForm.get(groupName) as FormGroup;
    const control = group?.get(controlName);

    // Special handling for cross-field validation
    if (controlName === 'endDate' && group.hasError('dateRange') && control?.touched) {
      return 'End date must be after effective date';
    }

    if (controlName === 'maxLoanAmount' && group.hasError('amountRange') && control?.touched) {
      return 'Max amount must be greater than min amount';
    }

    if (controlName === 'maxTenure' && group.hasError('tenureRange') && control?.touched) {
      return 'Max tenure must be greater than min tenure';
    }

    if (!control || !control.touched || !control.invalid) {
      return '';
    }

    const { errors } = control;

    switch (controlName) {
      case 'loanType':
        if (errors?.['required']) return 'Loan type is required';
        break;
      case 'loanSchemeName':
        if (errors?.['required']) return 'Scheme name is required';
        break;
      case 'loanProductCode':
        if (errors?.['required']) return 'Loan product code is required';
        break;
      case 'loanProductType':
        if (errors?.['required']) return 'Product type is required';
        break;
      case 'branchApplicability':
        if (errors?.['required']) return 'Select at least one branch';
        break;
      case 'loanPurpose':
        if (errors?.['required']) return 'Loan purpose is required';
        break;
      case 'effectiveDate':
        if (errors?.['required']) return 'Effective date is required';
        break;
      case 'linkedAccountType':
        if (errors?.['required']) return 'Linked account type is required';
        break;
      case 'allowedApplicantType':
        if (errors?.['required']) return 'Applicant type is required';
        break;

      // Configuration Fields
      case 'minLoanAmount':
        if (errors?.['required']) return 'Min loan amount is required';
        if (errors?.['min']) return 'Amount cannot be negative';
        break;
      case 'maxLoanAmount':
        if (errors?.['required']) return 'Max loan amount is required';
        if (errors?.['min']) return 'Amount cannot be negative';
        break;
      case 'minTenure':
        if (errors?.['required']) return 'Min tenure is required';
        if (errors?.['min']) return 'Tenure must be at least 1 month';
        break;
      case 'maxTenure':
        if (errors?.['required']) return 'Max tenure is required';
        break;
      case 'interestRateType':
        if (errors?.['required']) return 'Interest rate type is required';
        break;
      case 'baseInterestRate':
        if (errors?.['required']) return 'Base interest rate is required';
        if (errors?.['min']) return 'Rate cannot be negative';
        if (errors?.['max']) return 'Rate cannot exceed 100%';
        break;
      case 'maxInterestRate':
        if (errors?.['required']) return 'Max interest rate is required';
        if (errors?.['min']) return 'Rate cannot be negative';
        if (errors?.['max']) return 'Rate cannot exceed 100%';
        break;
      case 'calculationMethod':
        if (errors?.['required']) return 'Calculation method is required';
        break;
      case 'postingFrequency':
        if (errors?.['required']) return 'Posting frequency is required';
        break;
    }

    if (errors?.['required']) return 'This field is required';
    if (errors?.['min']) return `Value must be at least ${errors['min'].min}`;
    if (errors?.['max']) return `Value cannot exceed ${errors['max'].max}`;

    return 'Invalid value';
  }

  onSave() {
    if (this.loanForm.valid) {
      console.log('Form Data:', this.loanForm.value);

      // Save data back to the centralized RxJS store
      this.stateService.setBasicInformationData({
        basicInfo: this.loanForm.value.basicInfo,
        configuration: this.loanForm.value.configuration,
        slabs: this.slabs,
      });

      // Navigate to the next page
      this.router.navigate(['../fees-charges'], { relativeTo: this.route });
    } else {
      console.log('Form is Invalid. Finding errors...');

      // Look for errors in 'basicInfo'
      const basicInfoGrp = this.loanForm.get('basicInfo') as FormGroup;
      Object.keys(basicInfoGrp.controls).forEach((key) => {
        const controlErrors = basicInfoGrp.get(key)?.errors;
        if (controlErrors) console.log(`basicInfo -> ${key}:`, controlErrors);
      });

      // Look for errors in 'configuration'
      const configGrp = this.loanForm.get('configuration') as FormGroup;
      Object.keys(configGrp.controls).forEach((key) => {
        const controlErrors = configGrp.get(key)?.errors;
        if (controlErrors) console.log(`configuration -> ${key}:`, controlErrors);
      });

      // Also check cross-field group errors (like end date < effective date)
      if (basicInfoGrp.errors) console.log('basicInfo Group Error:', basicInfoGrp.errors);
      if (configGrp.errors) console.log('configuration Group Error:', configGrp.errors);

      this.loanForm.markAllAsTouched();
    }
  }
}
