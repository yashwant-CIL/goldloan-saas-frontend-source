import {
  Component,
  Input,
  Output,
  EventEmitter,
  ChangeDetectionStrategy,
  inject,
  signal,
  OnInit,
  OnDestroy,
  HostListener,
  ElementRef,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { ToastState, TOAST_ICONS } from './toast.types';

/**
 * ToastComponent - Individual toast notification item
 *
 * Features:
 * - Rich content layout with icon, title, description, action
 * - Auto-dismiss timer with pause on hover/focus
 * - Swipe to dismiss gesture support
 * - Promise state morphing animations
 * - Keyboard accessibility (Escape to dismiss)
 */
@Component({
  selector: 'app-toast',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './toast.component.html',
  styleUrl: './toast.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ToastComponent implements OnInit, OnDestroy {
  @Input({ required: true }) toast!: ToastState;
  @Input() index: number = 0;
  @Input() isExpanded: boolean = false;
  @Input() totalVisible: number = 1;

  @Output() dismissed = new EventEmitter<string>();

  private elementRef = inject(ElementRef);
  private timeoutId: ReturnType<typeof setTimeout> | null = null;
  private remainingTime = 0;
  private startTime = 0;

  // Swipe state
  swipeOffset = signal(0);
  isDragging = signal(false);
  private dragStartX = 0;
  private readonly SWIPE_THRESHOLD = 100;

  // Focus state
  isPaused = signal(false);

  get icon(): string {
    if (this.toast.icon) return this.toast.icon;
    return TOAST_ICONS[this.toast.type] || '';
  }

  get typeClasses(): string {
    const base = 'toast-item';
    const typeClass = `toast-${this.toast.type}`;
    const themeClass = this.toast.theme === 'rich' ? 'toast-rich' : '';
    return `${base} ${typeClass} ${themeClass}`.trim();
  }

  get stackStyles(): Record<string, string> {
    if (this.isExpanded) {
      return {};
    }

    const scale = Math.max(0.9, 1 - this.index * 0.05);
    const translateY = this.index * 12;
    const opacity = Math.max(0.6, 1 - this.index * 0.15);
    const zIndex = 100 - this.index * 10;

    return {
      transform: `scale(${scale}) translateY(${translateY}px) translateX(${this.swipeOffset()}px)`,
      opacity: this.index < 3 ? `${opacity}` : '0',
      'z-index': `${zIndex}`,
      'pointer-events': this.index === 0 ? 'auto' : 'none',
    };
  }

  ngOnInit(): void {
    this.startTimer();
  }

  ngOnDestroy(): void {
    this.clearTimer();
  }

  @HostListener('mouseenter')
  onMouseEnter(): void {
    this.pauseTimer();
  }

  @HostListener('mouseleave')
  onMouseLeave(): void {
    this.resumeTimer();
  }

  @HostListener('focus')
  onFocus(): void {
    this.pauseTimer();
  }

  @HostListener('blur')
  onBlur(): void {
    this.resumeTimer();
  }

  @HostListener('keydown.escape')
  onEscape(): void {
    if (this.toast.dismissible) {
      this.dismiss();
    }
  }

  // Swipe gesture handlers
  onDragStart(event: MouseEvent | TouchEvent): void {
    if (!this.toast.dismissible) return;

    this.isDragging.set(true);
    this.dragStartX = this.getClientX(event);
    this.pauseTimer();
  }

  onDragMove(event: MouseEvent | TouchEvent): void {
    if (!this.isDragging()) return;

    const currentX = this.getClientX(event);
    const diff = currentX - this.dragStartX;
    this.swipeOffset.set(diff);
  }

  onDragEnd(): void {
    if (!this.isDragging()) return;

    this.isDragging.set(false);

    if (Math.abs(this.swipeOffset()) > this.SWIPE_THRESHOLD) {
      // Swipe threshold reached - dismiss
      this.dismiss();
    } else {
      // Reset position
      this.swipeOffset.set(0);
      this.resumeTimer();
    }
  }

  dismiss(): void {
    this.dismissed.emit(this.toast.id);
  }

  onActionClick(): void {
    if (this.toast.action) {
      this.toast.action.onClick();
      this.dismiss();
    }
  }

  private startTimer(): void {
    if (this.toast.duration <= 0) return;

    this.remainingTime = this.toast.duration;
    this.startTime = Date.now();

    this.timeoutId = setTimeout(() => {
      this.dismiss();
    }, this.remainingTime);
  }

  private pauseTimer(): void {
    if (this.timeoutId) {
      clearTimeout(this.timeoutId);
      this.timeoutId = null;
      this.remainingTime -= Date.now() - this.startTime;
    }
    this.isPaused.set(true);
  }

  private resumeTimer(): void {
    this.isPaused.set(false);
    if (this.remainingTime > 0) {
      this.startTime = Date.now();
      this.timeoutId = setTimeout(() => {
        this.dismiss();
      }, this.remainingTime);
    }
  }

  private clearTimer(): void {
    if (this.timeoutId) {
      clearTimeout(this.timeoutId);
      this.timeoutId = null;
    }
  }

  private getClientX(event: MouseEvent | TouchEvent): number {
    return 'touches' in event ? event.touches[0].clientX : event.clientX;
  }

  get isLoading(): boolean {
    return this.toast.type === 'loading' || this.toast.promiseState === 'pending';
  }
}
