import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { BreadcrumbItems } from '../../breadcrumb/breadcrumb-module';
import { IMAGES } from '../../../../utils/images.constants';
import { Router } from '@angular/router';
import { IconComponent } from '../../../../shared/components/atomic/icon/icon.component';
import { BreadcrumbComponent } from '../../breadcrumb/breadcrumb.component';
import { CardComponent } from '../../../../shared/components/molecules/cards/card.component';

@Component({
  selector: 'app-name-suffix-config',
  imports: [IconComponent, BreadcrumbComponent, CardComponent],
  templateUrl: './name-suffix-config.component.html',
  styleUrl: './name-suffix-config.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NameSuffixConfigComponent {
  img = IMAGES;
  private router = inject(Router);

  breadcrumbPath = signal<BreadcrumbItems[]>([
    { title: 'Configuration', url: '/maintenance' },
    { title: 'Name Suffixes', url: '/maintenance/customer-master/name-suffix-config' }, // Final item doesn't need a URL
  ]);

  onAddNewNameSuffix(): void {
    this.router.navigate(['maintenance/customer-master/name-suffix-config/add-name-suffix']);
  }
}
