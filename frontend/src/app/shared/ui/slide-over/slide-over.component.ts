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

@Component({
  selector: 'app-slide-over',
  standalone: true,
  imports: [CdkTrapFocus],
  templateUrl: './slide-over.component.html',
  styleUrl: './slide-over.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SlideOverComponent {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly destroyRef = inject(DestroyRef);

  readonly width = input<number>(540);
  readonly label = input.required<string>();
  readonly scrim = input<boolean>(true);

  readonly closed = output<void>();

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
