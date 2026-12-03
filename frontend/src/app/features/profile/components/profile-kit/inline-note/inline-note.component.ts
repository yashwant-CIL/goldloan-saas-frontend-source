import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { IconComponent } from '../../../../../shared/ui/icon/icon.component';
import type { IconName } from '../../../../../shared/ui/icon/icon.paths';
import { cn } from '../../../../../shared/utils/cn';

export type InlineNoteTone = 'info' | 'warn' | 'bad' | 'ok';

const NOTE_MAP: Record<InlineNoteTone, { cls: string; icon: IconName; ic: string }> = {
  info: { cls: 'border-brand/25 bg-brand-soft', icon: 'info', ic: 'text-brand-fg' },
  warn: { cls: 'border-warn/30 bg-warn-soft', icon: 'triangle-alert', ic: 'text-warn-fg' },
  bad: { cls: 'border-bad/30 bg-bad-soft', icon: 'circle-alert', ic: 'text-bad-fg' },
  ok: { cls: 'border-ok/30 bg-ok-soft', icon: 'circle-check', ic: 'text-ok-fg' },
};

@Component({
  selector: 'app-inline-note',
  standalone: true,
  imports: [IconComponent],
  templateUrl: './inline-note.component.html',
  styleUrl: './inline-note.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class InlineNoteComponent {
  readonly tone = input<InlineNoteTone>('info');

  readonly boxClass = computed(() =>
    cn('flex gap-2.5 rounded-lg border px-3.5 py-3 text-[13px] leading-5 text-fg', NOTE_MAP[this.tone()].cls),
  );
  readonly iconName = computed<IconName>(() => NOTE_MAP[this.tone()].icon);
  readonly iconClass = computed(() => cn('mt-0.5 shrink-0', NOTE_MAP[this.tone()].ic));
}
