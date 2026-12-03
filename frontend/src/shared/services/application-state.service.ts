import { Injectable, signal, effect } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class ApplicationStateService {
  private readonly STORAGE_KEY = 'mulyank_current_app_id';

  // Read initial value from session storage if it exists
  private currentId = signal<string | null>(this.getStoredId());

  readonly currentApplicationId = this.currentId.asReadonly();

  constructor() {
    // Automatically persist to session storage whenever the signal changes
    effect(() => {
      const id = this.currentId();
      if (id) {
        sessionStorage.setItem(this.STORAGE_KEY, id);
      } else {
        sessionStorage.removeItem(this.STORAGE_KEY);
      }
    });
  }

  /**
   * Set the current application ID and update the signal
   * @param id The application ID
   */
  setCurrentApplicationId(id: string | null): void {
    this.currentId.set(id);
  }

  /**
   * Get the current application ID
   */
  getCurrentApplicationId(): string | null {
    return this.currentId();
  }

  private getStoredId(): string | null {
    if (typeof window !== 'undefined' && window.sessionStorage) {
      return sessionStorage.getItem(this.STORAGE_KEY);
    }
    return null;
  }
}
