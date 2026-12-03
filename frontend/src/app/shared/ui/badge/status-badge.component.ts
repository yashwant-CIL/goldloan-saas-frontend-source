import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { IconComponent } from '../icon/icon.component';
import { cn } from '../../utils/cn';

export type TenantStatus =
  | 'Draft'
  | 'Pending'
  | 'Provisioning'
  | 'Trial'
  | 'Active'
  | 'Suspended'
  | 'Disabled'
  | 'Terminated'
  | 'Rejected';

const STATUS_TONE: Record<TenantStatus, string> = {
  Draft: 'bg-subtle text-fg-muted ring-line',
  Pending: 'bg-warn-soft text-warn-fg ring-warn/25',
  Provisioning: 'bg-brand-soft text-brand-fg ring-brand/25',
  Trial: 'bg-trial-soft text-trial-fg ring-trial/25',
  Active: 'bg-ok-soft text-ok-fg ring-ok/25',
  Suspended: 'bg-susp-soft text-susp-fg ring-susp/25',
  Disabled: 'bg-off-soft text-off-fg ring-off/30',
  Terminated: 'bg-bad-soft text-bad-fg ring-bad/25',
  Rejected: 'bg-transparent text-bad-fg ring-bad/60',
};

const STATUS_DOT: Record<TenantStatus, string> = {
  Draft: 'border border-fg-subtle bg-transparent',
  Pending: 'bg-warn',
  Provisioning: 'bg-brand',
  Trial: 'bg-trial',
  Active: 'bg-ok',
  Suspended: 'bg-susp',
  Disabled: 'bg-off',
  Terminated: 'bg-bad',
  Rejected: 'border border-bad bg-transparent',
};

export const ALL_STATUSES = Object.keys(STATUS_TONE) as TenantStatus[];

@Component({
  selector: 'app-status-badge',
  standalone: true,
  imports: [IconComponent],
  templateUrl: './status-badge.component.html',
  styleUrl: './status-badge.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StatusBadgeComponent {
  readonly status = input.required<TenantStatus>();
  readonly note = input<string | null>(null);

  readonly badgeClass = computed(() =>
    cn(
      'inline-flex h-6 items-center gap-1.5 rounded-full px-2 text-xs font-medium whitespace-nowrap ring-1 ring-inset',
      STATUS_TONE[this.status()],
    ),
  );

  readonly dotClass = computed(() => cn('size-1.5 rounded-full', STATUS_DOT[this.status()]));
}
