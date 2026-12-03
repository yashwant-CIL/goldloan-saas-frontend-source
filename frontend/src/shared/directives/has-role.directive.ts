import { Directive, Input, TemplateRef, ViewContainerRef, effect, inject } from '@angular/core';
import { AuthService } from '../../core/auth/auth.service';

/**
 * Structural directive to show/hide elements based on user roles securely.
 *
 * Usage:
 * <button *appHasRole="['ADMIN']">Delete</button>
 * <div *appHasRole="['ADMIN', 'Role 1']">Manager Options</div>
 */
@Directive({
  selector: '[appHasRole]',
  standalone: true,
})
export class HasRoleDirective {
  private authService = inject(AuthService);
  private templateRef = inject(TemplateRef);
  private viewContainer = inject(ViewContainerRef);

  private requiredRoles: string[] = [];
  private hasView = false;

  @Input() set appHasRole(roles: string[]) {
    this.requiredRoles = roles || [];
    this.updateView();
  }

  constructor() {
    // We use Angular's `effect()` to automatically re-evaluate the view
    // whenever the `currentUserSignal` inside `AuthService` changes.
    effect(() => {
      // Access the signal to track it for updates
      this.authService.currentUser();
      this.updateView();
    });
  }

  private updateView() {
    // If the element needs roles, check them against the auth service
    const hasAccess =
      this.requiredRoles.length === 0 || this.authService.hasRole(this.requiredRoles);

    if (hasAccess && !this.hasView) {
      // Add the template to the DOM
      this.viewContainer.createEmbeddedView(this.templateRef);
      this.hasView = true;
    } else if (!hasAccess && this.hasView) {
      // Remove the template from the DOM securely
      this.viewContainer.clear();
      this.hasView = false;
    }
  }
}
