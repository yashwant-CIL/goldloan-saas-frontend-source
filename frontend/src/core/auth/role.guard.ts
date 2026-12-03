import { inject } from '@angular/core';
import { ActivatedRouteSnapshot, CanActivateFn, Router, RouterStateSnapshot } from '@angular/router';
import { AuthService as CoreAuthService } from '../../app/core/auth/auth.service';
import { PermissionService } from './permission.service';

export const roleGuard: CanActivateFn = (
  route: ActivatedRouteSnapshot,
  state: RouterStateSnapshot,
) => {
  const coreAuth = inject(CoreAuthService);
  const permService = inject(PermissionService);
  const router = inject(Router);

  if (!coreAuth.isAuthenticated()) {
    return router.parseUrl('/login');
  }
  if (coreAuth.isPlatformAdmin()) {
    return router.parseUrl('/platform');
  }

  const targetUrl = state?.url || '';
  if (targetUrl && !permService.hasPageAccess(targetUrl, 'view')) {
    return router.parseUrl('/tenant');
  }

  const requiredAccess = route.data?.['access'] as string | undefined;
  if (!requiredAccess || permService.hasModuleAccess(requiredAccess)) {
    return true;
  }
  return router.parseUrl('/tenant');
};

