import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { IMAGES } from '../../../../utils/images.constants';
import { Router } from '@angular/router';
import { BreadcrumbItems } from '../../breadcrumb/breadcrumb-module';
import { IconComponent } from '../../../../shared/components/atomic/icon/icon.component';
import { CardComponent } from '../../../../shared/components/molecules/cards/card.component';

@Component({
  selector: 'app-district-config',
  imports: [IconComponent, CardComponent],
  templateUrl: './district-config.component.html',
  styleUrl: './district-config.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DistrictConfigComponent {
  private router = inject(Router);
  img = IMAGES;
  breadcrumbPath = signal<BreadcrumbItems[]>([
    { title: 'Configuration', url: '/maintenance' },
    { title: 'District Configuration', url: '/maintenance/customer-master/district-config' }, // Final item doesn't need a URL
  ]);

  onAddNewDistrict(): void {
    this.router.navigate(['/maintenance/customer-master/district-config/add-district']);
  }
}
