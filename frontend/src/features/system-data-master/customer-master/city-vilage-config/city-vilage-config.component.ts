import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { IMAGES } from '../../../../utils/images.constants';
import { Router } from '@angular/router';
import { IconComponent } from '../../../../shared/components/atomic/icon/icon.component';
import { CardComponent } from '../../../../shared/components/molecules/cards/card.component';

@Component({
  standalone: true,
  selector: 'app-city-vilage-config',
  imports: [IconComponent, CardComponent],
  templateUrl: './city-vilage-config.component.html',
  styleUrl: './city-vilage-config.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CityVilageConfigComponent {
  private router = inject(Router);
  img = IMAGES;

  addNewCityVilage(): void {
    this.router.navigate(['/maintenance/customer-master/city-village-config/add-city-village']);
  }
}
