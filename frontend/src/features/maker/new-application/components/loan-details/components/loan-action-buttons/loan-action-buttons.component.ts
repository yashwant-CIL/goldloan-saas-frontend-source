import { Component, ChangeDetectionStrategy, output, input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ButtonComponent } from '../../../../../../../shared/components/atomic/buttons/button.component';

@Component({
  selector: 'app-loan-action-buttons',
  standalone: true,
  imports: [CommonModule, ButtonComponent],
  templateUrl: './loan-action-buttons.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LoanActionButtonsComponent {
  disabled = input<boolean>(false);

  saveDraft = output<void>();
  preview = output<void>();
  submitAction = output<void>();
}
