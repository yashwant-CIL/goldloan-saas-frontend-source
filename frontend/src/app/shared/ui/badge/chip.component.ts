import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { IconComponent } from '../icon/icon.component';
import type { IconName } from '../icon/icon.paths';
import { cn } from '../../utils/cn';

export type ChipTone = 'neutral' | 'brand' | 'warn' | 'ok' | 'bad';

const CHIP_CLS: Record<ChipTone, string> = {
  neutral: 'bg-subtle text-fg-muted',
  brand: 'bg-brand-soft text-brand-fg',
  warn: 'bg-warn-soft text-warn-fg',
  ok: 'bg-ok-soft text-ok-fg',
  bad: 'bg-bad-soft text-bad-fg',
};

@Component({
  selector: 'app-chip',
  standalone: true,
  imports: [IconComponent],
  templateUrl: './chip.component.html',
  styleUrl: './chip.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ChipComponent {
  readonly tone = input<ChipTone>('neutral');
  readonly icon = input<IconName | null>(null);
  readonly extraClass = input<string>('');

  readonly classes = computed(() =>
    cn(
      'inline-flex h-6 items-center gap-1 rounded-md px-1.5 text-xs font-medium whitespace-nowrap',
      CHIP_CLS[this.tone()],
      this.extraClass(),
    ),
  );
}
