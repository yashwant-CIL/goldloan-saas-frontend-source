import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  PLATFORM_ID,
  computed,
  inject,
  input,
  signal,
  viewChild,
} from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

export type TooltipSide = 'right' | 'bottom' | 'left' | 'top';

@Component({
  selector: 'app-tooltip',
  standalone: true,
  templateUrl: './tooltip.component.html',
  styleUrl: './tooltip.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TooltipComponent {
  private readonly platformId = inject(PLATFORM_ID);

  readonly content = input.required<string>();
  readonly side = input<TooltipSide>('right');
  readonly disabled = input<boolean>(false);
  readonly extraClass = input<string>('inline-flex');

  readonly anchorEl = viewChild<ElementRef<HTMLSpanElement>>('anchor');
  readonly rect = signal<DOMRect | null>(null);

  readonly posStyle = computed<Record<string, string> | null>(() => {
    const r = this.rect();
    if (!r) return null;
    switch (this.side()) {
      case 'right':
        return {
          position: 'fixed',
          top: `${r.top + r.height / 2}px`,
          left: `${r.right + 8}px`,
          transform: 'translateY(-50%)',
        };
      case 'left':
        return {
          position: 'fixed',
          top: `${r.top + r.height / 2}px`,
          left: `${r.left - 8}px`,
          transform: 'translate(-100%, -50%)',
        };
      case 'top':
        return {
          position: 'fixed',
          top: `${r.top - 6}px`,
          left: `${r.left + r.width / 2}px`,
          transform: 'translate(-50%, -100%)',
        };
      default:
        return {
          position: 'fixed',
          top: `${r.bottom + 6}px`,
          left: `${r.left + r.width / 2}px`,
          transform: 'translateX(-50%)',
        };
    }
  });

  show(): void {
    if (this.disabled() || !isPlatformBrowser(this.platformId)) return;
    const el = this.anchorEl()?.nativeElement;
    this.rect.set(el ? el.getBoundingClientRect() : null);
  }

  hide(): void {
    this.rect.set(null);
  }
}
