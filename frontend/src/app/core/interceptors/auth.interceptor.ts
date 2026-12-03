import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { AuthService } from '../auth/auth.service';

const PUBLIC_TENANT_PATHS = [
  '/api/v3/tenants/reference-data',
  '/api/v3/tenants/register',
  '/api/v3/tenants/validate-name',
  '/api/v3/tenants/registration/',
];

function createCorrelationId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `gl-${Date.now()}-${Math.random().toString(16).slice(2, 10)}`;
}

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  if (!req.url.includes('/api/')) {
    return next(req);
  }

  const isPublicTenantRoute = PUBLIC_TENANT_PATHS.some((p) => req.url.includes(p));
  const auth = inject(AuthService);

  let headers = req.headers;
  if (!headers.has('X-Correlation-Id')) {
    headers = headers.set('X-Correlation-Id', createCorrelationId());
  }

  if (!isPublicTenantRoute) {
    const token = auth.getAccessToken();
    if (token && !headers.has('Authorization')) {
      headers = headers.set('Authorization', `Bearer ${token}`);
    }
    const isAuthExchange = req.url.includes('/api/v3/auth/exchange');
    const tenantId = auth.getTenantId();
    if (!isAuthExchange && tenantId && !headers.has('X-Tenant-Id')) {
      headers = headers.set('X-Tenant-Id', tenantId);
    }
  }

  return next(req.clone({ headers }));
};

