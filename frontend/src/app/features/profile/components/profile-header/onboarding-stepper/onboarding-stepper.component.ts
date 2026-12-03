import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { RelTimePipe } from '../../../../../shared/pipes/rel-time.pipe';
import { BadgeComponent } from '../../../../../shared/ui/badge/badge.component';
import { IconComponent } from '../../../../../shared/ui/icon/icon.component';
import { ProgressBarComponent, type ProgressTone } from '../../../../../shared/ui/skeleton/progress-bar.component';
import { TooltipComponent } from '../../../../../shared/ui/tooltip/tooltip.component';
import { cn } from '../../../../../shared/utils/cn';
import {
  ONBOARDING_LOG,
  ONBOARDING_STEPS,
  PROGRESS,
  STEP_INDEX,
  daysUntil,
  fmtDate,
} from '../../../data/profile.mock';
import type { TenantProfile } from '../../../models/profile.models';
import { EnumValueComponent } from '../../profile-kit/enum-value/enum-value.component';

const STEP_LABELS: Record<string, string> = {
  DRAFT: 'Draft',
  SUBMITTED: 'Submitted',
  UNDER_REVIEW: 'Under review',
  APPROVED: 'Approved',
  COMPLETED: 'Completed',
};

interface StepView {
  key: string;
  index: number;
  label: string;
  state: 'done' | 'current' | 'changes' | 'rejected' | 'todo';
  lineOn: boolean;
  stampShort: string;
  circleClass: string;
  labelClass: string;
  srState: string;
}

@Component({
  selector: 'app-onboarding-stepper',
  standalone: true,
  imports: [
    BadgeComponent,
    EnumValueComponent,
    IconComponent,
    ProgressBarComponent,
    RelTimePipe,
    TooltipComponent,
  ],
  templateUrl: './onboarding-stepper.component.html',
  styleUrl: './onboarding-stepper.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OnboardingStepperComponent {
  readonly tenant = input.required<TenantProfile>();

  readonly status = computed(() => this.tenant().onboarding_status);
  readonly changes = computed(() => this.status() === 'CHANGES_REQUIRED');
  readonly rejected = computed(() => this.status() === 'REJECTED');
  readonly done = computed(() => this.status() === 'COMPLETED');
  readonly pct = computed(() => PROGRESS[this.status()] ?? 0);

  readonly progressTone = computed<ProgressTone>(() => {
    if (this.rejected()) return 'bad';
    if (this.changes()) return 'warn';
    if (this.done()) return 'ok';
    return 'brand';
  });

  readonly isLive = computed(() => !!this.tenant().go_live_at);

  readonly targetDays = computed(() => {
    const d = this.tenant().target_go_live_date;
    return d ? daysUntil(d) : null;
  });

  readonly targetFormatted = computed(() => fmtDate(this.tenant().target_go_live_date));
  readonly goLiveFormatted = computed(() => fmtDate(this.tenant().go_live_at));

  readonly lateDays = computed(() => {
    const t = this.tenant();
    if (!t.go_live_at || !t.target_go_live_date) return 0;
    return Math.round(
      (+new Date(t.go_live_at) - +new Date(`${t.target_go_live_date}T00:00:00+05:30`)) / 86400000,
    );
  });

  readonly steps = computed<StepView[]>(() => {
    const st = this.status();
    const idx = STEP_INDEX[st] ?? 0;
    const isDone = this.done();
    const isChg = this.changes();
    const isRej = this.rejected();

    return ONBOARDING_STEPS.map((s, i) => {
      const state: StepView['state'] =
        isDone || i < idx
          ? 'done'
          : i === idx
            ? isRej
              ? 'rejected'
              : isChg
                ? 'changes'
                : 'current'
            : 'todo';
      const lineOn = isDone || i < idx;
      const stamp = state !== 'todo' ? ONBOARDING_LOG[s] : null;
      return {
        key: s,
        index: i,
        label: STEP_LABELS[s] ?? s,
        state,
        lineOn,
        stampShort: stamp ? fmtDate(stamp).slice(0, 6) : '',
        circleClass: cn(
          'relative z-10 flex size-8 items-center justify-center rounded-full text-[13px] font-semibold',
          state === 'done' && 'bg-brand text-white',
          state === 'current' && 'border-2 border-brand bg-brand-soft text-brand-fg ring-4 ring-brand/15',
          state === 'changes' && 'border-2 border-warn bg-warn-soft text-warn-fg ring-4 ring-warn/15',
          state === 'rejected' && 'border-2 border-bad bg-bad-soft text-bad-fg ring-4 ring-bad/15',
          state === 'todo' && 'border-2 border-line-strong bg-surface text-fg-subtle',
        ),
        labelClass: cn(
          'mt-2 text-[11px] leading-4 @md/card:text-[13px]',
          state === 'todo' ? 'font-medium text-fg-subtle' : 'font-semibold text-fg',
        ),
        srState:
          state === 'done'
            ? ' (completed)'
            : state === 'todo'
              ? ' (not started)'
              : ' (current step)',
      };
    });
  });
}
