import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { BreadcrumbItems } from '../../breadcrumb/breadcrumb-module';
import { Router } from '@angular/router';
import { IMAGES } from '../../../../utils/images.constants';
import { BreadcrumbComponent } from '../../breadcrumb/breadcrumb.component';
import { IconComponent } from '../../../../shared/components/atomic/icon/icon.component';

@Component({
  selector: 'app-caste-config',
  standalone: true,
  imports: [BreadcrumbComponent, IconComponent],
  templateUrl: './caste-config.component.html',
  styleUrl: './caste-config.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CasteConfigComponent {
  private router = inject(Router);
  img = IMAGES;
  breadcrumbPath = signal<BreadcrumbItems[]>([
    { title: 'Configuration', url: '/maintenance' },
    { title: 'Caste onfiguration', url: '/maintenance/customer-master/caste-config' }, // Final item doesn't need a URL
  ]);

  onAddNewCastRecords(): void {
    this.router.navigate(['/maintenance/customer-master/caste-config/add-caste']);
  }
}
