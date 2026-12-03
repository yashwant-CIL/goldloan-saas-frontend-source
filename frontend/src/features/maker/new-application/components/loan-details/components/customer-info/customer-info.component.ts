import { Component, ChangeDetectionStrategy, input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CardComponent } from '../../../../../../../shared/components/molecules/cards/card.component';
import { InputboxComponent } from '../../../../../../../shared/components/atomic/inputbox/inputbox.component';

import { FormsModule } from '@angular/forms';
import { IMAGES } from '../../../../../../../utils/images.constants';

@Component({
  selector: 'app-customer-info',
  standalone: true,
  imports: [CommonModule, CardComponent, InputboxComponent, FormsModule],
  templateUrl: './customer-info.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CustomerInfoComponent {
  img = IMAGES;
  customerData = input.required<{
    id: string;
    name: string;
    mobile: string;
    kycStatus: string;
  }>();
}
