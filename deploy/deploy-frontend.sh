#!/usr/bin/env bash
# =============================================================================
# Gold Loan SaaS Frontend — VPS Deployment Script (Same-VPS or Separate-VPS)
# =============================================================================
# Works both when run from:
#   1) Standalone gl_saas_frontend.zip (expects ./browser)
#   2) Combined gl_saas_backend.zip (expects ../../frontend/dist/gl-saas-frontend/browser)
# =============================================================================
set -euo pipefail

MODE="same-vps"
API_URL=""
KEYCLOAK_URL="/auth"
WEB_ROOT="/var/www/goldloan-frontend"
NGINX_SITE="/etc/nginx/sites-available/goldloan"
INSTALL_NGINX=false
BUNDLE_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

while [[ $# -gt 0 ]]; do
  case "$1" in
    --mode) MODE="$2"; shift 2 ;;
    --api-url) API_URL="$2"; shift 2 ;;
    --keycloak-url) KEYCLOAK_URL="$2"; shift 2 ;;
    --web-root) WEB_ROOT="$2"; shift 2 ;;
    --install-nginx) INSTALL_NGINX=true; shift ;;
    *) echo "Unknown flag: $1"; exit 1 ;;
  esac
done

SUDO=""
if [[ ${EUID:-$(id -u)} -ne 0 ]]; then
  SUDO="sudo"
fi

BROWSER_SRC=""
if [[ -d "$BUNDLE_DIR/browser" ]]; then
  BROWSER_SRC="$BUNDLE_DIR/browser"
elif [[ -d "$BUNDLE_DIR/../../frontend/dist/gl-saas-frontend/browser" ]]; then
  BROWSER_SRC="$BUNDLE_DIR/../../frontend/dist/gl-saas-frontend/browser"
else
  echo "ERROR: Built Angular browser directory not found in bundle."
  exit 1
fi

echo "[1/4] Preparing web root: $WEB_ROOT (mode=$MODE, source=$BROWSER_SRC)"
$SUDO mkdir -p "$WEB_ROOT"
$SUDO rm -rf "${WEB_ROOT:?}/"*
$SUDO cp -r "$BROWSER_SRC/"* "$WEB_ROOT/"

echo "[2/4] Writing runtime config env.js..."
if [[ "$MODE" == "separate-vps" ]]; then
  API_URL="${API_URL:-https://nileshparakh.com}"
  KEYCLOAK_URL="${KEYCLOAK_URL:-https://nileshparakh.com/auth}"
  if [[ "$KEYCLOAK_URL" == "/auth" ]]; then
    KEYCLOAK_URL="${API_URL%/}/auth"
  fi
fi

$SUDO tee "$WEB_ROOT/env.js" >/dev/null <<EOF
window.__GL_ENV__ = {
  apiBaseUrl: "${API_URL}",
  keycloakUrl: "${KEYCLOAK_URL}",
  keycloakRealm: "goldloan",
  keycloakClientId: "goldloan-web-app",
  defaultTenantId: "46616961-390c-4a71-8d7e-e7c3da691c6d",
  appTitle: "Mulyank Gold Loan SaaS Platform"
};
EOF

$SUDO chown -R www-data:www-data "$WEB_ROOT" 2>/dev/null || true
$SUDO chmod -R a+rX "$WEB_ROOT"

