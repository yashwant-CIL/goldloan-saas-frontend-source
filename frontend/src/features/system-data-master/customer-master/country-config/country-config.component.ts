import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { CardComponent } from '../../../../shared/components/molecules/cards/card.component';
import { IconComponent } from '../../../../shared/components/atomic/icon/icon.component';
import { IMAGES } from '../../../../utils/images.constants';
import { Router } from '@angular/router';
import { BreadcrumbItems } from '../../breadcrumb/breadcrumb-module';

@Component({
  selector: 'app-country-config',
  imports: [CardComponent, IconComponent],
  templateUrl: './country-config.component.html',
  styleUrl: './country-config.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CountryConfigComponent {
  private router = inject(Router);
  img = IMAGES;
  breadcrumbPath = signal<BreadcrumbItems[]>([
    { title: 'Configuration', url: '/maintenance' },
    { title: 'Caste Category Configuration', url: '/maintenance/customer-master/category-config' }, // Final item doesn't need a URL
  ]);

  onAddNewCountry(): void {
    this.router.navigate(['/maintenance/customer-master/country-config/add-country']);
  }
}
