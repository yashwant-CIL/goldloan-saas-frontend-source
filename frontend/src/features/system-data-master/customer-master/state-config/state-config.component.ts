import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { CardComponent } from '../../../../shared/components/molecules/cards/card.component';
import { IconComponent } from '../../../../shared/components/atomic/icon/icon.component';
import { IMAGES } from '../../../../utils/images.constants';
import { Router } from '@angular/router';
import { BreadcrumbItems } from '../../breadcrumb/breadcrumb-module';

@Component({
  selector: 'app-state-config',
  imports: [CardComponent, IconComponent],
  templateUrl: './state-config.component.html',
  styleUrl: './state-config.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StateConfigComponent {
  private router = inject(Router);
  img = IMAGES;
  breadcrumbPath = signal<BreadcrumbItems[]>([
    { title: 'Configuration', url: '/maintenance' },
    { title: 'Caste Category Configuration', url: '/maintenance/customer-master/category-config' }, // Final item doesn't need a URL
  ]);

  onAddNewState(): void {
    this.router.navigate(['/maintenance/customer-master/state-config/add-state']);
  }
}
