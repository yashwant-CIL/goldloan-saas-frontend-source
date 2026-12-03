import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  PLATFORM_ID,
  computed,
  effect,
  inject,
  input,
  model,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

let popoverSeq = 0;

@Component({
  selector: 'app-popover',
  exportAs: 'appPopover',
  standalone: true,
  templateUrl: './popover.component.html',
  styleUrl: './popover.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PopoverComponent {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly destroyRef = inject(DestroyRef);

  readonly align = input<'start' | 'end'>('start');
  readonly width = input<number>(200);
  readonly kind = input<'menu' | 'listbox' | 'dialog'>('menu');
  readonly open = model<boolean>(false);

  readonly closed = output<void>();

  readonly panelId = `tms-pop-${++popoverSeq}`;
  readonly triggerEl = viewChild<ElementRef<HTMLElement>>('triggerWrap');
  readonly panelEl = viewChild<ElementRef<HTMLElement>>('panelEl');

  readonly pos = signal<{ top: number; left: number } | null>(null);

  readonly panelStyle = computed<Record<string, string>>(() => {
    const p = this.pos();
    return {
      position: 'fixed',
      top: `${p?.top ?? -9999}px`,
      left: `${p?.left ?? -9999}px`,
      width: `${this.width()}px`,
    };
  });

  constructor() {
    effect((onCleanup) => {
      const isOpen = this.open();
      if (!isOpen || !isPlatformBrowser(this.platformId)) {
        this.pos.set(null);
        return;
      }

      const place = () => {
        const trigger = this.triggerEl()?.nativeElement;
        if (!trigger) return;
        const r = trigger.getBoundingClientRect();
        const vw = window.innerWidth;
        const w = this.width();
        let left = this.align() === 'end' ? r.right - w : r.left;
        left = Math.max(8, Math.min(left, vw - w - 8));
        const ph = this.panelEl()?.nativeElement.offsetHeight ?? 0;
        let top = r.bottom + 6;
        if (ph && top + ph > window.innerHeight - 8 && r.top - ph - 6 > 8) {
          top = r.top - ph - 6;
        }
        this.pos.set({ top, left });
      };

      const raf = requestAnimationFrame(() => {
        place();
        const first = this.panelEl()?.nativeElement.querySelector<HTMLElement>(
          '[role=menuitem],[role=option],[role=menuitemcheckbox],button',
        );
        first?.focus();
      });

      const onDown = (e: MouseEvent) => {
        const target = e.target as Node;
        if (
          this.panelEl()?.nativeElement.contains(target) ||
          this.triggerEl()?.nativeElement.contains(target)
        ) {
          return;
        }
        this.close(false);
      };

      const onKey = (e: KeyboardEvent) => {
        if (e.key === 'Escape') {
          this.close(true);
        }
      };

      const onScroll = (e: Event) => {
        if (this.panelEl()?.nativeElement.contains(e.target as Node)) return;
        place();
      };

      document.addEventListener('mousedown', onDown);
      document.addEventListener('keydown', onKey);
      window.addEventListener('scroll', onScroll, true);
      window.addEventListener('resize', place);

      onCleanup(() => {
        cancelAnimationFrame(raf);
        document.removeEventListener('mousedown', onDown);
        document.removeEventListener('keydown', onKey);
        window.removeEventListener('scroll', onScroll, true);
        window.removeEventListener('resize', place);
      });
    });

    this.destroyRef.onDestroy(() => {
      this.pos.set(null);
    });
  }

  toggle(): void {
    this.open.update((v) => !v);
  }

  close(restoreFocus = true): void {
    if (!this.open()) return;
    this.open.set(false);
    this.closed.emit();
    if (restoreFocus && isPlatformBrowser(this.platformId)) {
      const btn = this.triggerEl()?.nativeElement.querySelector<HTMLElement>('button,[tabindex]');
      btn?.focus();
    }
  }

  onPanelKeydown(e: KeyboardEvent): void {
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
    const panel = this.panelEl()?.nativeElement;
    if (!panel || !isPlatformBrowser(this.platformId)) return;
    const items = Array.from(
      panel.querySelectorAll<HTMLElement>('[role=menuitem],[role=option],[role=menuitemcheckbox]'),
    );
    if (!items.length) return;
    e.preventDefault();
    const idx = items.indexOf(document.activeElement as HTMLElement);
    const next =
      e.key === 'ArrowDown'
        ? (idx + 1) % items.length
        : (idx - 1 + items.length) % items.length;
    items[next]?.focus();
  }
}
