import { Component, ChangeDetectionStrategy, input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-loan-overview',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './loan-overview.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LoanOverviewComponent {
  overview = input.required<{
    requestedAmount: number;
    emi: number;
    tenureMonths: number;
    totalPayable: number;
  }>();
}
