import { ChangeDetectionStrategy, Component, inject, signal, OnInit } from '@angular/core';
import { BreadcrumbComponent } from '../../breadcrumb/breadcrumb.component';
import { BreadcrumbItems } from '../../breadcrumb/breadcrumb-module';
import { CardComponent } from '../../../../shared/components/molecules/cards/card.component';

import { IconComponent } from '../../../../shared/components/atomic/icon/icon.component';

import { IMAGES } from '../../../../utils/images.constants';

import { Router } from '@angular/router';

@Component({
  imports: [BreadcrumbComponent, CardComponent, IconComponent],
  standalone: true,
  selector: 'app-income-slab-config',
  templateUrl: './income-slab-config.component.html',
  styleUrl: './income-slab-config.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class IncomeSlabConfigComponent {
  private router = inject(Router);
  img = IMAGES;

  breadcrumbPath = signal<BreadcrumbItems[]>([
    { title: 'Configuration', url: '/maintenance' },
    { title: 'Income Slab Config', url: '/maintenance/customer-master/income-slab-config' }, // Final item doesn't need a URL
  ]);

  onAddNewRecords(): void {
    this.router.navigate(['maintenance/customer-master/income-slab-config/add-income-slab']);
  }
}
