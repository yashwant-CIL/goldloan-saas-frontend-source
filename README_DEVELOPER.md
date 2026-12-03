# Mulyank Gold Loan SaaS — Frontend Source & VPS Deployment Kit

Complete Angular 21+ standalone TypeScript source code, Tailwind CSS configuration, Vitest unit tests, and Nginx/VPS deployment scripts.

## 1. Local Development Setup

Prerequisites: **Node.js 20+** and **npm 10+**

```bash
cd frontend
npm install
npm start
```

The dev server starts on `http://localhost:4200` and proxies `/api/*` to the backend via `frontend/proxy.conf.json`.

## 2. Typecheck, Unit Tests & Production Build

```bash
cd frontend
npx tsc --noEmit
npx ng test --watch=false
npx ng build --configuration production
```

## 3. One-Command VPS Build & Deploy

On your Ubuntu/Debian VPS (with Node.js 20+ and Nginx installed):

```bash
# Same VPS as Spring Boot backend:
sudo bash build-and-deploy-vps.sh same-vps "" nileshparakh.com

# Separate Frontend VPS pointing to Backend API URL:
sudo bash build-and-deploy-vps.sh separate-vps "https://api.nileshparakh.com" app.nileshparakh.com
```

See `deploy/FRONTEND_DEPLOYMENT_GUIDE.md` for full Nginx SSL and runtime `env.js` details.
