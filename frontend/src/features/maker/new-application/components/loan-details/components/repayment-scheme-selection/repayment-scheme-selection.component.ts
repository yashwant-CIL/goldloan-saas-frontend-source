import { Component, ChangeDetectionStrategy, input, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CardComponent } from '../../../../../../../shared/components/molecules/cards/card.component';
import { FormsModule } from '@angular/forms';
import { IMAGES } from '../../../../../../../utils/images.constants';

export interface RepaymentScheme {
  id: number;
  label: string;
  tenureMonths: number;
  interestRate: number; // e.g. 12 for 12%
  principal: number;
  interest: number;
  emi: number;
  balance: number; // Placeholder column from image, though usually 0 after loan logic? Image says "Balance" with a button.
}

@Component({
  selector: 'app-repayment-scheme-selection',
  standalone: true,
  imports: [CommonModule, CardComponent, FormsModule],
  templateUrl: './repayment-scheme-selection.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RepaymentSchemeSelectionComponent {
  img = IMAGES;
  schemes = input.required<RepaymentScheme[]>();
  selectedSchemeId = input.required<number>();
  schemeSelected = output<number>();

  select(id: number) {
    this.schemeSelected.emit(id);
  }
}
