import { Injectable, computed, inject } from '@angular/core';
import { AuthService as CoreAuthService } from '../../app/core/auth/auth.service';

export interface MulyankCurrentUser {
  id: string;
  name: string;
  email: string;
  roles: string[];
  tenantId: string;
  tenantName?: string;
}

const MAKER_MODULES = [
  'dashboard',
  'common',
  'maker',
  'new-application',
  'customer-onboarding',
  'customer-onboarding-dashboard',
  'customer-onboarding-form',
  'kyc-detail-form',
  'customers',
  'kyc-verification',
  'reports',
];

const APPRAISER_MODULES = [
  'dashboard',
  'common',
  'gold-appraiser',
  'gold-appraiser-dashboard',
  'gold-appraiser-form',
  'gold-appraiser-review',
];

const CHECKER_MODULES = [
  'dashboard',
  'common',
  'checker',
  'checker-dashboard',
  'application-management-dashboard',
  'checker-application-management',
  'kyc-verification',
  'gold-appraiser',
  'gold-appraiser-review',
  'reports',
  'audit-trail',
];

const PRODUCT_MANAGER_MODULES = [
  'dashboard',
  'common',
  'product_manager',
  'loan-configuration',
  'review-loan-scheme',
  'scheme-configuration',
  'scheme-review',
  'maintenance',
  'reports',
];

const RECOVERY_OFFICER_MODULES = [
  'dashboard',
  'common',
  'officer-recovery-workflow',
  'rec-officer-dashboard',
  'officer-rec-cases',
  'officer-case-details',
  'officer-follow-up-manager',
  'officer-follow-up-activity-log',
  'officer-escalate-case',
  'officer-my-Escalations',
];

const RECOVERY_MANAGER_MODULES = [
  ...RECOVERY_OFFICER_MODULES,
  'manager-recovery-workflow',
  'collection-recovery-dashboard',
  'recovery-cases-workflow',
  'all-cases',
  'pending-case',
  'pending-cases',
  'assigned-cases',
  'escalated-cases',
  'closed-cases',
  'mgr-escalation-review',
  'recovery-officer-performance-dashboard',
  'officer-performance-recovery-dashboard',
  'reports',
  'audit-trail',
];

const ALL_OPERATIONAL_MODULES = [
  ...MAKER_MODULES,
  ...APPRAISER_MODULES,
  ...CHECKER_MODULES,
  ...PRODUCT_MANAGER_MODULES,
  ...RECOVERY_MANAGER_MODULES,
  'staff-management',
  'employee-registration',
  'access-permission-setup',
  'branch-registration',
];

/**
 * Adapter bridging Mulyank-App-Frontend layout, guards & directives
 * to the Keycloak + capability-session AuthService.
 */
@Injectable({ providedIn: 'root' })
export class AuthService {
  private coreAuth = inject(CoreAuthService);

  readonly currentUser = computed<MulyankCurrentUser | null>(() => {
    const s = this.coreAuth.session();
    if (!s) return null;
    return {
      id: s.username || s.email || 'user',
      name: s.displayName || s.username || 'User',
      email: s.email || '',
      roles: s.roles || [],
      tenantId: s.tenantId,
      tenantName: s.tenantName,
    };
  });

  readonly roles = computed<string[]>(() => this.coreAuth.session()?.roles ?? []);
  readonly activeResponsibility = this.coreAuth.activeResponsibility;

  setActiveResponsibility(code: string): void {
    this.coreAuth.setActiveResponsibility(code);
  }

  getResponsibilityHomeRoute(code?: string): string {
    return this.coreAuth.getResponsibilityHomeRoute(code);
  }