echo "[3/4] Configuring Nginx (disabling Welcome-to-Nginx default site & preserving Certbot SSL)..."
if [[ "$MODE" == "same-vps" ]]; then
  # Remove default Ubuntu site so https://nileshparakh.com/ never shows "Welcome to nginx!"
  $SUDO rm -f /etc/nginx/sites-enabled/default

  # Discover active enabled site file if goldloan isn't the only one
  TARGET_SITE="$NGINX_SITE"
  if [[ ! -f "$TARGET_SITE" && -f "/etc/nginx/sites-available/goldloan-api" ]]; then
    TARGET_SITE="/etc/nginx/sites-available/goldloan-api"
  fi

  if [[ ! -f "$TARGET_SITE" || "$INSTALL_NGINX" == "true" ]]; then
    if [[ -f "$BUNDLE_DIR/../application-vps/config/nginx-goldloan.conf" ]]; then
      $SUDO cp "$BUNDLE_DIR/../application-vps/config/nginx-goldloan.conf" "$TARGET_SITE"
    else
      $SUDO cp "$BUNDLE_DIR/nginx-same-vps.conf" "$TARGET_SITE"
    fi
    $SUDO ln -sf "$TARGET_SITE" "/etc/nginx/sites-enabled/$(basename "$TARGET_SITE")"
  else
    for enabled in /etc/nginx/sites-enabled/*; do
      [[ -e "$enabled" ]] || continue
      resolved="$(readlink -f "$enabled" 2>/dev/null || echo "$enabled")"
      if grep -q "location /api" "$resolved" 2>/dev/null; then
        echo "Patching Angular SPA routes (/env.js & /) into active Nginx config: $resolved"
        $SUDO python3 - "$resolved" "$WEB_ROOT" <<'PY'
import re, sys

path, web_root = sys.argv[1], sys.argv[2]
with open(path, "r", encoding="utf-8") as f:
    conf = f.read()

# 1. Remove any previous Angular SPA injected section or old /var/www/html root directives
conf = re.sub(r'\n?\s*# --- Angular SaaS Platform Frontend[^\n]*---[\s\S]*?(?=\n\s*location\s|\n\s*\}|\Z)', '\n', conf)
conf = re.sub(r'^\s*root\s+/var/www/html;\s*\n?', '', conf, flags=re.MULTILINE)
conf = re.sub(r'\n\s*location\s*=?\s*/env\.js\s*\{[^}]*\}', '', conf)
conf = re.sub(r'\n\s*location\s*=?\s*/index\.html\s*\{[^}]*\}', '', conf)
conf = re.sub(r'\n\s*location\s*=?\s*/\s*\{[^}]*\}', '', conf)

spa_block = f"""
    # --- Angular SaaS Platform Frontend (same-VPS SPA) ---
    location = /env.js {{
        root {web_root};
        add_header Cache-Control "no-store, must-revalidate" always;
        try_files $uri =404;
    }}
    location = / {{
        root {web_root};
        add_header Cache-Control "no-store, no-cache, must-revalidate" always;
        try_files /index.html =404;
    }}
    location / {{
        root {web_root};
        index index.html;
        add_header Cache-Control "no-store, no-cache, must-revalidate" always;
        try_files $uri $uri/ /index.html;
    }}
"""

# 2. Insert INSIDE every server block that proxies /api/ (handles 443 Certbot SSL blocks accurately!)
anchor = re.search(r'(\n\s*#[^\n]*\n)?\s*location\s+/api', conf)
if anchor:
    pos = anchor.start()
    conf = conf[:pos] + "\n" + spa_block + conf[pos:]
else:
    idx = conf.find("}")
    if idx != -1:
        conf = conf[:idx] + spa_block + "\n}" + conf[idx+1:]

with open(path, "w", encoding="utf-8") as f:
    f.write(conf)
PY
      fi
    done
  fi
else
  $SUDO rm -f /etc/nginx/sites-enabled/default
  NGINX_SITE="/etc/nginx/sites-available/goldloan-frontend"
  $SUDO cp "$BUNDLE_DIR/nginx-separate-vps.conf" "$NGINX_SITE"
  $SUDO ln -sf "$NGINX_SITE" "/etc/nginx/sites-enabled/$(basename "$NGINX_SITE")"
fi

echo "[4/4] Validating & reloading Nginx..."
$SUDO nginx -t
$SUDO systemctl reload nginx

echo "✅ Gold Loan Frontend deployed cleanly to $WEB_ROOT (mode=$MODE)"
