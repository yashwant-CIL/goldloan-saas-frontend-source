import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { IconComponent } from '../icon/icon.component';
import type { IconName } from '../icon/icon.paths';
import { cn } from '../../utils/cn';

export type BadgeTone = 'ok' | 'warn' | 'susp' | 'bad' | 'off' | 'trial' | 'violet' | 'brand' | 'yel';

const TONE_CLS: Record<BadgeTone, string> = {
  ok: 'bg-ok-soft text-ok-fg ring-ok/25',
  warn: 'bg-warn-soft text-warn-fg ring-warn/30',
  susp: 'bg-susp-soft text-susp-fg ring-susp/30',
  bad: 'bg-bad-soft text-bad-fg ring-bad/25',
  off: 'bg-off-soft text-off-fg ring-off/30',
  trial: 'bg-trial-soft text-trial-fg ring-trial/25',
  violet: 'bg-violet-soft text-violet-fg ring-violet/25',
  brand: 'bg-brand-soft text-brand-fg ring-brand/25',
  yel: 'bg-yel-soft text-yel-fg ring-yel/35',
};

const DOT_CLS: Record<BadgeTone, string> = {
  ok: 'bg-ok',
  warn: 'bg-warn',
  susp: 'bg-susp',
  bad: 'bg-bad',
  off: 'bg-off',
  trial: 'bg-trial',
  violet: 'bg-violet',
  brand: 'bg-brand',
  yel: 'bg-yel',
};

@Component({
  selector: 'app-badge',
  standalone: true,
  imports: [IconComponent],
  templateUrl: './badge.component.html',
  styleUrl: './badge.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BadgeComponent {
  readonly tone = input.required<BadgeTone>();
  readonly icon = input<IconName | null>(null);
  readonly size = input<'md' | 'lg'>('md');
  readonly extraClass = input<string>('');

  readonly badgeClasses = computed(() =>
    cn(
      'inline-flex items-center gap-1.5 rounded-full font-medium whitespace-nowrap ring-1 ring-inset',
      this.size() === 'lg' ? 'h-8 px-3 text-[13px]' : 'h-6 px-2 text-xs',
      TONE_CLS[this.tone()],
      this.extraClass(),
    ),
  );

  readonly dotClasses = computed(() => cn('size-1.5 rounded-full', DOT_CLS[this.tone()]));
}
