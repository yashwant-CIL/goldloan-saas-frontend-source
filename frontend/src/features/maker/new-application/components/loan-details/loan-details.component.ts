import {
  Component,
  ChangeDetectionStrategy,
  signal,
  computed,
  Input,
  OnInit,
  input,
} from '@angular/core';
import { CommonModule } from '@angular/common';

import { CustomerInfoComponent } from './components/customer-info/customer-info.component';
import { LoanAmountInputComponent } from './components/loan-amount-input/loan-amount-input.component';
import { LoanOverviewComponent } from './components/loan-overview/loan-overview.component';
import { GoldCollateralSummaryComponent } from './components/gold-collateral-summary/gold-collateral-summary.component';
import { GoldRatesComponent } from './components/gold-rates/gold-rates.component';
import {
  RepaymentSchemeSelectionComponent,
  RepaymentScheme,
} from './components/repayment-scheme-selection/repayment-scheme-selection.component';
import {
  LoanFinalSummaryComponent,
  FinalCalculation,
  ScheduleItem,
} from './components/loan-final-summary/loan-final-summary.component';
import { TermsConditionsComponent } from './components/terms-conditions/terms-conditions.component';
import { ControlContainer, FormGroup, FormGroupDirective } from '@angular/forms';
// import { LoanActionButtonsComponent } from './components/loan-action-buttons/loan-action-buttons.component';

@Component({
  selector: 'app-loan-details',
  standalone: true,
  imports: [
    CommonModule,
    CustomerInfoComponent,
    LoanAmountInputComponent,
    LoanOverviewComponent,
    GoldCollateralSummaryComponent,
    GoldRatesComponent,
    RepaymentSchemeSelectionComponent,
    LoanFinalSummaryComponent,
    // TermsConditionsComponent,
    // LoanActionButtonsComponent,
  ],
  templateUrl: './loan-details.component.html',
  viewProviders: [{ provide: ControlContainer, useExisting: FormGroupDirective }],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LoanDetailsComponent implements OnInit {
  @Input() group!: FormGroup;
  LoanDetailsForm!: FormGroup;
  // 1. Customer Data (Mock)
  customerInfo = input.required<{
    id: string;
    name: string;
    mobile: string;
    kycStatus: string;
  }>();

  initForm(): FormGroup {
    if (this.group) return this.group as FormGroup;
    else return this.LoanDetailsForm as FormGroup;
  }
  // 2. Loan Input Logic
  maxEligibleAmount = signal(206250);
  requestedAmount = signal(150000);

  ngOnInit(): void {
    this.initForm();
  }
  // 3. Computed Schemes based on Requested Amount
  repaymentSchemes = computed<RepaymentScheme[]>(() => {
    const principal = this.requestedAmount() || 0;
    const rate = 12; // 12% flat for now for simplicity in schemes

    const tenures = [3, 6, 9, 12];
    const schemes = tenures.map((months, index) => {
      const r = rate / 12 / 100;
      // EMI calculation
      const emi = (principal * r * Math.pow(1 + r, months)) / (Math.pow(1 + r, months) - 1);
      const totalInterest = emi * months - principal;

      return {
        id: index + 1,
        label: `EMI-${(index + 1).toString().padStart(2, '0')}`,
        tenureMonths: months,
        interestRate: rate,
        principal: principal,
        interest: totalInterest,
        emi: emi,
        balance: 0,
      };
    });

    // One Time Repayment Scheme (Bullet Repayment for 12 months)
    const oneTimeInterest = principal * (rate / 100);
    const oneTimeScheme: RepaymentScheme = {
      id: 0,
      label: 'One Time',
      tenureMonths: 12,
      interestRate: rate,
      principal: principal,
      interest: oneTimeInterest,
      emi: principal + oneTimeInterest, // Single bullet payment
      balance: 0,
    };

    return [oneTimeScheme, ...schemes];
  });

  selectedSchemeId = signal(2); // Default to 6 months (id 2)

  selectedScheme = computed(() => {
    return (
      this.repaymentSchemes().find((s) => s.id === this.selectedSchemeId()) ||
      this.repaymentSchemes()[0]
    );
  });

  // 4. Loan Overview (Blue Card) - Driven by selected scheme now
  loanOverview = computed(() => {
    const scheme = this.selectedScheme();
    return {
      requestedAmount: scheme.principal,
      emi: scheme.emi,
      tenureMonths: scheme.tenureMonths,
      totalPayable: scheme.principal + scheme.interest,
    };
  });

  // 5. Final Calculation & Summary
  finalCalculation = computed<FinalCalculation>(() => {
    const scheme = this.selectedScheme();
    const procFee = scheme.principal * 0.01; // 1%
    const otherCharges = 500;
    const totalPayable = scheme.principal + scheme.interest;

    return {
      finalLoanAmount: scheme.principal,
      tenureSelected: scheme.tenureMonths,
      interestRate: scheme.interestRate,
      penalInterestRate: 2, // static
      emiAmount: scheme.emi,
      totalInterestPayable: scheme.interest,
      processingFee: procFee,
      otherCharges: otherCharges,
      totalPayable: totalPayable,
      disbursementAmount: scheme.principal - procFee - otherCharges,
    };
  });

  // 6. Schedule (Mock based on selected tenure)
  schedule = computed<ScheduleItem[]>(() => {
    const scheme = this.selectedScheme();
    const items: ScheduleItem[] = [];
    let balance = scheme.principal + scheme.interest; // Simplified declining balance viz for UI

    // Just generating first 3 rows as per UI
    for (let i = 1; i <= 3; i++) {
      // Mock dates
      const date = new Date(2024, 10 + i - 1, 1);
      // Very rough visualization logic, not actual amortization for this view, just to populate table
      const interestPart = scheme.interest / scheme.tenureMonths; // simplistic
      const principalPart = scheme.principal / scheme.tenureMonths;
      balance -= scheme.emi;

      items.push({
        no: i,
        dueDate: date.toLocaleDateString('en-US', {
          month: 'short',
          day: '2-digit',
          year: 'numeric',
        }),
        principal: principalPart,
        interest: interestPart,
        emi: scheme.emi,
        balance: Math.max(0, balance),
      });
    }
    return items;
  });

  // 7. Gold Collateral (Mock)
  collateralSummary = signal({
    weight: '50g',
    purity: '22K',
    marketValue: 275000,
    ltv: '75%',
    description: 'Necklace, Earrings, Bangles',
  });

  // 8. Gold Rates (Mock)
  goldRates = signal({
    rate24k: 6200,
    trend24k: 50,
    rate22k: 5500,
    trend22k: 40,
    rate18k: 4650,
    trend18k: -20,
    lastUpdated: 'Today, 10:30 AM',
  });

  onSchemeSelected(id: number) {
    this.selectedSchemeId.set(id);
    const scheme = this.selectedScheme();
    console.log('......scheme', scheme);
    if (!this.group) return;

    this.group.patchValue({
      selectedScheme: scheme?.label,
      balence: scheme?.balance,
      emi: scheme?.emi,
      id: scheme?.id,
      interest: scheme?.interest,
      interestRate: scheme?.interestRate,
      principal: scheme?.principal,
      tenureMonths: scheme?.tenureMonths,
      totalPayable: scheme?.principal + scheme?.interest,
    });
  }

  // 9. Terms & Actions
  termsAccepted = signal(false);

  onSaveDraft() {
    console.log('Save Draft Clicked');
  }

  onPreview() {
    console.log('Preview Clicked');
  }

  onSubmit() {
    console.log('Submit Clicked');
  }
}
