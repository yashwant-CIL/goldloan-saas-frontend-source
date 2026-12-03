import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { cn } from '../../../../shared/utils/cn';
import type { HeaderAction, TenantProfile } from '../../models/profile.models';
import { BrandLogoComponent } from '../profile-kit/brand-logo/brand-logo.component';
import { EnumValueComponent } from '../profile-kit/enum-value/enum-value.component';
import { HeaderActionsComponent } from './header-actions/header-actions.component';

@Component({
  selector: 'app-compact-bar',
  standalone: true,
  imports: [BrandLogoComponent, EnumValueComponent, HeaderActionsComponent],
  templateUrl: './compact-bar.component.html',
  styleUrl: './compact-bar.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CompactBarComponent {
  readonly tenant = input.required<TenantProfile>();
  readonly readOnly = input<boolean>(false);
  readonly mobile = input<boolean>(false);
  readonly visible = input<boolean>(false);

  readonly action = output<HeaderAction>();

  readonly barClass = computed(() =>
    cn(
      '-mx-4 flex h-14 items-center gap-3 border-b border-line bg-surface/95 px-4 backdrop-blur-md transition-[opacity,transform] duration-150 @3xl/shell:-mx-8 @3xl/shell:px-8',
      this.visible()
        ? 'translate-y-0 opacity-100'
        : 'pointer-events-none -translate-y-1 opacity-0',
    ),
  );
}
