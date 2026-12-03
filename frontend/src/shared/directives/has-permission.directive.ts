import { Directive, Input, TemplateRef, ViewContainerRef, inject, effect } from '@angular/core';
import { AuthService } from '../../core/auth/auth.service';

/**
 * Structural directive to conditionally render elements based on user permissions.
 *
 * Usage:
 * <button *appHasPermission="'update_customer_contact'">Edit Contact</button>
 */
@Directive({
  selector: '[appHasPermission]',
  standalone: true,
})
export class HasPermissionDirective {
  private templateRef = inject(TemplateRef<unknown>);
  private viewContainer = inject(ViewContainerRef);
  private authService = inject(AuthService);
  private hasView = false;
  private permission: string = '';

  constructor() {
    // Automatically re-evaluate whenever the signal (currentUser) changes
    effect(() => {
      // Accessing currentUser signal inside effect registers dependencies
      this.authService.currentUser();
      this.updateView();
    });
  }

  @Input() set appHasPermission(permission: string) {
    this.permission = permission;
    this.updateView();
  }

  private updateView() {
    if (!this.permission) return;

    const hasPermission = this.authService.hasPermission(this.permission);

    if (hasPermission && !this.hasView) {
      this.viewContainer.createEmbeddedView(this.templateRef);
      this.hasView = true;
    } else if (!hasPermission && this.hasView) {
      this.viewContainer.clear();
      this.hasView = false;
    }
  }
}
