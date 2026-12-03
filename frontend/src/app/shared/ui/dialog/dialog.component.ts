import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  PLATFORM_ID,
  afterNextRender,
  computed,
  inject,
  input,
  output,
} from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { CdkTrapFocus } from '@angular/cdk/a11y';
import { IconComponent } from '../icon/icon.component';
import { IconButtonComponent } from '../button/icon-button.component';
import type { IconName } from '../icon/icon.paths';
import { cn } from '../../utils/cn';

export type DialogTone = 'bad' | 'warn' | 'brand' | 'ok';

const TONE_CLS: Record<DialogTone, string> = {
  bad: 'bg-bad-soft text-bad-fg',
  warn: 'bg-warn-soft text-warn-fg',
  brand: 'bg-brand-soft text-brand-fg',
  ok: 'bg-ok-soft text-ok-fg',
};

let dialogSeq = 0;

@Component({
  selector: 'app-dialog',
  standalone: true,
  imports: [CdkTrapFocus, IconComponent, IconButtonComponent],
  templateUrl: './dialog.component.html',
  styleUrl: './dialog.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DialogComponent {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly destroyRef = inject(DestroyRef);

  readonly title = input.required<string>();
  readonly icon = input<IconName | null>(null);
  readonly tone = input<DialogTone>('brand');
  readonly width = input<number>(560);

  readonly closed = output<void>();

  readonly titleId = `tms-dialog-${++dialogSeq}`;
  readonly iconCircleClass = computed(() =>
    cn('flex size-10 shrink-0 items-center justify-center rounded-full', TONE_CLS[this.tone()]),
  );
  readonly widthPx = computed(() => `${this.width()}px`);

  constructor() {
    afterNextRender(() => {
      if (!isPlatformBrowser(this.platformId)) return;
      const prev = document.activeElement as HTMLElement | null;
      const onKey = (e: KeyboardEvent) => {
        if (e.key !== 'Escape') return;
        if (document.querySelector('[role=listbox].pop-in,[role=menu].pop-in')) return;
        e.stopPropagation();
        this.closed.emit();
      };
      document.addEventListener('keydown', onKey);
      this.destroyRef.onDestroy(() => {
        document.removeEventListener('keydown', onKey);
        prev?.focus?.();
      });
    });
  }
}
