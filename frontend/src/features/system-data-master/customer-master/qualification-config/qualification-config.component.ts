import { ChangeDetectionStrategy, Component, inject, signal, OnInit } from '@angular/core';
import { BreadcrumbComponent } from '../../breadcrumb/breadcrumb.component';
import { BreadcrumbItems } from '../../breadcrumb/breadcrumb-module';
import { CardComponent } from '../../../../shared/components/molecules/cards/card.component';
import { IconComponent } from '../../../../shared/components/atomic/icon/icon.component';
import { CommonModule } from '@angular/common';
import { IMAGES } from '../../../../utils/images.constants';
import { Router } from '@angular/router';

export interface Qualification {
  drag?: unknown;
  id: number | null;
  option_name: string;
  qualification_code: string;
  status: boolean;
  last_updated_by: string;
  last_updated_on: string;
  actions?: unknown;
  created_by: string;
  created_on: string;
}
@Component({
  selector: 'app-qualification-config',
  imports: [BreadcrumbComponent, CardComponent, IconComponent, CommonModule],
  templateUrl: './qualification-config.component.html',
  styleUrl: './qualification-config.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class QualificationConfigComponent {
  private router = inject(Router);

  img = IMAGES;

  breadcrumbPath = signal<BreadcrumbItems[]>([
    { title: 'Configuration', url: '/maintenance' },
    { title: 'Qualification Categories', url: '/maintenance/customer-master/qualification-config' }, // Final item doesn't need a URL
  ]);

  onAddNewQualificationRecords(): void {
    this.router.navigate(['maintenance/customer-master/qualification-config/add-qualification']);
  }
}
