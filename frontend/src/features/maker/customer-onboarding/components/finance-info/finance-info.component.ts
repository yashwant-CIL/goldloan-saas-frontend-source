import { Component, inject, Input, OnInit } from '@angular/core';
import { DropdownComponent } from '../../../../../shared/components/atomic/dropdowns/dropdown.component';
import { InputboxComponent } from '../../../../../shared/components/atomic/inputbox/inputbox.component';
import {
  ControlContainer,
  FormGroup,
  FormGroupDirective,
  ReactiveFormsModule,
  Validators,
  AbstractControl,
  ValidatorFn,
  FormControl,
} from '@angular/forms';
import { CustomValidators } from '../../../../../utils/common-validators.components';

type LoanValue = 1 | 0 | null;

interface FinanceData {
  grossMonthlyIncome?: number | null;
  otherMonthlyIncome?: number | null;
  totalMonthlyIncome?: number | null;
  totalMonthlyExpenses?: number | null;
  existingLoan?: LoanValue;
  existingLoanEMI?: number | null;
  existingLoanDuration?: number | null;
}

@Component({
  selector: 'app-finance-info',
  standalone: true,
  imports: [InputboxComponent, DropdownComponent, ReactiveFormsModule],
  templateUrl: './finance-info.component.html',
  styleUrl: './finance-info.component.scss',
  viewProviders: [{ provide: ControlContainer, useExisting: FormGroupDirective }],
})
export class FinanceInfoComponent implements OnInit {
  // ================= INPUTS =================
  @Input() formGroupKey: string = 'financeInformation';
  @Input() mode: 'create' | 'edit' | 'view' = 'edit';
  @Input() initialData?: FinanceData;

  private controlContainer = inject(ControlContainer, { optional: true, skipSelf: true });

  // ================= FALLBACK FORM =================
  private fallbackForm = new FormGroup({
    financeInformation: new FormGroup({
      grossMonthlyIncome: new FormControl<number | null>(null),
      otherMonthlyIncome: new FormControl<number | null>(null),
      totalMonthlyIncome: new FormControl<number | null>({ value: null, disabled: true }),
      totalMonthlyExpenses: new FormControl<number | null>(null),
      existingLoan: new FormControl<LoanValue>(null),
      existingLoanEMI: new FormControl<number | null>({ value: null, disabled: true }),
      existingLoanDuration: new FormControl<number | null>({ value: null, disabled: true }),
    }),
  });

  // ================= DROPDOWN =================
  existingLoan = [
    { label: 'Yes', value: 1 },
    { label: 'No', value: 0 },
  ];

  // ================= GETTERS =================
  get form(): FormGroup {
    return (this.controlContainer?.control as FormGroup) || this.fallbackForm;
  }

  get financeInformation(): FormGroup {
    return this.form.get(this.formGroupKey) as FormGroup;
  }

  get isViewMode(): boolean {
    return this.mode === 'view';
  }

  // ================= LIFECYCLE =================
  ngOnInit(): void {
    this.patchInitialData();
    this.initializeEditState();
    this.handleViewMode();
  }

  // ================= PATCH =================
  private patchInitialData(): void {
    if (!this.initialData) return;

    this.financeInformation.patchValue({
      grossMonthlyIncome: this.initialData.grossMonthlyIncome ?? null,
      otherMonthlyIncome: this.initialData.otherMonthlyIncome ?? null,
      totalMonthlyIncome: this.initialData.totalMonthlyIncome ?? null,
      totalMonthlyExpenses: this.initialData.totalMonthlyExpenses ?? null,
      existingLoan: this.initialData.existingLoan ?? null,
      existingLoanEMI: this.initialData.existingLoanEMI ?? null,
      existingLoanDuration: this.initialData.existingLoanDuration ?? null,
    });
  }

  // ================= VIEW MODE =================
  private handleViewMode(): void {
    if (this.isViewMode) {
      this.financeInformation.disable({ emitEvent: false });
    }
  }

  // ================= MAIN HANDLER =================
  handleFinanceChange(field: string): void {
    const group = this.financeInformation;
    const existingLoan = group.get('existingLoan')?.value as LoanValue;

    if (field === 'grossMonthlyIncome' || field === 'otherMonthlyIncome') {
      this.calculateTotalIncome(group);
    }

    if (field === 'existingLoan') {
      const isLoan = existingLoan === 1;
      this.toggleField(group, 'existingLoanEMI', isLoan);
      this.toggleField(group, 'existingLoanDuration', isLoan);
    }
  }

  // ================= INITIAL EDIT SUPPORT =================
  private initializeEditState(): void {
    this.handleFinanceChange('grossMonthlyIncome');
    this.handleFinanceChange('otherMonthlyIncome');
    this.handleFinanceChange('existingLoan');
  }

  // ================= FIELD TOGGLE =================
  private toggleField(group: FormGroup, field: string, enable: boolean): void {
    const control = group.get(field);
    if (!control) return;

    if (enable) {
      control.enable({ emitEvent: false });
      control.setValidators([Validators.required, this.noNegative()]);
    } else {
      control.clearValidators();
      control.setValue(null, { emitEvent: false });
      control.disable({ emitEvent: false });
    }

    control.updateValueAndValidity({ emitEvent: false });
  }

  // ================= VALIDATOR =================
  private noNegative(): ValidatorFn {
    return (control: AbstractControl) => {
      if (control.value == null) return null;
      return Number(control.value) < 0 ? { negative: true } : null;
    };
  }

  // ================= ERROR =================
  labels = {
    grossMonthlyIncome: 'Gross Monthly Income',
    otherMonthlyIncome: 'Other Monthly Income',
    totalMonthlyIncome: 'Total Monthly Income',
    totalMonthlyExpenses: 'Total Monthly Expenses',
    existingLoan: 'Existing Loan',
    existingLoanEMI: 'Existing Loan EMI',
    existingLoanDuration: 'Existing Loan Duration',
  };

  getError(controlName: string): string | boolean {
    const label = this.labels[controlName as keyof typeof this.labels] ?? controlName;
    return CustomValidators.getError(this.financeInformation.get(controlName), label);
  }

  // ================= CALCULATION =================
  private calculateTotalIncome(group: FormGroup): void {
    const gross = Number(group.get('grossMonthlyIncome')?.value ?? 0);
    const other = Number(group.get('otherMonthlyIncome')?.value ?? 0);
    const total = gross + other;

    const totalControl = group.get('totalMonthlyIncome');

    totalControl?.setValue(total, { emitEvent: false });

    if (total < 0) {
      totalControl?.setErrors({ negative: true });
    } else {
      totalControl?.setErrors(null);
    }

    totalControl?.markAsTouched({ onlySelf: true });
  }
}
