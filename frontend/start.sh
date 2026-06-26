#!/bin/bash
set -e
cd "$(dirname "$0")"

echo "========================================"
echo " Ritual Lending Pool - Frontend Starter"
echo "========================================"
echo ""

echo "[1/3] Building Next.js..."
npx next build

echo ""
echo "[2/3] Fixing CSS path for RSC..."
mkdir -p .next/static/css/app
for f in .next/static/css/*.css; do
  base=$(basename "$f")
  if [ "$base" != "layout.css" ]; then
    cp "$f" .next/static/css/app/layout.css
    echo "  Copied $base -> layout.css"
  fi
done
echo "CSS path fixed."

echo ""
echo "[3/3] Starting server on http://localhost:3000"
echo ""
npx next start -p 3000
