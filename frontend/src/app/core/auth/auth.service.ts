import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { API_ENDPOINTS } from '../api/api.config';
import { getAppEnv } from '../config/app-env';

const STORAGE_KEY = 'gl_saas_auth_session_v1';
const PKCE_TOTP_STORAGE_KEY = 'gl_pkce_totp_pending_v1';
const ACTIVE_RESPONSIBILITY_STORAGE_KEY = 'gl_active_responsibility';

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function isUuidLike(value: string | null | undefined): boolean {
  return Boolean(value && UUID_REGEX.test(value.trim()));
}

function decodeJwtClaims(token?: string): Record<string, any> | null {
  if (!token || !token.includes('.')) return null;
  try {
    const parts = token.split('.');
    if (parts.length < 2) return null;
    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const padded = base64 + '='.repeat((4 - (base64.length % 4)) % 4);
    const json = atob(padded);
    return JSON.parse(json) as Record<string, any>;
  } catch {
    return null;
  }
}

function formatEmailLocalPart(email?: string): string | null {
  if (!email || !email.includes('@')) return null;
  const local = email.split('@')[0]?.trim();
  if (!local || isUuidLike(local)) return null;
  return local
    .split(/[._-]+/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}

export function resolveHumanDisplayName(
  candidates: {
    memberDisplayName?: string | null;
    memberUsername?: string | null;
    accessToken?: string;
    fallbackUsername?: string | null;
    email?: string | null;
  }
): string {
  const claims = decodeJwtClaims(candidates.accessToken);
  const jwtFullName =
    (typeof claims?.['name'] === 'string' && claims['name'].trim()) ||
    [claims?.['given_name'], claims?.['family_name']].filter((x) => typeof x === 'string' && x.trim()).join(' ').trim() ||
    null;
  const jwtPreferred = typeof claims?.['preferred_username'] === 'string' ? claims['preferred_username'].trim() : null;
  const jwtEmail = typeof claims?.['email'] === 'string' ? claims['email'].trim() : null;

  const rawOptions = [
    candidates.memberDisplayName,
    jwtFullName,
    jwtPreferred,
    candidates.memberUsername,
    candidates.fallbackUsername,
    formatEmailLocalPart(candidates.email || jwtEmail || undefined),
  ];

  for (const opt of rawOptions) {
    const trimmed = typeof opt === 'string' ? opt.trim() : '';
    if (trimmed && !isUuidLike(trimmed)) {
      return trimmed;
    }
  }
  return 'Tenant User';
}

export interface PagePermissionEntry {
  page_route: string;
  responsibility_code?: string;
  can_view: boolean;
  can_create: boolean;
  can_update: boolean;
  can_delete: boolean;
}

export interface ResponsibilitySummary {
  responsibility_code: string;
  display_name: string;
  module?: string;
}

export interface StoredAuthSession {
  accessToken: string;
  refreshToken?: string;
  expiresAt?: number;
  tenantId: string;
  username?: string;
  displayName?: string;
  email?: string;
  tenantName?: string;
  tenantCode?: string;
  roles: string[];
  permissions: string[];
  canAccess?: string[];
  pagePermissions?: PagePermissionEntry[];
  responsibilities?: ResponsibilitySummary[];
}

export interface LoginCredentials {
  username: string;
  password: string;
  totp?: string;
  tenantId?: string;
}

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private http = inject(HttpClient);
  private router = inject(Router);
  private refreshPromise: Promise<boolean> | null = null;

  readonly session = signal<StoredAuthSession | null>(this.loadSession());
  readonly isAuthenticating = signal(false);
  readonly activeResponsibility = signal<string>(this.loadActiveResponsibility());

  readonly isAuthenticated = computed(() => {
    const s = this.session();
    if (!s?.accessToken) return false;
    if (s.expiresAt && Date.now() > s.expiresAt && !s.refreshToken) return false;
    return true;
  });

  readonly activeTenantId = computed(
    () => this.session()?.tenantId || getAppEnv().defaultTenantId
  );

  readonly isPlatformAdmin = computed(() => {
    const s = this.session();
    if (!s) return false;
    const uname = (s.username || '').trim().toLowerCase();
    const email = (s.email || '').trim().toLowerCase();
    if (uname === 'nilesh.admin' || email === 'nilesh@nileshparakh.com' || email.startsWith('nilesh.admin@')) {
      return true;
    }
    if (
      s.roles.some((r) => r.toUpperCase().includes('PLATFORM')) ||
      s.permissions.some((p) => p.startsWith('PLATFORM.'))
    ) {
      return true;
    }
    const claims = decodeJwtClaims(s.accessToken);
    const prefUser = typeof claims?.['preferred_username'] === 'string'
      ? claims['preferred_username'].trim().toLowerCase()
      : '';
    if (prefUser === 'nilesh.admin') {
      return true;
    }
    const realmRoles: string[] = Array.isArray(claims?.['realm_access']?.['roles'])
      ? claims!['realm_access']['roles']
      : [];
    return realmRoles.some((r) => String(r).toUpperCase().includes('PLATFORM'));
  });

  readonly isTenantAdmin = computed(() => {
    const s = this.session();
    if (!s || this.isPlatformAdmin()) return false;
    return (
      s.roles.some((r) => r.includes('TENANT_ADMIN') || r.includes('SUPER_ADMIN') || r.includes('ADMIN')) ||
      s.permissions.some((p) => p.startsWith('TENANT.') || p.startsWith('MEMBER.') || p.startsWith('BRANCH.'))
    );
  });

  getAccessToken(): string | null {
    return this.session()?.accessToken ?? null;
  }

  getTenantId(): string {
    return this.session()?.tenantId || getAppEnv().defaultTenantId;
  }

  hasPermission(permission: string): boolean {
    const perms = this.session()?.permissions ?? [];
    return perms.includes(permission) || perms.includes('*');
  }

  getPagePermission(routeOrPath: string): PagePermissionEntry | null {
    const entries = this.session()?.pagePermissions ?? [];
    if (entries.length === 0 || !routeOrPath) return null;
    const clean = routeOrPath.split('?')[0].split('#')[0];
    const exact = entries.find((e) => e.page_route === clean);
    if (exact) return exact;
    // Longest prefix match (e.g. /maker/new-application/create -> /maker/new-application)
    let best: PagePermissionEntry | null = null;
    for (const e of entries) {
      if (e.page_route && clean.startsWith(e.page_route + '/')) {
        if (!best || e.page_route.length > best.page_route.length) {
          best = e;
        }
      }
    }
    return best;
  }

  canPerformPageAction(
    routeOrPath: string,
    action: 'view' | 'create' | 'update' | 'delete',
  ): boolean | null {
    const entry = this.getPagePermission(routeOrPath);
    if (!entry) return null;
    switch (action) {
      case 'view':
        return Boolean(entry.can_view);
      case 'create':
        return Boolean(entry.can_create);
      case 'update':
        return Boolean(entry.can_update);
      case 'delete':
        return Boolean(entry.can_delete);
    }
  }

  setActiveResponsibility(code: string): void {
    const normalized = (code || '').trim().toUpperCase() || 'ADMIN_CONSOLE';
    this.activeResponsibility.set(normalized);
    try {
      sessionStorage.setItem(ACTIVE_RESPONSIBILITY_STORAGE_KEY, normalized);
    } catch {
      // Ignore storage errors
    }
  }

  getResponsibilityHomeRoute(code?: string): string {
    const active = (code || this.activeResponsibility() || '').trim().toUpperCase();
    switch (active) {
      case 'ADMIN_CONSOLE':
        return '/admin-console';
      case 'BRANCH_MANAGER':
        return '/dashboard';
      case 'MAKER':
        return '/maker/new-application';
      case 'EVALUATOR':
        return '/gold-appraiser/gold-appraiser-dashboard';
      case 'CHECKER':
        return '/application-management-dashboard';
      case 'RECOVERY_MANAGER':
        return '/collection-recovery-dashboard';
      case 'RECOVERY_OFFICER':
        return '/rec-officer-dashboard';
      default:
        return this.isTenantAdmin() ? '/admin-console' : '/dashboard';
    }
  }

  private loadActiveResponsibility(): string {
    try {
      const saved = sessionStorage.getItem(ACTIVE_RESPONSIBILITY_STORAGE_KEY);
      if (saved && saved.trim()) {
        return saved.trim().toUpperCase();
      }
    } catch {
      // Ignore storage errors
    }
    return '';
  }

  async login(credentials: LoginCredentials): Promise<StoredAuthSession> {
    this.isAuthenticating.set(true);
    const env = getAppEnv();
    const requestedTenantId = credentials.tenantId?.trim() || undefined;

    try {
      const tokenUrl = `${env.keycloakUrl}/realms/${env.keycloakRealm}/protocol/openid-connect/token`;
      let body = new HttpParams()
        .set('grant_type', 'password')
        .set('client_id', env.keycloakClientId)
        .set('username', credentials.username.trim())
        .set('password', credentials.password);

      if (credentials.totp?.trim()) {
        body = body.set('totp', credentials.totp.trim());
      }

      const tokenResp = await firstValueFrom(
        this.http.post<{
          access_token: string;
          refresh_token?: string;
          expires_in?: number;
        }>(tokenUrl, body.toString(), {
          headers: new HttpHeaders({ 'Content-Type': 'application/x-www-form-urlencoded' }),
        })
      );

      return await this.establishBackendSession(
        tokenResp.access_token,
        tokenResp.refresh_token,
        tokenResp.expires_in,
        requestedTenantId,
        credentials.username.trim()
      );
    } finally {
      this.isAuthenticating.set(false);
    }
  }

  async refreshAccessToken(): Promise<boolean> {
    if (this.refreshPromise) {
      return this.refreshPromise;
    }

    const current = this.session();
    if (!current?.refreshToken) {
      return false;
    }

    this.refreshPromise = (async () => {
      try {
        const env = getAppEnv();
        const tokenUrl = `${env.keycloakUrl}/realms/${env.keycloakRealm}/protocol/openid-connect/token`;
        const body = new HttpParams()
          .set('grant_type', 'refresh_token')
          .set('client_id', env.keycloakClientId)
          .set('refresh_token', current.refreshToken!);

        const tokenResp = await firstValueFrom(
          this.http.post<{
            access_token: string;
            refresh_token?: string;
            expires_in?: number;
          }>(tokenUrl, body.toString(), {
            headers: new HttpHeaders({ 'Content-Type': 'application/x-www-form-urlencoded' }),
          })
        );

        const apiUrl = (path: string) => `${env.apiBaseUrl}${path}`;
        const authHeaders = new HttpHeaders({
          Authorization: `Bearer ${tokenResp.access_token}`,
          'X-Tenant-Id': current.tenantId,
        });

        await firstValueFrom(
          this.http.post<unknown>(apiUrl(API_ENDPOINTS.AUTH.REFRESH), {}, { headers: authHeaders })
        ).catch(() =>
          firstValueFrom(
            this.http.post<unknown>(apiUrl(API_ENDPOINTS.AUTH.EXCHANGE), {}, { headers: authHeaders })
          )
        );

        this.persistSession({
          ...current,
          accessToken: tokenResp.access_token,
          refreshToken: tokenResp.refresh_token ?? current.refreshToken,
          expiresAt: tokenResp.expires_in ? Date.now() + tokenResp.expires_in * 1000 : current.expiresAt,
        });
        return true;
      } catch {
        this.clearSession();
        return false;
      } finally {
        this.refreshPromise = null;
      }
    })();

    return this.refreshPromise;
  }

  async switchTenant(tenantId: string, tenantName?: string, tenantCode?: string): Promise<void> {
    const current = this.session();
    if (!current?.accessToken) return;
    const env = getAppEnv();
    const apiUrl = (path: string) => `${env.apiBaseUrl}${path}`;
    const authHeaders = new HttpHeaders({
      Authorization: `Bearer ${current.accessToken}`,
      'X-Tenant-Id': tenantId,
    });
    await firstValueFrom(
      this.http.post<unknown>(apiUrl(API_ENDPOINTS.AUTH.EXCHANGE), {}, { headers: authHeaders })
    );
    this.persistSession({
      ...current,
      tenantId,
      tenantName: tenantName ?? current.tenantName,
      tenantCode: tenantCode ?? current.tenantCode,
    });
    await this.refreshIdentity();
  }

  async refreshIdentity(): Promise<void> {
    if (!this.isAuthenticated()) return;
    const env = getAppEnv();
    const apiUrl = (path: string) => `${env.apiBaseUrl}${path}`;
    const [meResp, permsResp] = await Promise.all([
      firstValueFrom(this.http.get<Record<string, any>>(apiUrl(API_ENDPOINTS.AUTH.ME))),
      firstValueFrom(this.http.get<Record<string, any>>(apiUrl(API_ENDPOINTS.AUTH.ME_PERMISSIONS))),
    ]);

    const current = this.session();
    if (!current) return;

    const roles = Array.isArray(permsResp['roles'])
      ? permsResp['roles'].map((r: any) => String(r.role_code || r.display_name || r))
      : current.roles;
    const permissions = Array.isArray(permsResp['permissions'])
      ? permsResp['permissions'].map((p: any) => String(p))
      : current.permissions;
    const canAccess = Array.isArray(permsResp['can_access'])
      ? permsResp['can_access'].map((m: any) => String(m))
      : current.canAccess;
    const pagePermissions = Array.isArray(permsResp['page_permissions'])
      ? (permsResp['page_permissions'] as PagePermissionEntry[])
      : current.pagePermissions;
    const responsibilities = Array.isArray(permsResp['responsibilities'])
      ? (permsResp['responsibilities'] as ResponsibilitySummary[])
      : current.responsibilities;

    const resolvedDisplayName = resolveHumanDisplayName({
      memberDisplayName: meResp['member']?.['display_name'],
      memberUsername: meResp['member']?.['username'],
      accessToken: current.accessToken,
      fallbackUsername: current.username,
      email: meResp['member']?.['email'] ?? current.email,
    });
    const rawUsername = meResp['member']?.['username'] ?? current.username;

    this.persistSession({
      ...current,
      username: isUuidLike(rawUsername) ? resolvedDisplayName : rawUsername,
      displayName: resolvedDisplayName,
      email: meResp['member']?.['email'] ?? current.email,
      tenantName: meResp['tenant']?.['display_name'] ?? current.tenantName,
      tenantCode: meResp['tenant']?.['tenant_code'] ?? current.tenantCode,
      roles,
      permissions,
      canAccess,
      pagePermissions,
      responsibilities,
    });
  }

  async logout(navigateToLogin = true): Promise<void> {
    const current = this.session();
    if (current?.accessToken) {
      try {
        const url = `${getAppEnv().apiBaseUrl}${API_ENDPOINTS.AUTH.REVOKE}`;
        await firstValueFrom(this.http.post(url, {}));
      } catch {
        // Ignore errors when revoking expired session
      }
    }
    this.clearSession();
    if (navigateToLogin) {
      await this.router.navigateByUrl('/login');
    }
  }

  clearSession(): void {
    this.session.set(null);
    this.activeResponsibility.set('');
    try {
      localStorage.removeItem(STORAGE_KEY);
      sessionStorage.removeItem(ACTIVE_RESPONSIBILITY_STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
  }

  /**
   * Launches Keycloak's official PKCE S256 Authorization flow with kc_action=CONFIGURE_TOTP
   * so a newly approved Tenant Superuser or staff user can enroll Microsoft Authenticator (QR code)
   * and return seamlessly to /login.
   */
  async launchTotpSetup(username?: string, tenantId?: string): Promise<void> {
    const env = getAppEnv();
    const verifier = this.randomBase64Url(48);
    const challenge = await this.pkceChallenge(verifier);
    const redirectUri = `${window.location.origin}/login`;
    const resolvedTenantId = tenantId?.trim() || '';

    try {
      sessionStorage.setItem(
        PKCE_TOTP_STORAGE_KEY,
        JSON.stringify({
          verifier,
          redirectUri,
          tenantId: resolvedTenantId,
          username: username?.trim() || '',
        })
      );
    } catch {
      // Ignore storage errors
    }

    const params = new URLSearchParams({
      client_id: env.keycloakClientId,
      response_type: 'code',
      scope: 'openid',
      redirect_uri: redirectUri,
      code_challenge: challenge,
      code_challenge_method: 'S256',
      kc_action: 'CONFIGURE_TOTP',
    });
    if (username?.trim()) {
      params.set('login_hint', username.trim());
    }
    window.location.href = `${env.keycloakUrl}/realms/${env.keycloakRealm}/protocol/openid-connect/auth?${params.toString()}`;
  }

  hasPendingPkceCallback(): { tenantId?: string; username?: string } | null {
    try {
      const raw = sessionStorage.getItem(PKCE_TOTP_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as { tenantId?: string; username?: string }) : null;
    } catch {
      return null;
    }
  }

  async completePkceLogin(code: string): Promise<StoredAuthSession> {
    this.isAuthenticating.set(true);
    const env = getAppEnv();
    let pending: { verifier: string; redirectUri: string; tenantId: string; username?: string } | null = null;
    try {
      const raw = sessionStorage.getItem(PKCE_TOTP_STORAGE_KEY);
      if (raw) {
        pending = JSON.parse(raw);
        sessionStorage.removeItem(PKCE_TOTP_STORAGE_KEY);
      }
    } catch {
      // Ignore storage errors
    }

    if (!pending?.verifier) {
      this.isAuthenticating.set(false);
      throw new Error('Missing PKCE session state. Please sign in again.');
    }

    try {
      const tokenUrl = `${env.keycloakUrl}/realms/${env.keycloakRealm}/protocol/openid-connect/token`;
      const body = new HttpParams()
        .set('grant_type', 'authorization_code')
        .set('client_id', env.keycloakClientId)
        .set('code', code)
        .set('redirect_uri', pending.redirectUri)
        .set('code_verifier', pending.verifier);

      const tokenResp = await firstValueFrom(
        this.http.post<{
          access_token: string;
          refresh_token?: string;
          expires_in?: number;
        }>(tokenUrl, body.toString(), {
          headers: new HttpHeaders({ 'Content-Type': 'application/x-www-form-urlencoded' }),
        })
      );

      return await this.establishBackendSession(
        tokenResp.access_token,
        tokenResp.refresh_token,
        tokenResp.expires_in,
        pending.tenantId?.trim() || undefined,
        pending.username || ''
      );
    } finally {
      this.isAuthenticating.set(false);
    }
  }

  private randomBase64Url(length: number): string {
    const bytes = new Uint8Array(length);
    crypto.getRandomValues(bytes);
    return this.toBase64Url(bytes);
  }

  private async pkceChallenge(verifier: string): Promise<string> {
    const data = new TextEncoder().encode(verifier);
    const digest = await crypto.subtle.digest('SHA-256', data);
    return this.toBase64Url(new Uint8Array(digest));
  }

  private toBase64Url(bytes: Uint8Array): string {
    let bin = '';
    for (const b of bytes) bin += String.fromCharCode(b);
    return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }

  private async establishBackendSession(
    accessToken: string,
    refreshToken: string | undefined,
    expiresIn: number | undefined,
    tenantId: string | undefined,
    fallbackUsername: string
  ): Promise<StoredAuthSession> {
    const env = getAppEnv();
    const apiUrl = (path: string) => `${env.apiBaseUrl}${path}`;
    let exchangeHeaders = new HttpHeaders({
      Authorization: `Bearer ${accessToken}`,
    });
    if (tenantId) {
      exchangeHeaders = exchangeHeaders.set('X-Tenant-Id', tenantId);
    }

    const exchangeResp = await firstValueFrom(
      this.http.post<Record<string, any>>(apiUrl(API_ENDPOINTS.AUTH.EXCHANGE), {}, { headers: exchangeHeaders })
    );

    if (exchangeResp && exchangeResp['ok'] === false) {
      const code = String(exchangeResp['code'] || 'AUTH_EXCHANGE_FAILED');
      const msg = String(exchangeResp['message'] || 'Unable to establish backend session.');
      throw { error: { error: code, detail: `${code}: ${msg}`, message: msg } };
    }

    const resolvedTenantId = String(exchangeResp?.['tenant_id'] || tenantId || env.defaultTenantId);
    const authHeaders = new HttpHeaders({
      Authorization: `Bearer ${accessToken}`,
      'X-Tenant-Id': resolvedTenantId,
    });

    const [meResp, permsResp] = await Promise.all([
      firstValueFrom(this.http.get<Record<string, any>>(apiUrl(API_ENDPOINTS.AUTH.ME), { headers: authHeaders })),
      firstValueFrom(
        this.http.get<Record<string, any>>(apiUrl(API_ENDPOINTS.AUTH.ME_PERMISSIONS), { headers: authHeaders })
      ).catch(() => ({ roles: [], permissions: [], can_access: [] }) as Record<string, any>),
    ]);

    const rolesList = Array.isArray(permsResp['roles'])
      ? permsResp['roles'].map((r: any) => String(r.role_code || r.display_name || r))
      : [];
    const permissionsList = Array.isArray(permsResp['permissions'])
      ? permsResp['permissions'].map((p: any) => String(p))
      : [];
    const canAccessList = Array.isArray(permsResp['can_access'])
      ? permsResp['can_access'].map((m: any) => String(m))
      : [];
    const pagePermissions = Array.isArray(permsResp['page_permissions'])
      ? (permsResp['page_permissions'] as PagePermissionEntry[])
      : [];
    const responsibilities = Array.isArray(permsResp['responsibilities'])
      ? (permsResp['responsibilities'] as ResponsibilitySummary[])
      : [];

    const resolvedDisplayName = resolveHumanDisplayName({
      memberDisplayName: meResp['member']?.['display_name'],
      memberUsername: meResp['member']?.['username'],
      accessToken,
      fallbackUsername,
      email: meResp['member']?.['email'],
    });
    const rawUsername = meResp['member']?.['username'] ?? fallbackUsername;

    const newSession: StoredAuthSession = {
      accessToken,
      refreshToken,
      expiresAt: expiresIn ? Date.now() + expiresIn * 1000 : undefined,
      tenantId: resolvedTenantId,
      username: isUuidLike(rawUsername) ? resolvedDisplayName : rawUsername,
      displayName: resolvedDisplayName,
      email: meResp['member']?.['email'],
      tenantName: meResp['tenant']?.['display_name'],
      tenantCode: meResp['tenant']?.['tenant_code'],
      roles: rolesList,
      permissions: permissionsList,
      canAccess: canAccessList,
      pagePermissions,
      responsibilities,
    };

    this.persistSession(newSession);
    return newSession;
  }

  private persistSession(session: StoredAuthSession): void {
    this.session.set(session);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
    } catch {
      // Ignore storage errors
    }
  }

  // Previous session loader (returned null when no stored login session existed):
  // private loadSession(): StoredAuthSession | null {
  //   try {
  //     const raw = localStorage.getItem(STORAGE_KEY);
  //     if (!raw) return null;
  //     const parsed = JSON.parse(raw) as StoredAuthSession;
  //     if (parsed.expiresAt && Date.now() > parsed.expiresAt && !parsed.refreshToken) {
  //       localStorage.removeItem(STORAGE_KEY);
  //       return null;
  //     }
  //     if (isUuidLike(parsed.displayName) || isUuidLike(parsed.username)) {
  //       const resolved = resolveHumanDisplayName({
  //         memberDisplayName: parsed.displayName,
  //         memberUsername: parsed.username,
  //         accessToken: parsed.accessToken,
  //         email: parsed.email,
  //       });
  //       parsed.displayName = resolved;
  //       if (isUuidLike(parsed.username)) {
  //         parsed.username = resolved;
  //       }
  //     }
  //     return parsed;
  //   } catch {
  //     return null;
  //   }
  // }

  // Temporary login bypass (provides a mock authenticated session so all design pages & sidebar routes are accessible):
  private loadSession(): StoredAuthSession | null {
    return {
      accessToken: 'dev-bypass-token',
      tenantId: getAppEnv().defaultTenantId,
      username: 'dev.designer',
      displayName: 'Design Preview User',
      email: 'dev@mulyank.local',
      tenantName: 'Mulyank NBFC (Design Mode)',
      tenantCode: 'DEV',
      roles: ['TENANT_SUPER_ADMIN', 'TENANT_ADMIN'],
      permissions: ['*'],
      canAccess: ['*'],
      responsibilities: [
        { responsibility_code: 'ADMIN_CONSOLE', display_name: 'Admin Console' },
        { responsibility_code: 'BRANCH_MANAGER', display_name: 'Branch Manager' },
        { responsibility_code: 'MAKER', display_name: 'Maker' },
        { responsibility_code: 'EVALUATOR', display_name: 'Evaluator' },
        { responsibility_code: 'CHECKER', display_name: 'Checker' },
        { responsibility_code: 'RECOVERY_MANAGER', display_name: 'Recovery Manager' },
        { responsibility_code: 'RECOVERY_OFFICER', display_name: 'Recovery Officer' },
      ],
    };
  }
}
