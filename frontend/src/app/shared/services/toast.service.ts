import { Injectable, signal } from '@angular/core';

export interface ToastMessage {
  id: number;
  type: 'success' | 'error' | 'info' | 'warning';
  title: string;
  description?: string;
}

@Injectable({ providedIn: 'root' })
export class ToastService {
  private nextId = 1;
  readonly toasts = signal<ToastMessage[]>([]);

  success(title: string, opts?: string | { description?: string }): void {
    this.push('success', title, typeof opts === 'string' ? opts : opts?.description);
  }

  error(title: string, opts?: string | { description?: string }): void {
    this.push('error', title, typeof opts === 'string' ? opts : opts?.description);
  }

  info(title: string, opts?: string | { description?: string }): void {
    this.push('info', title, typeof opts === 'string' ? opts : opts?.description);
  }

  warning(title: string, opts?: string | { description?: string }): void {
    this.push('warning', title, typeof opts === 'string' ? opts : opts?.description);
  }

  dismiss(id: number): void {
    this.toasts.update((list) => list.filter((t) => t.id !== id));
  }

  private push(type: ToastMessage['type'], title: string, description?: string): void {
    const id = this.nextId++;
    this.toasts.update((list) => [...list, { id, type, title, description }]);
    setTimeout(() => this.dismiss(id), 5500);
  }
}
