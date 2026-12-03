import { Injectable, computed, inject } from '@angular/core';
import { AuthService } from './auth.service';

export interface AppWithStatus {
  status?: string;
  [key: string]: unknown;
}

@Injectable({ providedIn: 'root' })
export class PermissionService {
  private auth = inject(AuthService);
  private moduleSet = computed(() => new Set(this.auth.accessibleModules()));

  private readonly moduleToRouteMap: Record<string, string> = {
    'admin-console': '/admin-console',
    'new-application': '/maker/new-application',
    maker: '/maker/new-application',
    'customer-onboarding': '/maker/customer-onboarding-dashboard',
    'gold-appraiser': '/gold-appraiser/gold-appraiser-dashboard',
    checker: '/application-management-dashboard',
    'application-management-dashboard': '/application-management-dashboard',
    'loan-configuration': '/loan-configuration',
    'collection-recovery-dashboard': '/collection-recovery-dashboard',
    'audit-trail': '/audit-trail',
    reports: '/audit-trail',
  };

  hasPageAccess(route: string, action: 'view' | 'create' | 'update' | 'delete' = 'view'): boolean {
    if (!route) return true;
    const clean = route.split('?')[0].split('#')[0];
    // Never lock out superuser/admin from Roles & Page Permissions setup itself
    if (clean === '/admin-console/roles' && this.auth.hasRole(['TENANT_SUPER_ADMIN', 'TENANT_SUPERUSER', 'TENANT_ADMIN'])) {
      return true;
    }
    const explicit = this.auth.canPerformPageAction(clean, action);
    if (explicit !== null) {
      return explicit;
    }
    return this.hasModuleAccess('*') || this.hasModuleAccess('dashboard');
  }

  hasModuleAccess(moduleId: string): boolean {
    const mappedRoute = this.moduleToRouteMap[moduleId];
    if (mappedRoute) {
      const explicit = this.auth.canPerformPageAction(mappedRoute, 'view');
      if (explicit !== null) {
        return explicit;
      }
    }
    if (!moduleId || moduleId === 'common' || moduleId === 'dashboard') {
      return this.moduleSet().size > 0;
    }
    const set = this.moduleSet();
    if (set.has('*')) return true;
    if (set.has(moduleId)) return true;
    if (moduleId === 'pending-case' && set.has('pending-cases')) return true;
    if (moduleId === 'pending-cases' && set.has('pending-case')) return true;
    if (
      (moduleId === 'employee-registration' || moduleId === 'access-permission-setup') &&
      set.has('staff-management')
    ) {
      return true;
    }
    return false;
  }

  hasAction(moduleId: string, action: string): boolean {
    const act = action.toLowerCase();
    const mappedAction: 'view' | 'create' | 'update' | 'delete' =
      act === 'edit' ? 'update' : (['view', 'create', 'update', 'delete'].includes(act) ? (act as any) : 'view');
    const mappedRoute = this.moduleToRouteMap[moduleId] || (moduleId.startsWith('/') ? moduleId : '');
    if (mappedRoute) {
      const explicit = this.auth.canPerformPageAction(mappedRoute, mappedAction);
      if (explicit !== null) {
        return explicit;
      }
    }
    if (this.hasModuleAccess('*')) return true;
    const key = `${moduleId}_${act}`.toLowerCase();
    const perms = this.auth.permittedActions();
    if (perms.has(key)) return true;
    if (act === 'edit' && perms.has(`${moduleId}_update`.toLowerCase())) return true;
    if (act === 'update' && perms.has(`${moduleId}_edit`.toLowerCase())) return true;
    if (
      (moduleId === 'employee-registration' || moduleId === 'access-permission-setup') &&
      perms.has(`staff-management_${act}`.toLowerCase())
    ) {
      return true;
    }
    return false;
  }

  hasPermission(permissionName: string): boolean {
    if (this.hasModuleAccess('*')) return true;
    return this.auth.permittedActions().has(permissionName.toLowerCase());
  }

  hasRole(role: string): boolean {
    return this.auth.roles().includes(role);
  }

  hasResponsibility(responsibility: string): boolean {
    return this.auth.responsibilities().includes(responsibility);
  }

  canEditApplication(_app?: AppWithStatus | null): boolean {
    return this.hasAction('new-application', 'edit') || this.hasAction('new-application', 'update');
  }
}

