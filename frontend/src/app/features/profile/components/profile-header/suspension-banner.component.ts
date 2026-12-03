import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { RelTimePipe } from '../../../../shared/pipes/rel-time.pipe';
import { ButtonComponent } from '../../../../shared/ui/button/button.component';
import { IconComponent } from '../../../../shared/ui/icon/icon.component';
import { TooltipComponent } from '../../../../shared/ui/tooltip/tooltip.component';
import { fmtDateTime } from '../../data/profile.mock';
import type { TenantProfile } from '../../models/profile.models';
import { EnumValueComponent } from '../profile-kit/enum-value/enum-value.component';

@Component({
  selector: 'app-suspension-banner',
  standalone: true,
  imports: [ButtonComponent, EnumValueComponent, IconComponent, RelTimePipe, TooltipComponent],
  templateUrl: './suspension-banner.component.html',
  styleUrl: './suspension-banner.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SuspensionBannerComponent {
  readonly tenant = input.required<TenantProfile>();
  readonly readOnly = input<boolean>(false);

  readonly reactivate = output<void>();

  readonly suspendedAtFormatted = computed(() => fmtDateTime(this.tenant().suspended_at));
}
