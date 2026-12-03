import { Component, inject, Input } from '@angular/core';
import { DropdownComponent } from '../../../../../shared/components/atomic/dropdowns/dropdown.component';
import { InputboxComponent } from '../../../../../shared/components/atomic/inputbox/inputbox.component';
import { CheckboxComponent } from '../../../../../shared/components/atomic/checkbox/checkbox.component';
import {
  ControlContainer,
  FormBuilder,
  FormGroup,
  FormGroupDirective,
  ReactiveFormsModule,
} from '@angular/forms';

@Component({
  selector: 'app-product-and-request-details',
  standalone: true,
  imports: [DropdownComponent, InputboxComponent, CheckboxComponent, ReactiveFormsModule],
  templateUrl: './product-and-request-details.component.html',
  styleUrl: './product-and-request-details.component.scss',
  viewProviders: [{ provide: ControlContainer, useExisting: FormGroupDirective }],
})
export class ProductAndRequestDetailsComponent {
  @Input() formGroupKey: string = 'loanRequestDetails';
  private controlContainer = inject(ControlContainer, { optional: true, skipSelf: true });
  private fb = inject(FormBuilder);
  private fallbackForm = this.fb.group({
    loanRequestDetails: this.fb.group({
      productType: [''],
      requestedAmount: [''],
      tenurePreference: [''],
      purpose: [''],
      pslApplicable: [false],
    }),
  });

  productTypes = [
    { label: 'Personal Loan', value: 'personal_loan' },
    { label: 'Business Loan', value: 'business_loan' },
    { label: 'Home Loan', value: 'home_loan' },
    { label: 'Vehicle Loan', value: 'vehicle_loan' },
    { label: 'Education Loan', value: 'education_loan' },
    { label: 'Gold Loan', value: 'gold_loan' },
    { label: 'Loan Against Property', value: 'lap' },
    { label: 'Credit Card', value: 'credit_card' },
  ];

  tenureOptions = [
    { label: '3 Months', value: 3 },
    { label: '6 Months', value: 6 },
    { label: '9 Months', value: 9 },
    { label: '12 Months', value: 12 },
    { label: '18 Months', value: 18 },
    { label: '24 Months', value: 24 },
    { label: '36 Months', value: 36 },
    { label: '48 Months', value: 48 },
    { label: '60 Months', value: 60 },
  ];

  purposeOptions = [
    { label: 'Medical Expenses', value: 'medical' },
    { label: 'Education', value: 'education' },
    { label: 'Marriage', value: 'marriage' },
    { label: 'Home Renovation', value: 'home_renovation' },
    { label: 'Business Expansion', value: 'business_expansion' },
    { label: 'Working Capital', value: 'working_capital' },
    { label: 'Vehicle Purchase', value: 'vehicle_purchase' },
    { label: 'Debt Consolidation', value: 'debt_consolidation' },
    { label: 'Travel', value: 'travel' },
    { label: 'Personal Use', value: 'personal_use' },
  ];

  get form(): FormGroup {
    return (this.controlContainer?.control as FormGroup) || this.fallbackForm;
  }

  get loanRequestDetails(): FormGroup {
    return this.form.get(this.formGroupKey) as FormGroup;
  }
}
