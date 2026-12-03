import { Injectable, computed, inject, signal } from '@angular/core';
import { Observable, Subscription } from 'rxjs';
import { ToastService as AppToastService } from '../../app/shared/services/toast.service';
import { PromiseMessages, TOAST_DEFAULTS, ToastConfig, ToastState } from '../components/atomic/alert/toast.types';

@Injectable({ providedIn: 'root' })
export class ToastService {
  private readonly appToast = inject(AppToastService);
  private readonly VISIBLE_LIMIT = 3;
  private _toasts = signal<ToastState[]>([]);
  readonly toasts = this._toasts.asReadonly();

  getToastsByKey(key: string = 'default') {
    return computed(() => this._toasts().filter((t) => t.key === key));
  }

  getVisibleToasts(key: string = 'default') {
    return computed(() =>
      this._toasts()
        .filter((t) => t.key === key)
        .slice(0, this.VISIBLE_LIMIT)
    );
  }

  getQueuedCount(key: string = 'default') {
    return computed(() => {
      const count = this._toasts().filter((t) => t.key === key).length;
      return Math.max(0, count - this.VISIBLE_LIMIT);
    });
  }

  show(config: ToastConfig): string {
    const id = config.id || `toast-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
    const toast: ToastState = {
      ...TOAST_DEFAULTS,
      ...config,
      id,
      key: config.key || 'default',
      type: config.type || 'default',
      description: config.description || '',
      icon: config.icon || '',
      createdAt: Date.now(),
    };
    this._toasts.update((toasts) => [toast, ...toasts]);
    return id;
  }

  success(title: string, options?: Partial<Omit<ToastConfig, 'type' | 'title'>>): string {
    this.appToast.success(title, options);
    return this.show({ ...options, title, type: 'success' });
  }

  error(title: string, options?: Partial<Omit<ToastConfig, 'type' | 'title'>>): string {
    this.appToast.error(title, options);
    return this.show({ ...options, title, type: 'error', duration: 6000 });
  }

  warning(title: string, options?: Partial<Omit<ToastConfig, 'type' | 'title'>>): string {
    this.appToast.warning(title, options);
    return this.show({ ...options, title, type: 'warning' });
  }

  info(title: string, options?: Partial<Omit<ToastConfig, 'type' | 'title'>>): string {
    this.appToast.info(title, options);
    return this.show({ ...options, title, type: 'info' });
  }

  loading(title: string, options?: Partial<Omit<ToastConfig, 'type' | 'title'>>): string {
    return this.show({ ...options, title, type: 'loading', duration: 0, dismissible: false });
  }

  promise<T>(
    observable$: Observable<T>,
    messages: PromiseMessages<T>,
    options?: Partial<Omit<ToastConfig, 'type' | 'title'>>
  ): Subscription {
    const id = this.loading(messages.loading, options);
    return observable$.subscribe({
      next: (data) => {
        const msg = typeof messages.success === 'function' ? messages.success(data) : messages.success;
        this.appToast.success(msg);
        this.update(id, { title: msg, type: 'success', duration: TOAST_DEFAULTS.duration, dismissible: true });
      },
      error: (err) => {
        const msg = typeof messages.error === 'function' ? messages.error(err) : messages.error;
        this.appToast.error(msg);
        this.update(id, { title: msg, type: 'error', duration: 6000, dismissible: true });
      },
    });
  }

  update(id: string, config: Partial<ToastConfig>): void {
    this._toasts.update((toasts) =>
      toasts.map((toast) =>
        toast.id === id ? { ...toast, ...config, type: config.type || toast.type, title: config.title || toast.title } : toast
      )
    );
  }

  dismiss(id: string): void {
    const toast = this._toasts().find((t) => t.id === id);
    if (toast?.onDismiss) toast.onDismiss();
    this._toasts.update((toasts) => toasts.filter((t) => t.id !== id));
  }

  dismissAll(key?: string): void {
    if (key) {
      this._toasts.update((toasts) => toasts.filter((t) => t.key !== key));
    } else {
      this._toasts.set([]);
    }
  }
}
