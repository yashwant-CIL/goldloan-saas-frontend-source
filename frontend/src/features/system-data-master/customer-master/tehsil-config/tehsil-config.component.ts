import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { IMAGES } from '../../../../utils/images.constants';
import { Router } from '@angular/router';
import { BreadcrumbItems } from '../../breadcrumb/breadcrumb-module';
import { IconComponent } from '../../../../shared/components/atomic/icon/icon.component';
import { CardComponent } from '../../../../shared/components/molecules/cards/card.component';

@Component({
  selector: 'app-tehsil-config',
  imports: [IconComponent, CardComponent],
  templateUrl: './tehsil-config.component.html',
  styleUrl: './tehsil-config.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TehsilConfigComponent {
  private router = inject(Router);
  img = IMAGES;
  breadcrumbPath = signal<BreadcrumbItems[]>([
    { title: 'Configuration', url: '/maintenance' },
    { title: 'District Configuration', url: '/maintenance/customer-master/tehsil-config' }, // Final item doesn't need a URL
  ]);

  onAddNewTehsil(): void {
    this.router.navigate(['/maintenance/customer-master/tehsil-config/add-tehsil']);
  }
}
