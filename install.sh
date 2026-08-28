#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"

echo "==> Installing dependencies..."
npm install --no-audit --no-fund

echo ""
echo "==> Build complete."
echo "    Run the dev server:  npm run dev"
echo "    Or preview:          npm run build && npm run preview"
echo "    The app binds 0.0.0.0:4321 (Astro default)."
echo ""
