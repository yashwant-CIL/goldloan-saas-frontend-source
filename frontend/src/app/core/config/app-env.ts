export interface GlFrontendEnv {
  apiBaseUrl: string;
  keycloakUrl: string;
  keycloakRealm: string;
  keycloakClientId: string;
  defaultTenantId: string;
  appTitle: string;
}

declare global {
  interface Window {
    __GL_ENV__?: Partial<GlFrontendEnv>;
  }
}

// Previous fallback defaults (relative URLs routed through localhost:4200 dev proxy / same-origin hosting):
// const DEFAULT_ENV: GlFrontendEnv = {
//   apiBaseUrl: '',
//   keycloakUrl: '/auth',
//   keycloakRealm: 'goldloan',
//   keycloakClientId: 'goldloan-web-app',
//   defaultTenantId: '46616961-390c-4a71-8d7e-e7c3da691c6d',
//   appTitle: 'Mulyank Gold Loan SaaS Platform',
// };

// New fallback defaults (direct requests to https://nileshparakh.com instead of localhost:4200):
const DEFAULT_ENV: GlFrontendEnv = {
  apiBaseUrl: 'https://nileshparakh.com',
  keycloakUrl: 'https://nileshparakh.com/auth',
  keycloakRealm: 'goldloan',
  keycloakClientId: 'goldloan-web-app',
  defaultTenantId: '46616961-390c-4a71-8d7e-e7c3da691c6d',
  appTitle: 'Mulyank Gold Loan SaaS Platform',
};

export function getAppEnv(): GlFrontendEnv {
  const runtime = typeof window !== 'undefined' && window.__GL_ENV__ ? window.__GL_ENV__ : {};
  return {
    apiBaseUrl: (runtime.apiBaseUrl ?? DEFAULT_ENV.apiBaseUrl).replace(/\/+$/, ''),
    keycloakUrl: (runtime.keycloakUrl ?? DEFAULT_ENV.keycloakUrl).replace(/\/+$/, ''),
    keycloakRealm: runtime.keycloakRealm ?? DEFAULT_ENV.keycloakRealm,
    keycloakClientId: runtime.keycloakClientId ?? DEFAULT_ENV.keycloakClientId,
    defaultTenantId: runtime.defaultTenantId ?? DEFAULT_ENV.defaultTenantId,
    appTitle: runtime.appTitle ?? DEFAULT_ENV.appTitle,
  };
}

