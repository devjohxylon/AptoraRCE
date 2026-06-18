#!/usr/bin/env bash
# RustForge local launcher (macOS / Linux)
set -e
cd "$(dirname "$0")"

echo "=============================================="
echo "          RustForge - local launcher"
echo "=============================================="

if ! command -v node >/dev/null 2>&1; then
  echo "[!] Node.js is not installed. Install LTS from https://nodejs.org and re-run."
  exit 1
fi
echo "[ok] Node.js found: $(node -v)"

if [ ! -f package.json ]; then
  echo "[!] No package.json here - you extracted the wrong ZIP. Download:"
  echo "    https://github.com/devjohxylon/AptoraRCE/archive/refs/heads/cursor/build-rustforge-saas-6e3c.zip"
  exit 1
fi

echo "[..] Installing dependencies via npx pnpm..."
npx -y pnpm@10.33.3 install

echo "=============================================="
echo "  Starting RustForge at http://localhost:3000"
echo "  Keep this window open. Press Ctrl+C to stop."
echo "=============================================="
npx -y pnpm@10.33.3 dev:web
