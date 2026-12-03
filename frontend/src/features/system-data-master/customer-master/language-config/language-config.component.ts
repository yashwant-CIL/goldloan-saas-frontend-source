import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { IMAGES } from '../../../../utils/images.constants';
import { Router } from '@angular/router';
import { BreadcrumbItems } from '../../breadcrumb/breadcrumb-module';
import { IconComponent } from '../../../../shared/components/atomic/icon/icon.component';
import { BreadcrumbComponent } from '../../breadcrumb/breadcrumb.component';

@Component({
  selector: 'app-language-config',
  imports: [IconComponent, BreadcrumbComponent],
  templateUrl: './language-config.component.html',
  styleUrl: './language-config.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LanguageConfigComponent {
  private router = inject(Router);
  img = IMAGES;
  breadcrumbPath = signal<BreadcrumbItems[]>([
    { title: 'Configuration', url: '/maintenance' },
    { title: 'Language Configuration', url: '/maintenance/customer-master/language-config' }, // Final item doesn't need a URL
  ]);

  onAddNewLanguage(): void {
    this.router.navigate(['/maintenance/customer-master/language-config/add-language']);
  }
}
