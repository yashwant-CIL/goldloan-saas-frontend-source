import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { IconComponent } from '../icon/icon.component';
import type { IconName } from '../icon/icon.paths';
import { cn } from '../../utils/cn';

export type DeltaKind = 'up-good' | 'up-bad' | 'down-good' | 'down-bad' | 'neutral';

@Component({
  selector: 'app-delta-chip',
  standalone: true,
  imports: [IconComponent],
  templateUrl: './delta-chip.component.html',
  styleUrl: './delta-chip.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DeltaChipComponent {
  readonly kind = input.required<DeltaKind>();
  readonly value = input.required<string>();
  readonly srSuffix = input<string>('vs previous period');

  readonly iconName = computed<IconName>(() => {
    const k = this.kind();
    return k.startsWith('up') ? 'arrow-up-right' : k.startsWith('down') ? 'arrow-down-right' : 'minus';
  });

  readonly srWord = computed(() => {
    const k = this.kind();
    return k.startsWith('up') ? 'Up' : k.startsWith('down') ? 'Down' : 'No change';
  });

  readonly classes = computed(() => {
    const k = this.kind();
    const good = k.endsWith('good');
    const tone = k === 'neutral' ? 'bg-subtle text-fg-muted' : good ? 'bg-ok-soft text-ok-fg' : 'bg-bad-soft text-bad-fg';
    return cn('tnum inline-flex h-5 items-center gap-0.5 rounded-md pr-1.5 pl-1 text-xs font-semibold whitespace-nowrap', tone);
  });
}
