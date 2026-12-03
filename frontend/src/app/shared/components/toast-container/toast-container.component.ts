import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ToastService } from '../../services/toast.service';

@Component({
  selector: 'app-toast-container',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="fixed top-4 right-4 z-50 flex flex-col gap-2.5 max-w-sm w-full pointer-events-none">
      @for (toast of toastService.toasts(); track toast.id) {
        <div
          class="pointer-events-auto rounded-xl border px-4 py-3 shadow-lg backdrop-blur-sm animate-fade-in flex items-start justify-between gap-3"
          [ngClass]="{
            'bg-emerald-50 border-emerald-200 text-emerald-900': toast.type === 'success',
            'bg-rose-50 border-rose-200 text-rose-900': toast.type === 'error',
            'bg-amber-50 border-amber-200 text-amber-900': toast.type === 'warning',
            'bg-blue-50 border-blue-200 text-blue-900': toast.type === 'info'
          }"
        >
          <div class="text-xs leading-relaxed">
            <div class="font-bold text-sm">{{ toast.title }}</div>
            @if (toast.description) {
              <div class="mt-0.5 opacity-85">{{ toast.description }}</div>
            }
          </div>
          <button
            type="button"
            (click)="toastService.dismiss(toast.id)"
            class="text-xs font-bold opacity-60 hover:opacity-100 px-1 cursor-pointer"
          >
            ✕
          </button>
        </div>
      }
    </div>
  `,
})
export class ToastContainerComponent {
  readonly toastService = inject(ToastService);
}

