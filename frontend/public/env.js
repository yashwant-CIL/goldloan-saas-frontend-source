// Runtime deployment configuration — overwritten by deploy-frontend.sh for same-VPS or separate-VPS targets.

// Previous configuration (relative URLs routed through localhost:4200 dev proxy / same-origin hosting):
// window.__GL_ENV__ = window.__GL_ENV__ || {
//   apiBaseUrl: "",
//   keycloakUrl: "/auth",
//   keycloakRealm: "goldloan",
//   keycloakClientId: "goldloan-web-app",
//   defaultTenantId: "46616961-390c-4a71-8d7e-e7c3da691c6d",
//   appTitle: "Mulyank Gold Loan SaaS Platform"
// };

// New configuration (direct requests to https://nileshparakh.com instead of localhost:4200):
window.__GL_ENV__ = window.__GL_ENV__ || {
  apiBaseUrl: "https://nileshparakh.com",
  keycloakUrl: "https://nileshparakh.com/auth",
  keycloakRealm: "goldloan",
  keycloakClientId: "goldloan-web-app",
  defaultTenantId: "46616961-390c-4a71-8d7e-e7c3da691c6d",
  appTitle: "Mulyank Gold Loan SaaS Platform"
};

