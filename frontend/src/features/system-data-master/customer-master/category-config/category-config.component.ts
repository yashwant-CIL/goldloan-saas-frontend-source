import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { IconComponent } from '../../../../shared/components/atomic/icon/icon.component';
import { IMAGES } from '../../../../utils/images.constants';
import { Router } from '@angular/router';
import { BreadcrumbItems } from '../../breadcrumb/breadcrumb-module';
import { BreadcrumbComponent } from '../../breadcrumb/breadcrumb.component';

@Component({
  selector: 'app-category-config',
  imports: [IconComponent, BreadcrumbComponent],
  templateUrl: './category-config.component.html',
  styleUrl: './category-config.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CategoryConfigComponent {
  private router = inject(Router);
  img = IMAGES;
  breadcrumbPath = signal<BreadcrumbItems[]>([
    { title: 'Configuration', url: '/maintenance' },
    { title: 'Caste Category Configuration', url: '/maintenance/customer-master/category-config' }, // Final item doesn't need a URL
  ]);

  addNewCategory(): void {
    this.router.navigate(['/maintenance/customer-master/category-config/add-category']);
  }
}
