import { ChangeDetectionStrategy, Component, computed, inject, input, Signal } from '@angular/core';
import { RouterLink, RouterModule } from '@angular/router';
import { BreadcrumbService } from './breadcrumb.service';
import { BreadcrumbItem, BreadcrumbItems } from './breadcrumb-module';

@Component({
  selector: 'app-breadcrumb',
  standalone: true,
  imports: [RouterLink, RouterModule],
  templateUrl: './breadcrumb.component.html',
  styleUrl: './breadcrumb.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BreadcrumbComponent {
  // protected readonly service = inject(BreadcrumbService);
  // public overrideItems = input<readonly BreadcrumbItem[] | null>(null);

  //   /**
  //    * Computed resolution layer: Prioritizes localized inputs over central engine state calculations
  //    */
  //   protected readonly activeBreadcrumbs: Signal<readonly BreadcrumbItem[]> = computed(() => {
  //     const customizedList = this.overrideItems();
  //     return customizedList !== null ? customizedList : this.service.breadcrumbs();
  //   });
  items = input<BreadcrumbItems[]>();
}
