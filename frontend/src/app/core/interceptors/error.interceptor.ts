import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, from, switchMap, throwError } from 'rxjs';
import { ToastService } from '../../shared/services/toast.service';
import { AuthService } from '../auth/auth.service';

export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const toast = inject(ToastService);
  const auth = inject(AuthService);
  const router = inject(Router);

  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      if (
        error.status === 401 &&
        req.url.includes('/api/') &&
        !req.url.includes('/api/v3/auth/') &&
        !req.headers.has('X-Gl-Retried')
      ) {
        return from(auth.refreshAccessToken()).pipe(
          switchMap((refreshed) => {
            if (refreshed) {
              const newToken = auth.getAccessToken();
              const retryHeaders = req.headers
                .set('Authorization', `Bearer ${newToken}`)
                .set('X-Gl-Retried', '1');
              return next(req.clone({ headers: retryHeaders }));
            }
            auth.clearSession();
            toast.warning('Session Expired', 'Please sign in again to continue.');
            if (!router.url.startsWith('/login') && !router.url.startsWith('/register')) {
              void router.navigateByUrl('/login');
            }
            return throwError(() => error);
          })
        );
      }

      const problem = typeof error.error === 'object' && error.error ? error.error : null;
      const title = problem?.error_description || problem?.title || error.statusText || 'Request failed';
      const detail = problem?.detail || problem?.message || error.message || 'An unexpected error occurred.';
      const code = problem?.code ? `[${problem.code}] ` : '';

      if (error.status === 401 && req.url.includes('/api/')) {
        auth.clearSession();
        toast.warning('Session Expired', 'Please sign in again to continue.');
        if (!router.url.startsWith('/login') && !router.url.startsWith('/register')) {
          void router.navigateByUrl('/login');
        }
      } else if (error.status !== 0 && !req.url.includes('/validate-name')) {
        toast.error(title, `${code}${detail}`);
      } else if (error.status === 0) {
        toast.error('Network Error', 'Unable to reach the Gold Loan SaaS Spring Boot backend API.');
      }

      return throwError(() => error);
    })
  );
};
