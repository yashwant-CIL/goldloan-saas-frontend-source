# Gold Loan SaaS Frontend Deployment Guide

This bundle (`gl_saas_frontend.zip`) is a standalone production Angular package supporting **two deployment topologies** with zero rebuilds thanks to runtime `env.js` injection:

---

## Mode A — Same VPS as Backend (`https://nileshparakh.com`)

Used for testing and unified hosting behind the existing Nginx reverse proxy (`/api/`, `/auth/`, `/developer/`, `/` Angular SPA).

1. Upload `gl_saas_frontend.zip` to your VPS and unzip:
   ```bash
   mkdir -p /opt/goldloan-frontend && cd /opt/goldloan-frontend
   unzip -o ~/gl_saas_frontend.zip
   chmod +x deploy-frontend.sh
   sudo ./deploy-frontend.sh --mode same-vps
   ```
2. Verify:
   - `https://nileshparakh.com/register` -> 7-Step NBFC Tenant Registration Wizard
   - `https://nileshparakh.com/register/status` -> Document upload, email/mobile OTP verify & submit
   - `https://nileshparakh.com/login` -> Keycloak OIDC + TOTP Sign In (`Platform Admin` / `Tenant Admin`)
   - `https://nileshparakh.com/developer/` -> Developer Portal still served by backend on `/developer/`

---

## Mode B — Separate Dedicated Frontend VPS (e.g., `https://app.nileshparakh.com`)

1. Ensure the **backend VPS** allows the frontend origin in CORS (`/opt/goldloan/config/goldloan.env`):
   ```env
   GL_CORS_ORIGINS=https://nileshparakh.com,https://app.nileshparakh.com
   ```
   Also add `https://app.nileshparakh.com/*` as a **Valid Redirect URI** and `https://app.nileshparakh.com` as a **Web Origin** on Keycloak client `goldloan-web-app`.
2. On the **Frontend VPS**, install Nginx and deploy `gl_saas_frontend.zip`:
   ```bash
   sudo apt-get update && sudo apt-get install -y nginx unzip
   mkdir -p /opt/goldloan-frontend && cd /opt/goldloan-frontend
   unzip -o ~/gl_saas_frontend.zip
   chmod +x deploy-frontend.sh
   sudo ./deploy-frontend.sh --mode separate-vps \
     --api-url https://nileshparakh.com \
     --keycloak-url https://nileshparakh.com/auth
   ```
3. Configure HTTPS with Let's Encrypt Certbot:
   ```bash
   sudo certbot --nginx -d app.nileshparakh.com
   ```

