import { ChangeDetectionStrategy, Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import {
  ReactiveFormsModule,
  FormBuilder,
  FormGroup,
  Validators,
  ValidatorFn,
  AbstractControl,
  ValidationErrors,
} from '@angular/forms';
import { InputboxComponent } from '../../../../shared/components/atomic/inputbox/inputbox.component';
import { DropdownComponent } from '../../../../shared/components/atomic/dropdowns/dropdown.component';
import { CardComponent } from '../../../../shared/components/molecules/cards/card.component';
import { IMAGES } from '../../../../utils/images.constants';
import { SchemeWizardStateService } from '../../services/scheme-wizard-state.service';
import { ToastService } from '../../../../shared/services/toast.service';

const chargeRangeValidator: ValidatorFn = (control: AbstractControl): ValidationErrors | null => {
  const min = control.get('minCharge')?.value;
  const max = control.get('maxCharge')?.value;
  return min && max && Number(min) > Number(max) ? { chargeRange: true } : null;
};

@Component({
  selector: 'app-feeschargesconfiguration',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, InputboxComponent, DropdownComponent, CardComponent],
  templateUrl: './schemefeeschargesconfiguration.component.html',
  styleUrl: './schemefeeschargesconfiguration.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SchemeFeeschargesconfigurationComponent implements OnInit {
  readonly IMAGES = IMAGES;
  private fb = inject(FormBuilder);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private stateService = inject(SchemeWizardStateService);
  private toast = inject(ToastService);

  feesForm!: FormGroup;

  // Dropdown Options
  chargeTypes = [
    { label: 'Amount-Dependent', value: 'Amount-Dependent' },
    { label: 'Amount-Independent', value: 'Amount-Independent' },
  ];

  calcBasisOptions = [
    { label: 'Fixed Amount', value: 'Fixed Amount' },
    { label: '% of Loan Amount', value: '% of Loan Amount' },
    { label: '% of Outstanding Principal', value: '% of Outstanding Principal' },
  ];

  applicabilityOptions = [
    { label: 'New Loan', value: 'New Loan' },
    { label: 'Renewal', value: 'Renewal' },
    { label: 'Both', value: 'Both' },
  ];

  waiverModeOptions = [
    { label: 'Yes', value: 'Yes' },
    { label: 'No', value: 'No' },
  ];

  waiverTypeOptions = [
    { label: 'Numeric', value: 'Numeric' },
    { label: 'Percentage', value: 'Percentage' },
  ];

  gstOptions = [
    { label: 'Yes', value: 'Yes' },
    { label: 'No', value: 'No' },
  ];

  // Dummy Table Data
  chargesList = [
    {
      id: 1,
      name: 'Charges Name',
      type: 'Amount-Dependent',
      basis: 'Fixed Amount',
      value: '₹1,500',
      range: '₹7,624-₹8,624',
      applicability: 'Renewal',
      waiverMode: 'Yes',
      waiverType: 'Percentage',
      waiverLimit: '2%',
      gst: 'Yes',
    },
    {
      id: 2,
      name: 'Maintenance Fee',
      type: 'Amount-Independent',
      basis: '% of Loan Amount',
      value: '2%',
      range: '₹700-₹1,000',
      applicability: 'New Loan',
      waiverMode: 'No',
      waiverType: 'Numeric',
      waiverLimit: '₹1,500',
      gst: 'No',
    },
    {
      id: 3,
      name: 'Service Charge',
      type: 'Amount-Dependent',
      basis: 'Fixed Amount',
      value: '₹500',
      range: '₹0-₹1,000',
      applicability: 'Both',
      waiverMode: 'Yes',
      waiverType: 'Percentage',
      waiverLimit: '2%',
      gst: 'Yes',
    },
  ];

  ngOnInit(): void {
    this.initForm();
    const saved = this.stateService.getFeesChargesData();
    if (saved && saved.length > 0) {
      this.chargesList = [...saved];
    }
  }

  private initForm() {
    this.feesForm = this.fb.group(
      {
        chargesName: ['', Validators.required],
        chargesType: [null, Validators.required],
        calculationBasis: [null, Validators.required],
        chargeValue: ['1.0', [Validators.required, Validators.min(0)]],
        minCharge: ['', [Validators.required, Validators.min(0)]],
        maxCharge: ['', [Validators.required, Validators.min(0)]],
        applicability: [null, Validators.required],
        waiverMode: [null, Validators.required],
        waiverType: [null, Validators.required],
        waiverLimit: ['200', [Validators.required, Validators.min(0)]],
        gstApplicable: [null, Validators.required],
        notes: [''],
      },
      { validators: chargeRangeValidator },
    );

    // Initial State - Disable fields if Waiver Mode is empty or 'No'
    this.toggleWaiverFields(this.feesForm.get('waiverMode')?.value);

    // Subscribe to Waiver Mode changes
    this.feesForm.get('waiverMode')?.valueChanges.subscribe((mode) => {
      this.toggleWaiverFields(mode);
    });

    // Subscribe to Waiver Type changes (optional, if we need to clear limit on change)
    this.feesForm.get('waiverType')?.valueChanges.subscribe(() => {
      this.feesForm.get('waiverLimit')?.updateValueAndValidity();
    });
  }

  private toggleWaiverFields(mode: string) {
    const waiverTypeControl = this.feesForm.get('waiverType');
    const waiverLimitControl = this.feesForm.get('waiverLimit');

    if (mode === 'Yes') {
      waiverTypeControl?.enable();
      waiverLimitControl?.enable();
    } else {
      waiverTypeControl?.disable();
      waiverLimitControl?.disable();
      waiverTypeControl?.reset();
      waiverLimitControl?.reset();
    }
  }

  get waiverLimitIcon(): { left: string; right: string } {
    const type = this.feesForm.get('waiverType')?.value;
    if (type === 'Numeric') return { left: '₹', right: '' };
    if (type === 'Percentage') return { left: '', right: '%' };
    return { left: '', right: '' };
  }

  getErrorMessage(controlName: string): string {
    const control = this.feesForm.get(controlName);

    // Check for cross-field validation error specifically for maxCharge
    if (controlName === 'maxCharge' && this.feesForm.hasError('chargeRange') && control?.touched) {
      return 'Must be > Min Charge';
    }

    if (!control || !control.touched || !control.invalid) {
      return '';
    }

    const { errors } = control;

    switch (controlName) {
      case 'chargesName':
        if (errors?.['required']) return 'Charges name is required';
        break;
      case 'chargesType':
        if (errors?.['required']) return 'Charges type is required';
        break;
      case 'calculationBasis':
        if (errors?.['required']) return 'Calculation basis is required';
        break;
      case 'chargeValue':
        if (errors?.['required']) return 'Charge value is required';
        if (errors?.['min']) return 'Value cannot be negative';
        break;
      case 'minCharge':
        if (errors?.['required']) return 'Min charge is required';
        if (errors?.['min']) return 'Cannot be negative';
        break;
      case 'maxCharge':
        if (errors?.['required']) return 'Max charge is required';
        if (errors?.['min']) return 'Cannot be negative';
        if (this.feesForm.hasError('chargeRange')) return 'Must be > Min Charge';
        break;
      case 'applicability':
        if (errors?.['required']) return 'Applicability is required';
        break;
      case 'waiverMode':
        if (errors?.['required']) return 'Waiver mode is required';
        break;
      case 'waiverType':
        if (errors?.['required']) return 'Waiver type is required';
        break;
      case 'waiverLimit':
        if (errors?.['required']) return 'Waiver limit is required';
        if (errors?.['min']) return 'Cannot be negative';
        break;
      case 'gstApplicable':
        if (errors?.['required']) return 'GST selection is required';
        break;
    }

    return 'Invalid value';
  }

  onSave() {
    if (this.feesForm.valid) {
      this.onAddMore();
    }
    if (this.chargesList.length === 0) {
      this.toast.error('Please add at least one charge before saving.');
      this.feesForm.markAllAsTouched();
      return;
    }
    this.stateService.setFeesChargesData(this.chargesList);
    this.toast.success('Scheme charges saved.');
    void this.router.navigate(['../scheme-ltv'], { relativeTo: this.route });
  }

  onAddMore() {
    if (this.feesForm.invalid) {
      this.feesForm.markAllAsTouched();
      return;
    }
    const f = this.feesForm.getRawValue();
    this.chargesList = [
      ...this.chargesList,
      {
        id: Date.now(),
        name: f.chargesName,
        type: f.chargesType,
        basis: f.calculationBasis,
        value: String(f.chargeValue),
        range: `₹${f.minCharge} - ₹${f.maxCharge}`,
        applicability: f.applicability,
        waiverMode: f.waiverMode,
        waiverType: f.waiverType || '-',
        waiverLimit: f.waiverLimit || '-',
        gst: f.gstApplicable,
      },
    ];
    this.toast.success('Charge added to scheme.');
    this.feesForm.reset({ chargeValue: '1.0', waiverLimit: '200' });
  }
}
