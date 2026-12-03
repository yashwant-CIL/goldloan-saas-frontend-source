import { Component, ChangeDetectionStrategy, input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CardComponent } from '../../../../../../../shared/components/molecules/cards/card.component';
import { IMAGES } from '../../../../../../../utils/images.constants';

@Component({
  selector: 'app-gold-rates',
  standalone: true,
  imports: [CommonModule, CardComponent],
  templateUrl: './gold-rates.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GoldRatesComponent {
  img = IMAGES;
  rates = input.required<{
    rate24k: number;
    rate22k: number;
    rate18k: number;
    trend24k: number; // positive for up, negative for down
    trend22k: number;
    trend18k: number;
    lastUpdated: string;
  }>();
}
