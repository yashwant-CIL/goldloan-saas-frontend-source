import { Component, ChangeDetectionStrategy, input, model, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CardComponent } from '../../../../../../../shared/components/molecules/cards/card.component';

import { FormsModule } from '@angular/forms';
import { IMAGES } from '../../../../../../../utils/images.constants';

@Component({
  selector: 'app-loan-amount-input',
  standalone: true,
  imports: [CommonModule, CardComponent, FormsModule],
  templateUrl: './loan-amount-input.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LoanAmountInputComponent {
  maxEligibleAmount = input.required<number>(); // e.g., 206250
  requestedAmount = model.required<number>(); // Two-way binding
  img = IMAGES;

  percentageUsed = computed(() => {
    const req = this.requestedAmount() || 0;
    const max = this.maxEligibleAmount() || 1;
    return Math.min((req / max) * 100, 100);
  });

  // Helper for displaying formatted max amount
  formattedMaxAmount = computed(() => {
    // Create formatter
    return this.maxEligibleAmount().toLocaleString('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    });
  });

  formattedReqAmount(val: number): string {
    return val ? val.toLocaleString('en-IN') : '';
  }

  onAmountChange(val: string) {
    // strip currency symbol and commas
    const numericVal = parseInt(val.replace(/[^0-9]/g, ''), 10) || 0;
    this.requestedAmount.set(numericVal);
  }
}
