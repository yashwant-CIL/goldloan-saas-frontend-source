import {
  Component,
  Input,
  ChangeDetectionStrategy,
  inject,
  signal,
  computed,
  HostListener,
  OnInit,
  OnDestroy,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { ToastService } from '../../../services/toast.service';
import { ToastComponent } from './toast.component';
import { ToastPosition } from './toast.types';

/**
 * ToastContainerComponent - Container for toast notifications
 *
 * Features:
 * - Position-based styling (6 positions)
 * - Sonner-style stacking (collapsed/expanded on hover)
 * - Responsive: Forces center positioning on mobile
 * - Keyboard shortcut: Alt+T to focus container
 * - Multiple container support via key
 */
@Component({
  selector: 'app-toast-container',
  standalone: true,
  imports: [CommonModule, ToastComponent],
  templateUrl: './toast-container.component.html',
  styleUrl: './toast-container.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ToastContainerComponent implements OnInit, OnDestroy {
  /** Container key for targeting specific container */
  @Input() key: string = 'default';

  /** Default position for toasts */
  @Input() position: ToastPosition = 'bottom-right';

  /** Maximum visible toasts */
  @Input() maxVisible: number = 3;

  private toastService = inject(ToastService);

  /** Expanded state (on hover) */
  isExpanded = signal(false);

  /** Check if mobile viewport */
  private isMobileQuery =
    typeof window !== 'undefined' ? window.matchMedia('(max-width: 640px)') : null;
  isMobile = signal(this.isMobileQuery?.matches ?? false);

  /** Visible toasts for this container */
  visibleToasts = computed(() => {
    const toasts = this.toastService.getToastsByKey(this.key)();
    return toasts.slice(0, this.maxVisible);
  });

  /** Queued count (beyond visible limit) */
  queuedCount = computed(() => {
    const total = this.toastService.getToastsByKey(this.key)().length;
    return Math.max(0, total - this.maxVisible);
  });

  /** Has any toasts */
  hasToasts = computed(() => this.visibleToasts().length > 0);

  /** Effective position (responsive) */
  effectivePosition = computed<ToastPosition>(() => {
    if (this.isMobile()) {
      // Force center on mobile
      return this.position.startsWith('top') ? 'top-center' : 'bottom-center';
    }
    return this.position;
  });

  /** Position classes */
  positionClasses = computed(() => {
    const pos = this.effectivePosition();
    const classes: string[] = ['toast-container'];

    // Vertical position
    if (pos.startsWith('top')) {
      classes.push('container-top');
    } else {
      classes.push('container-bottom');
    }

    // Horizontal position
    if (pos.endsWith('left')) {
      classes.push('container-left');
    } else if (pos.endsWith('right')) {
      classes.push('container-right');
    } else {
      classes.push('container-center');
    }

    // Mobile full-width
    if (this.isMobile()) {
      classes.push('container-mobile');
    }

    return classes.join(' ');
  });

  private mediaQueryHandler = (e: MediaQueryListEvent) => {
    this.isMobile.set(e.matches);
  };

  ngOnInit(): void {
    this.isMobileQuery?.addEventListener('change', this.mediaQueryHandler);
  }

  ngOnDestroy(): void {
    this.isMobileQuery?.removeEventListener('change', this.mediaQueryHandler);
  }

  // Keyboard shortcut: Alt+T to focus container
  @HostListener('document:keydown.alt.t', ['$event'])
  onAltT(event: Event): void {
    event.preventDefault();
    const container = document.querySelector(`[data-toast-container="${this.key}"]`) as HTMLElement;
    container?.focus();
  }

  onMouseEnter(): void {
    this.isExpanded.set(true);
  }

  onMouseLeave(): void {
    this.isExpanded.set(false);
  }

  onToastDismissed(id: string): void {
    this.toastService.dismiss(id);
  }

  trackById(_index: number, toast: { id: string }): string {
    return toast.id;
  }
}
