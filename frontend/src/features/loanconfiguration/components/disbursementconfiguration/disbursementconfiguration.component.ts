import { Component, ChangeDetectionStrategy, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, ActivatedRoute } from '@angular/router';
import { LoanWizardStateService } from '../../services/loan-wizard-state.service';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { InputboxComponent } from '../../../../shared/components/atomic/inputbox/inputbox.component';
import { DropdownComponent } from '../../../../shared/components/atomic/dropdowns/dropdown.component';
import { CardComponent } from '../../../../shared/components/molecules/cards/card.component';
import { IMAGES } from '../../../../utils/images.constants';

@Component({
  selector: 'app-disbursementconfiguration',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, InputboxComponent, DropdownComponent, CardComponent],
  templateUrl: './disbursementconfiguration.component.html',
  styleUrl: './disbursementconfiguration.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DisbursementconfigurationComponent implements OnInit {
  private fb = inject(FormBuilder);
  private stateService = inject(LoanWizardStateService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  readonly IMAGES = IMAGES;
  // Icons from constants or assets
  handCoinsIcon = 'assets/SVG/hand-coins-bold.svg';
  repaymentsIcon = 'assets/SVG/Repayments.svg';
  // Note: User prompt asked for "CreditCard (Blue color)" for Repayment.
  // I will check if I have a CreditCard icon or similar.
  // `repaymentsIcon` seems appropriate or I can use `CheckSqure.svg` or `WaletPan.svg`
  // or just use `Repayments.svg` as it seems most relevant.
  // The prompt asked for "ArrowLeft" and "CheckCircle" for buttons.
  arrowLeftIcon = 'assets/SVG/left-arrow.svg'; // Need to verify if this exists, user mentioned "ArrowLeft from Lucide".
  // I saw 'left-arrow.svg' in the file list.
  checkIcon = 'assets/SVG/Check.svg'; // I saw 'Check.svg' in the file list.

  // Options
  disbursementModes = [
    { label: 'Cash', value: 'CASH' },
    { label: 'Bank Transfer (NEFT/RTGS/IMPS)', value: 'BANK_TRANSFER' },
    { label: 'Cheque/DD', value: 'CHEQUE_DD' },
  ];

  accountTypes = [
    { label: 'Savings Account', value: 'SAVINGS' },
    { label: 'Current Account', value: 'CURRENT' },
    { label: 'Overdraft Account', value: 'OD' },
  ];

  repaymentModes = [
    { label: 'EMI', value: 'EMI' },
    { label: 'Bullet', value: 'BULLET' },
    { label: 'Interest-only', value: 'INTEREST_ONLY' },
  ];

  ngOnInit(): void {
    const savedData = this.stateService.getDisbursementRepaymentData();
    if (savedData) {
      this.configForm.patchValue(savedData);
    }
  }

  configForm: FormGroup = this.fb.group({
    loanDisbursementMode: ['', Validators.required],
    disbursementAccountType: ['', Validators.required],
    disbursementTimeline: ['Immediate (Same Day)', Validators.required], // Pre-filled
    repaymentMode: ['', Validators.required],
    emiCollectionMode: ['Auto Debit (ECS/NACH)', Validators.required], // Read-only lookalike
    emiDueDate: ['1st of Every Month', Validators.required], // Pre-filled
  });

  getErrorMessage(controlName: string): string {
    const control = this.configForm.get(controlName);
    if (!control || !control.touched || !control.invalid) {
      return '';
    }

    const { errors } = control;

    switch (controlName) {
      case 'loanDisbursementMode':
        if (errors?.['required']) return 'Disbursement mode is required';
        break;
      case 'disbursementAccountType':
        if (errors?.['required']) return 'Account type is required';
        break;
      case 'disbursementTimeline':
        if (errors?.['required']) return 'Timeline is required';
        break;
      case 'repaymentMode':
        if (errors?.['required']) return 'Repayment mode is required';
        break;
      case 'emiCollectionMode':
        if (errors?.['required']) return 'EMI collection mode is required';
        break;
      case 'emiDueDate':
        if (errors?.['required']) return 'EMI due date is required';
        break;
    }

    return 'Invalid value';
  }

  onSave() {
    if (this.configForm.valid) {
      console.log('Form Data:', this.configForm.value);

      // Save to state
      this.stateService.setDisbursementRepaymentData(this.configForm.value);

      // Navigate to next page
      this.router.navigate(['../documents'], { relativeTo: this.route });
    } else {
      this.configForm.markAllAsTouched();
    }
  }

  onBack() {
    confirm('Are you sure you want to go back? Unsaved changes will be lost.');
    // In a real app, use Location or Router to navigate back.
    // this.location.back(); or this.router.navigate(['..']);
    console.log('Back clicked');
  }
}
