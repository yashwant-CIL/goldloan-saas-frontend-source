import { ChangeDetectionStrategy, Component, inject, input, output } from '@angular/core';
import { ButtonComponent } from '../../../../../shared/ui/button/button.component';
import { CopyButtonComponent } from '../../../../../shared/ui/copy-button/copy-button.component';
import { IconComponent } from '../../../../../shared/ui/icon/icon.component';
import { TooltipComponent } from '../../../../../shared/ui/tooltip/tooltip.component';
import type { LegalEntity, ProfileRecord } from '../../../models/profile.models';
import { ProfileStateService } from '../../../services/profile-state.service';
import { EnumValueComponent } from '../../profile-kit/enum-value/enum-value.component';
import { RecordCardComponent } from '../../profile-kit/record-card/record-card.component';
import {
  BUSINESS_FIELDS,
  CONSTITUTION_FIELDS,
  DPDP_FIELDS,
  REGULATORY_FIELDS,
  VALIDITY_FIELDS,
} from '../profile-fields';

@Component({
  selector: 'app-legal-tab',
  standalone: true,
  imports: [
    ButtonComponent,
    CopyButtonComponent,
    EnumValueComponent,
    IconComponent,
    RecordCardComponent,
    TooltipComponent,
  ],
  templateUrl: './legal-tab.component.html',
  styleUrl: './legal-tab.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LegalTabComponent {
  readonly state = inject(ProfileStateService);

  readonly legal = input.required<LegalEntity>();

  readonly saved = output<ProfileRecord>();
  readonly verify = output<void>();

  readonly constitutionFields = CONSTITUTION_FIELDS;
  readonly regulatoryFields = REGULATORY_FIELDS;
  readonly businessFields = BUSINESS_FIELDS;
  readonly dpdpFields = DPDP_FIELDS;
  readonly validityFields = VALIDITY_FIELDS;
}
