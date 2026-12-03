import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { RelTimePipe } from '../../../../../shared/pipes/rel-time.pipe';
import { IconComponent } from '../../../../../shared/ui/icon/icon.component';
import type { IconName } from '../../../../../shared/ui/icon/icon.paths';
import { TooltipComponent } from '../../../../../shared/ui/tooltip/tooltip.component';
import { fmtDate } from '../../../data/profile.mock';
import type { ProfileActivity, ProfileRecord, TenantProfile } from '../../../models/profile.models';
import { EnumValueComponent } from '../../profile-kit/enum-value/enum-value.component';
import { RecordCardComponent } from '../../profile-kit/record-card/record-card.component';
import {
  AUDIT_FIELDS,
  DEPLOYMENT_FIELDS,
  IDENTITY_FIELDS,
  LIFECYCLE_FIELDS,
  REGIONAL_FIELDS,
} from '../profile-fields';

const ACT_ICONS: Record<ProfileActivity['kind'], IconName> = {
  verify: 'badge-check',
  edit: 'pencil',
  plan: 'settings-2',
  live: 'activity',
  approve: 'circle-check',
};

@Component({
  selector: 'app-overview-tab',
  standalone: true,
  imports: [EnumValueComponent, IconComponent, RecordCardComponent, RelTimePipe, TooltipComponent],
  templateUrl: './overview-tab.component.html',
  styleUrl: './overview-tab.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OverviewTabComponent {
  readonly tenant = input.required<TenantProfile>();
  readonly activity = input.required<readonly ProfileActivity[]>();

  readonly saved = output<ProfileRecord>();
  readonly openAudit = output<void>();

  readonly identityFields = IDENTITY_FIELDS;
  readonly deploymentFields = DEPLOYMENT_FIELDS;
  readonly regionalFields = REGIONAL_FIELDS;
  readonly lifecycleFields = LIFECYCLE_FIELDS;
  readonly auditFields = AUDIT_FIELDS;

  readonly recentItems = computed(() => this.activity().slice(0, 5));
  readonly goLiveFormatted = computed(() => fmtDate(this.tenant().go_live_at));

  iconForActivity(kind: ProfileActivity['kind']): IconName {
    return ACT_ICONS[kind] ?? 'pencil';
  }

  formatDate(iso: string): string {
    return fmtDate(iso);
  }
}