  readonly accessibleModules = computed<string[]>(() => {
    const s = this.coreAuth.session();
    if (!s) return [];
    const upperRoles = s.roles.map((r) => r.toUpperCase());
    if (
      upperRoles.some(
        (r) =>
          r.includes('TENANT_SUPER') ||
          r.includes('SUPER_ADMIN') ||
          r.includes('SUPERUSER') ||
          r.includes('TENANT_ADMIN') ||
          r === 'ADMIN' ||
          r === 'ROLE_ADMIN',
      ) ||
      s.permissions.some((p) =>
        ['TENANT.MANAGE', 'BRANCH.MANAGE', 'MEMBER.MANAGE', 'ROLE.MANAGE', '*'].includes(p),
      )
    ) {
      return ['*'];
    }

    const granted = new Set<string>([
      'dashboard',
      'common',
      ...(s.canAccess ?? []),
      ...s.permissions,
      ...s.roles,
    ]);

    const addAll = (mods: string[]) => mods.forEach((m) => granted.add(m));

    for (const r of upperRoles) {
      if (r.includes('BRANCH_MANAGER') || r === 'MANAGER' || r.includes('REGIONAL_MANAGER')) {
        addAll(ALL_OPERATIONAL_MODULES);
      } else if (r.includes('MAKER') || r.includes('LOAN_OFFICER') || r.includes('ONBOARD')) {
        addAll(MAKER_MODULES);
      } else if (
        r.includes('GOLD_APPRAISER') ||
        r.includes('APPRAISER') ||
        r.includes('EVALUATOR') ||
        r.includes('VALUER')
      ) {
        addAll(APPRAISER_MODULES);
      } else if (r.includes('CHECKER') || r.includes('APPROVER') || r.includes('SANCTION')) {
        addAll(CHECKER_MODULES);
      } else if (r.includes('PRODUCT_MANAGER') || r.includes('SCHEME')) {
        addAll(PRODUCT_MANAGER_MODULES);
      } else if (r.includes('RECOVERY_MANAGER') || r.includes('COLLECTION_MANAGER')) {
        addAll(RECOVERY_MANAGER_MODULES);
      } else if (r.includes('RECOVERY_OFFICER') || r.includes('COLLECTION_OFFICER') || r.includes('CASHIER')) {
        addAll(RECOVERY_OFFICER_MODULES);
      } else if (r.includes('COMPLIANCE') || r.includes('AUDITOR')) {
        addAll(['customers', 'kyc-verification', 'checker', 'checker-dashboard', 'application-management-dashboard', 'checker-application-management', 'recovery-cases-workflow', 'all-cases', 'reports', 'audit-trail']);
      }
    }

    if (s.permissions.includes('LOAN.APPROVE')) {
      addAll(CHECKER_MODULES);
    }
    if (s.permissions.includes('AUDIT.READ')) {
      addAll(['reports', 'audit-trail', 'checker-application-management']);
    }

    return Array.from(granted);
  });

  readonly permittedActions = computed<Set<string>>(() => {
    const perms = this.coreAuth.session()?.permissions ?? [];
    return new Set(perms.map((p) => p.toLowerCase()));
  });

  readonly responsibilities = computed<string[]>(() => {
    const s = this.coreAuth.session();
    if (!s) return [];
    const fromBackend = (s.responsibilities ?? []).map((r) => r.responsibility_code);
    return Array.from(new Set([...fromBackend, ...(s.roles ?? [])]));
  });

  readonly pagePermissions = computed(() => this.coreAuth.session()?.pagePermissions ?? []);

  canPerformPageAction(
    routeOrPath: string,
    action: 'view' | 'create' | 'update' | 'delete',
  ): boolean | null {
    return this.coreAuth.canPerformPageAction(routeOrPath, action);
  }

  hasAccess(accessId: string): boolean {
    const mods = this.accessibleModules();
    return mods.includes('*') || mods.includes(accessId);
  }

  hasPermission(permission: string): boolean {
    return this.hasAccess('*') || this.coreAuth.hasPermission(permission);
  }

  hasRole(roleOrRoles: string | string[]): boolean {
    const userRoles = this.roles().map((r) => r.toUpperCase());
    const wanted = Array.isArray(roleOrRoles) ? roleOrRoles : [roleOrRoles];
    return wanted.some((w) => userRoles.includes(w.toUpperCase()));
  }

  logout(): void {
    void this.coreAuth.logout(true);
  }
}
