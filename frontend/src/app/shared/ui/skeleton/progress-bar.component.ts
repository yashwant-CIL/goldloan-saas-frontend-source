import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { cn } from '../../utils/cn';

export type ProgressTone = 'brand' | 'warn' | 'bad' | 'ok';

const BAR_CLS: Record<ProgressTone, string> = {
  brand: 'bg-brand',
  warn: 'bg-warn',
  bad: 'bg-bad',
  ok: 'bg-ok',
};

@Component({
  selector: 'app-progress-bar',
  standalone: true,
  templateUrl: './progress-bar.component.html',
  styleUrl: './progress-bar.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProgressBarComponent {
  readonly value = input.required<number>();
  readonly max = input<number>(100);
  readonly tone = input<ProgressTone>('brand');
  readonly label = input.required<string>();

  readonly pctWidth = computed(() => {
    const m = this.max() || 100;
    const pct = Math.max(0, Math.min(100, (this.value() / m) * 100));
    return `${pct}%`;
  });

  readonly barClass = computed(() => cn('h-full rounded-full', BAR_CLS[this.tone()]));
}
