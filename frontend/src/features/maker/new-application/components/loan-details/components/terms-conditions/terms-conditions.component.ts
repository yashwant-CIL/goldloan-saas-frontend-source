import { Component, ChangeDetectionStrategy, model } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CardComponent } from '../../../../../../../shared/components/molecules/cards/card.component';
import { CheckboxComponent } from '../../../../../../../shared/components/atomic/checkbox/checkbox.component';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-terms-conditions',
  standalone: true,
  imports: [CommonModule, CardComponent, CheckboxComponent, FormsModule],
  templateUrl: './terms-conditions.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TermsConditionsComponent {
  accepted = model<boolean>(false);
}
