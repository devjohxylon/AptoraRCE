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

if ! command -v pnpm >/dev/null 2>&1; then
  echo "[..] Setting up pnpm..."
  corepack enable >/dev/null 2>&1 || true
  corepack prepare pnpm@10.33.3 --activate >/dev/null 2>&1 || npm install -g pnpm
fi
echo "[ok] pnpm ready: $(pnpm -v)"

echo "[..] Installing dependencies..."
pnpm install

echo "=============================================="
echo "  Starting RustForge at http://localhost:3000"
echo "  Keep this window open. Press Ctrl+C to stop."
echo "=============================================="
pnpm dev:web
