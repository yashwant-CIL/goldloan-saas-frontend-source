import { DestroyRef, Injectable, PLATFORM_ID, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

export interface ToastAction {
  label: string;
  onClick: () => void;
}

export interface ToastItem {
  id: number;
  text: string;
  tone: 'ok' | 'info' | 'bad';
  action?: ToastAction;
}

@Injectable({ providedIn: 'root' })
export class ToastService {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly destroyRef = inject(DestroyRef);
  private readonly timers = new Map<number, number>();
  private seq = 0;

  readonly toasts = signal<ToastItem[]>([]);

  constructor() {
    this.destroyRef.onDestroy(() => {
      if (isPlatformBrowser(this.platformId)) {
        for (const handle of this.timers.values()) {
          window.clearTimeout(handle);
        }
      }
      this.timers.clear();
    });
  }

  show(text: string, tone: ToastItem['tone'] = 'ok', action?: ToastAction): void {
    const id = ++this.seq;
    this.toasts.update((list) => [...list, { id, text, tone, action }]);

    if (isPlatformBrowser(this.platformId)) {
      const duration = action ? 6000 : 3200;
      const handle = window.setTimeout(() => this.dismiss(id), duration);
      this.timers.set(id, handle);
    }
  }

  triggerAction(toast: ToastItem): void {
    toast.action?.onClick();
    this.dismiss(toast.id);
  }

  dismiss(id: number): void {
    const handle = this.timers.get(id);
    if (handle !== undefined && isPlatformBrowser(this.platformId)) {
      window.clearTimeout(handle);
    }
    this.timers.delete(id);
    this.toasts.update((list) => list.filter((item) => item.id !== id));
  }
}
