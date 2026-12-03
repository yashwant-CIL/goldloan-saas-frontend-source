import { Component, ChangeDetectionStrategy, input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CardComponent } from '../../../../../../../shared/components/molecules/cards/card.component';
import { IMAGES } from '../../../../../../../utils/images.constants';

export interface FinalCalculation {
  finalLoanAmount: number;
  tenureSelected: number;
  interestRate: number;
  penalInterestRate: number;
  emiAmount: number;

  totalInterestPayable: number;
  processingFee: number;
  otherCharges: number;
  totalPayable: number;
  disbursementAmount: number;
}

export interface ScheduleItem {
  no: number;
  dueDate: string;
  principal: number;
  interest: number;
  emi: number;
  balance: number;
}

@Component({
  selector: 'app-loan-final-summary',
  standalone: true,
  imports: [CommonModule, CardComponent],
  templateUrl: './loan-final-summary.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LoanFinalSummaryComponent {
  img = IMAGES;
  summary = input.required<FinalCalculation>();
  schedule = input.required<ScheduleItem[]>();
}
