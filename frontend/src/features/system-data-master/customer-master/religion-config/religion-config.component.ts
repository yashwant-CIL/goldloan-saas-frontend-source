import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { BreadcrumbItems } from '../../breadcrumb/breadcrumb-module';
import { IMAGES } from '../../../../utils/images.constants';
import { Router } from '@angular/router';
import { IconComponent } from '../../../../shared/components/atomic/icon/icon.component';
import { CardComponent } from '../../../../shared/components/molecules/cards/card.component';
import { BreadcrumbComponent } from '../../breadcrumb/breadcrumb.component';

@Component({
  selector: 'app-religion-config',
  standalone: true,
  imports: [IconComponent, CardComponent, BreadcrumbComponent],
  templateUrl: './religion-config.component.html',
  styleUrl: './religion-config.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ReligionConfigComponent {
  img = IMAGES;
  private router = inject(Router);

  breadcrumbPath = signal<BreadcrumbItems[]>([
    { title: 'Configuration', url: '/maintenance' },
    { title: 'Religion', url: '/maintenance/customer-master/religion-config' }, // Final item doesn't need a URL
  ]);

  onAddNewReligion(): void {
    this.router.navigate(['maintenance/customer-master/religion-config/add-religion']);
  }
}
