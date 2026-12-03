import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { CopyButtonComponent } from '../../../../shared/ui/copy-button/copy-button.component';
import { IconComponent } from '../../../../shared/ui/icon/icon.component';
import { TooltipComponent } from '../../../../shared/ui/tooltip/tooltip.component';
import { enumLabel, type HeaderAction, type TenantProfile } from '../../models/profile.models';
import { BrandLogoComponent } from '../profile-kit/brand-logo/brand-logo.component';
import { EnumValueComponent } from '../profile-kit/enum-value/enum-value.component';
import { HeaderActionsComponent } from './header-actions/header-actions.component';

@Component({
  selector: 'app-profile-header',
  standalone: true,
  imports: [
    BrandLogoComponent,
    CopyButtonComponent,
    EnumValueComponent,
    HeaderActionsComponent,
    IconComponent,
    TooltipComponent,
  ],
  templateUrl: './profile-header.component.html',
  styleUrl: './profile-header.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProfileHeaderComponent {
  readonly tenant = input.required<TenantProfile>();
  readonly readOnly = input<boolean>(false);
  readonly mobile = input<boolean>(false);

  readonly backToList = output<void>();
  readonly action = output<HeaderAction>();

  readonly riskText = computed(() => `${enumLabel(this.tenant().risk_tier)} risk`);
}
