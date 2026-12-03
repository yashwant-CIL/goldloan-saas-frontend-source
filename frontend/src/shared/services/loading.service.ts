import { Injectable, signal, computed } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class LoadingService {
  private activeRequests = signal<number>(0);

  /** True when at least one HTTP request is in-flight */
  readonly isLoading = computed(() => this.activeRequests() > 0);

  /** Increment in-flight request count */
  show(): void {
    this.activeRequests.update((count) => count + 1);
  }

  /** Decrement in-flight request count */
  hide(): void {
    this.activeRequests.update((count) => Math.max(0, count - 1));
  }

  /** Reset in-flight count to zero */
  reset(): void {
    this.activeRequests.set(0);
  }
}
