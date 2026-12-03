import { ChangeDetectionStrategy, Component, inject, signal, OnInit } from '@angular/core';
import { BreadcrumbComponent } from '../../breadcrumb/breadcrumb.component';
import { BreadcrumbItems } from '../../breadcrumb/breadcrumb-module';
import { CardComponent } from '../../../../shared/components/molecules/cards/card.component';
import { IconComponent } from '../../../../shared/components/atomic/icon/icon.component';
import { IMAGES } from '../../../../utils/images.constants';
import { Router } from '@angular/router';

@Component({
  selector: 'app-relations-config',
  imports: [BreadcrumbComponent, CardComponent, IconComponent],
  templateUrl: './relations-config.component.html',
  styleUrl: './relations-config.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RelationsConfigComponent {
  img = IMAGES;
  private router = inject(Router);

  breadcrumbPath = signal<BreadcrumbItems[]>([
    { title: 'Configuration', url: '/maintenance' },
    { title: 'Relation Categories', url: 'maintenance/customer-master/relations-config' }, // Final item doesn't need a URL
  ]);

  onAddNewRelation(): void {
    this.router.navigate(['maintenance/customer-master/relations-config/add-relations-list']);
  }
}
