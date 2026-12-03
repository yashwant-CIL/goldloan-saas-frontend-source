import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { BreadcrumbComponent } from '../../breadcrumb/breadcrumb.component';
import { Router } from '@angular/router';
import { IMAGES } from '../../../../utils/images.constants';
import { BreadcrumbItems } from '../../breadcrumb/breadcrumb-module';
import { IconComponent } from '../../../../shared/components/atomic/icon/icon.component';

@Component({
  selector: 'app-loan-product-config',
  imports: [BreadcrumbComponent, IconComponent],
  templateUrl: './loan-product-config.component.html',
  styleUrl: './loan-product-config.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LoanProductConfigComponent {
  private router = inject(Router);
  img = IMAGES;
  breadcrumbPath = signal<BreadcrumbItems[]>([
    { title: 'Configuration', url: '/maintenance' },
    { title: 'Loan Categories', url: '/maintenance/loan-master/loan-product-config' }, // Final item doesn't need a URL
  ]);

  onAddNewLoanProduct(): void {
    this.router.navigate(['maintenance/loan-master/loan-product-config/add-loan-product']);
  }
}
