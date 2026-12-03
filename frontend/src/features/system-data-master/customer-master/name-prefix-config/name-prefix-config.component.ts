import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { IconComponent } from '../../../../shared/components/atomic/icon/icon.component';
import { BreadcrumbItems } from '../../breadcrumb/breadcrumb-module';
import { IMAGES } from '../../../../utils/images.constants';
import { Router } from '@angular/router';
import { CardComponent } from '../../../../shared/components/molecules/cards/card.component';
import { BreadcrumbComponent } from '../../breadcrumb/breadcrumb.component';

@Component({
  selector: 'app-name-prefix-config',
  standalone: true,
  imports: [IconComponent, CardComponent, BreadcrumbComponent],
  templateUrl: './name-prefix-config.component.html',
  styleUrl: './name-prefix-config.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NamePrefixConfigComponent {
  img = IMAGES;
  private router = inject(Router);

  breadcrumbPath = signal<BreadcrumbItems[]>([
    { title: 'Configuration', url: '/maintenance' },
    { title: 'Name Prefixes', url: '/maintenance/customer-master/name-prefix-config' }, // Final item doesn't need a URL
  ]);

  onAddNewNamePrefix(): void {
    this.router.navigate(['maintenance/customer-master/name-prefix-config/add-name-prefix']);
  }

  // onImportData(): void {
  //   this.router.navigate(['maintenance/customer-master/name-prefix-config/empty-name-prefix-list']);
  // }
}
