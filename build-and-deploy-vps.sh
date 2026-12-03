#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
MODE="${1:-same-vps}"
API_URL="${2:-}"
DOMAIN="${3:-nileshparakh.com}"

echo "[1/3] Installing npm dependencies..."
cd "$ROOT_DIR/frontend"
npm ci

echo "[2/3] Building Angular production bundle..."
HOME=/tmp NG_CLI_ANALYTICS=false npx ng build --configuration production

echo "[3/3] Deploying built bundle via deploy/deploy-frontend.sh ($MODE)..."
export SOURCE_DIR="$ROOT_DIR/frontend/dist/gl-saas-frontend/browser"
bash "$ROOT_DIR/deploy/deploy-frontend.sh" "$MODE" "$API_URL" "$DOMAIN"
