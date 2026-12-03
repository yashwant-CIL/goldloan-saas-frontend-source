import { ChangeDetectionStrategy, Component, computed, input, output, signal } from '@angular/core';
import { ButtonComponent } from '../../../../../shared/ui/button/button.component';
import { IconButtonComponent } from '../../../../../shared/ui/button/icon-button.component';
import { IconComponent } from '../../../../../shared/ui/icon/icon.component';
import { MenuItemComponent } from '../../../../../shared/ui/popover/menu-item.component';
import { PopoverComponent } from '../../../../../shared/ui/popover/popover.component';
import { cn } from '../../../../../shared/utils/cn';
import type { HeaderAction, TenantProfile } from '../../../models/profile.models';

@Component({
  selector: 'app-header-actions',
  standalone: true,
  imports: [ButtonComponent, IconButtonComponent, IconComponent, MenuItemComponent, PopoverComponent],
  templateUrl: './header-actions.component.html',
  styleUrl: './header-actions.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HeaderActionsComponent {
  readonly tenant = input.required<TenantProfile>();
  readonly readOnly = input<boolean>(false);
  readonly compact = input<boolean>(false);
  readonly menuOnly = input<boolean>(false);

  readonly action = output<HeaderAction>();

  readonly menuOpen = signal(false);

  readonly reviewing = computed(() => {
    const t = this.tenant();
    return (
      t.tenant_status === 'PENDING' &&
      (t.onboarding_status === 'UNDER_REVIEW' || t.onboarding_status === 'SUBMITTED')
    );
  });

  readonly runtimeOn = computed(() => this.tenant().tenant_status === 'ACTIVE');

  readonly runtimeDisabledReason = computed(() => {
    const st = this.tenant().tenant_status;
    return st !== 'ACTIVE' && st !== 'SUSPENDED'
      ? 'Runtime can be changed once the tenant is live.'
      : null;
  });

  readonly menuBtnClass = computed(() =>
    cn('border border-line bg-surface', this.menuOpen() && 'bg-subtle text-fg'),
  );

  triggerMenuAction(act: HeaderAction, pop: PopoverComponent): void {
    pop.close(true);
    this.action.emit(act);
  }
}
