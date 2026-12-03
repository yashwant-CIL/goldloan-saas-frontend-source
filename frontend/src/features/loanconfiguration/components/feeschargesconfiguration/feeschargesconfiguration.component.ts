import { ChangeDetectionStrategy, Component, OnInit, inject } from '@angular/core';
import { ToastService } from '../../../../shared/services/toast.service';
import { CommonModule } from '@angular/common';
import { Router, ActivatedRoute } from '@angular/router';
import { LoanWizardStateService, ChargeItem } from '../../services/loan-wizard-state.service';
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

const chargeRangeValidator: ValidatorFn = (control: AbstractControl): ValidationErrors | null => {
  const min = control.get('minCharge')?.value;
  const max = control.get('maxCharge')?.value;
  return min && max && Number(min) > Number(max) ? { chargeRange: true } : null;
};

@Component({
  selector: 'app-feeschargesconfiguration',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, InputboxComponent, DropdownComponent, CardComponent],
  templateUrl: './feeschargesconfiguration.component.html',
  styleUrl: './feeschargesconfiguration.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FeeschargesconfigurationComponent implements OnInit {
  readonly IMAGES = IMAGES;
  private fb = inject(FormBuilder);
  private toastService = inject(ToastService);
  private stateService = inject(LoanWizardStateService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  feesForm!: FormGroup;
  editingChargeId: number | null = null;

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

  // Table Data
  chargesList: ChargeItem[] = [];

  ngOnInit(): void {
    this.initForm();

    // Load from state
    const savedCharges = this.stateService.getFeesChargesData();
    if (savedCharges && savedCharges.length > 0) {
      this.chargesList = [...savedCharges];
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
    if (this.chargesList.length > 0) {
      console.log('Save & Next Clicked. All Charges:', this.chargesList);

      // Save to state
      this.stateService.setFeesChargesData(this.chargesList);

      // Navigate to next page
      this.router.navigate(['../ltv'], { relativeTo: this.route });
    } else {
      alert('Please save at least one charge before proceeding.');
    }
  }

  onAddMore() {
    if (this.feesForm.valid) {
      const formValue = this.feesForm.value;

      if (this.editingChargeId !== null) {
        // Edit mode
        this.chargesList = this.chargesList.map((charge) => {
          if (charge.id === this.editingChargeId) {
            return {
              ...charge,
              name: formValue.chargesName,
              type: formValue.chargesType,
              basis: formValue.calculationBasis,
              value: formValue.chargeValue,
              range: `₹${formValue.minCharge} - ₹${formValue.maxCharge}`,
              applicability: formValue.applicability,
              waiverMode: formValue.waiverMode,
              waiverType: formValue.waiverType || '-',
              waiverLimit: formValue.waiverLimit || '-',
              gst: formValue.gstApplicable,
            };
          }
          return charge;
        });
        this.editingChargeId = null;
        this.toastService.success('Charge updated successfully');
      } else {
        // Add new mode
        const newCharge = {
          id: this.chargesList.length ? Math.max(...this.chargesList.map((c) => c.id)) + 1 : 1,
          name: formValue.chargesName,
          type: formValue.chargesType,
          basis: formValue.calculationBasis,
          value: formValue.chargeValue,
          range: `₹${formValue.minCharge} - ₹${formValue.maxCharge}`,
          applicability: formValue.applicability,
          waiverMode: formValue.waiverMode,
          waiverType: formValue.waiverType || '-',
          waiverLimit: formValue.waiverLimit || '-',
          gst: formValue.gstApplicable,
        };

        // Add to list by creating a new array to trigger change detection
        this.chargesList = [...this.chargesList, newCharge];
        this.toastService.success('Charge added successfully');
      }

      // Reset form to its initial values
      this.feesForm.reset({
        chargeValue: '1.0',
        waiverLimit: '200',
      });
    } else {
      this.feesForm.markAllAsTouched();
    }
  }

  onEditCharge(charge: ChargeItem) {
    this.editingChargeId = charge.id;
    // Extract min and max from range string (format: '₹250 - ₹500000')
    const rangeParts = charge.range.replace(/₹/g, '').split(' - ');
    const minCharge = rangeParts[0]?.trim();
    const maxCharge = rangeParts[1]?.trim();

    this.feesForm.patchValue({
      chargesName: charge.name,
      chargesType: charge.type,
      calculationBasis: charge.basis,
      chargeValue: charge.value,
      minCharge: minCharge,
      maxCharge: maxCharge,
      applicability: charge.applicability,
      waiverMode: charge.waiverMode,
      waiverType: charge.waiverType !== '-' ? charge.waiverType : null,
      waiverLimit: charge.waiverLimit !== '-' ? charge.waiverLimit : '200',
      gstApplicable: charge.gst,
    });
  }

  onDeleteCharge(charge: ChargeItem) {
    this.toastService.warning('Are you sure you want to delete this charge?', {
      duration: 5000,
      action: {
        label: 'Delete',
        onClick: () => this.confirmDeleteCharge(charge),
      },
    });
  }

  private confirmDeleteCharge(charge: ChargeItem) {
    // Find index to put it back exactly where it was if they undo
    const index = this.chargesList.findIndex((c) => c.id === charge.id);
    if (index > -1) {
      this.chargesList = this.chargesList.filter((c) => c.id !== charge.id);

      this.toastService.success('Charge deleted successfully', {
        action: {
          label: 'Undo',
          onClick: () => {
            // Restore charge
            const newCharges = [...this.chargesList];
            newCharges.splice(index, 0, charge);
            this.chargesList = newCharges;
            this.toastService.info('Charge restored');
          },
        },
      });
    }
  }
}
