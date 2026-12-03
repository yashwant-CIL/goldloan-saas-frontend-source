import { Component, ChangeDetectionStrategy, input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CardComponent } from '../../../../../../../shared/components/molecules/cards/card.component';
import { IMAGES } from '../../../../../../../utils/images.constants';

@Component({
  selector: 'app-gold-collateral-summary',
  standalone: true,
  imports: [CommonModule, CardComponent],
  templateUrl: './gold-collateral-summary.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GoldCollateralSummaryComponent {
  img = IMAGES;
  collateral = input.required<{
    weight: string;
    purity: string;
    marketValue: number;
    ltv: string;
    description: string;
  }>();
}
