import { Component, Input, OnInit, inject } from '@angular/core';
import {
  ControlContainer,
  FormGroup,
  FormGroupDirective,
  ReactiveFormsModule,
  FormControl,
  Validators,
} from '@angular/forms';
import { DropdownComponent } from '../../../../shared/components/atomic/dropdowns/dropdown.component';
import { InputboxComponent } from '../../../../shared/components/atomic/inputbox/inputbox.component';

export interface LoanTypeData {
  productType?: string | null;
  loanPurpose?: string | null;
  loanAmount?: number | null;
  tenure?: string | null;
  branch?: string | null;
}

@Component({
  selector: 'app-loan-type',
  standalone: true,
  imports: [ReactiveFormsModule, DropdownComponent, InputboxComponent],
  templateUrl: './loan-type.component.html',
  viewProviders: [{ provide: ControlContainer, useExisting: FormGroupDirective }],
})
export class LoanTypeComponent implements OnInit {
  // ================= INPUTS =================
  @Input() formGroupKey: string = 'loanType';
  @Input() group!: FormGroup;
  @Input() mode: 'create' | 'edit' | 'view' = 'create';
  @Input() initialData?: LoanTypeData;

  private controlContainer = inject(ControlContainer, { optional: true, skipSelf: true });

  // ================= FALLBACK =================
  private fallbackForm = new FormGroup({
    loanType: new FormGroup({
      productType: new FormControl(null, Validators.required),
      loanPurpose: new FormControl(null, Validators.required),
      loanAmount: new FormControl(null, [Validators.required, Validators.min(1000)]),
      tenure: new FormControl(null, Validators.required),
      branch: new FormControl(null, Validators.required),
    }),
  });

  // ================= DROPDOWNS =================
  productTypeOptions = [
    { label: 'Gold Loan', value: 'Gold Loan' },
    { label: 'Personal Loan', value: 'Personal Loan' },
    { label: 'Home Loan', value: 'Home Loan' },
  ];

  purposeOptions = [
    { label: 'Medical Emergency', value: 'Medical Emergency' },
    { label: 'Education', value: 'Education' },
    { label: 'Business', value: 'Business' },
    { label: 'Personal Use', value: 'Personal Use' },
  ];

  tenureOptions = [
    { label: '6 months', value: '6 months' },
    { label: '12 months', value: '12 months' },
    { label: '24 months', value: '24 months' },
    { label: '36 months', value: '36 months' },
  ];

  // ================= GETTERS =================
  get form(): FormGroup {
    return (this.controlContainer?.control as FormGroup) || this.fallbackForm;
  }

  get loanTypeGroup(): FormGroup {
    if (this.group) return this.group;

    if (this.formGroupKey && this.form.contains(this.formGroupKey)) {
      return this.form.get(this.formGroupKey) as FormGroup;
    }
    return this.fallbackForm.get('loanType') as FormGroup;
  }

  get isViewMode(): boolean {
    return this.mode === 'view';
  }

  // ================= INIT =================
  ngOnInit(): void {
    this.patchInitialData();
    this.handleViewMode();
  }

  // ================= PATCH =================
  private patchInitialData(): void {
    if (!this.initialData) return;

    this.loanTypeGroup.patchValue({
      productType: this.initialData.productType ?? null,
      loanPurpose: this.initialData.loanPurpose ?? null,
      loanAmount: this.initialData.loanAmount ?? null,
      tenure: this.initialData.tenure ?? null,
      branch: this.initialData.branch ?? null,
    });
  }

  // ================= MODE =================
  private handleViewMode(): void {
    if (this.isViewMode) {
      this.loanTypeGroup.disable({ emitEvent: false });
    }
  }
}
