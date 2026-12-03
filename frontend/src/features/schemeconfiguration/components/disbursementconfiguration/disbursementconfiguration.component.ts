import { Component, ChangeDetectionStrategy, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { InputboxComponent } from '../../../../shared/components/atomic/inputbox/inputbox.component';
import { DropdownComponent } from '../../../../shared/components/atomic/dropdowns/dropdown.component';
import { CardComponent } from '../../../../shared/components/molecules/cards/card.component';
import { IMAGES } from '../../../../utils/images.constants';
import { SchemeWizardStateService } from '../../services/scheme-wizard-state.service';
import { ToastService } from '../../../../shared/services/toast.service';

@Component({
  selector: 'app-disbursementconfiguration',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, InputboxComponent, DropdownComponent, CardComponent],
  templateUrl: './disbursementconfiguration.component.html',
  styleUrl: './disbursementconfiguration.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DisbursementconfigurationComponent implements OnInit {
  readonly IMAGES = IMAGES;
  handCoinsIcon = 'assets/SVG/hand-coins-bold.svg';
  repaymentsIcon = 'assets/SVG/Repayments.svg';
  arrowLeftIcon = 'assets/SVG/left-arrow.svg';
  checkIcon = 'assets/SVG/Check.svg';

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

  private fb = inject(FormBuilder);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private stateService = inject(SchemeWizardStateService);
  private toast = inject(ToastService);

  configForm: FormGroup = this.fb.group({
    loanDisbursementMode: ['', Validators.required],
    disbursementAccountType: ['', Validators.required],
    disbursementTimeline: ['Immediate (Same Day)', Validators.required],
    repaymentMode: ['', Validators.required],
    emiCollectionMode: ['Auto Debit (ECS/NACH)', Validators.required],
    emiDueDate: ['1st of Every Month', Validators.required],
  });

  ngOnInit(): void {
    const saved = this.stateService.getDisbursementRepaymentData();
    if (saved) {
      this.configForm.patchValue(saved);
    }
  }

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
      this.stateService.setDisbursementRepaymentData(this.configForm.value);
      void this.router.navigate(['../scheme-documents'], { relativeTo: this.route });
    } else {
      this.toast.error('Please fill all required disbursement & repayment fields.');
      this.configForm.markAllAsTouched();
    }
  }

  onBack() {
    void this.router.navigate(['../scheme-ltv'], { relativeTo: this.route });
  }
}
