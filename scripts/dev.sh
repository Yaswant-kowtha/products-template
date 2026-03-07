#!/usr/bin/env bash
# ============================================================
# scripts/dev.sh — Local development: starts all services
# Usage: bash scripts/dev.sh
# ============================================================
set -e

# Load environment variables from .env.local
if [ -f .env.local ]; then
  export $(grep -v '^#' .env.local | xargs)
  echo "✅ Loaded .env.local"
else
  echo "⚠️  No .env.local found. Copy .env.example → .env.local and fill in values."
fi

# ── Kill background processes on exit ──────────────────────
cleanup() { kill $(jobs -p) 2>/dev/null; }
trap cleanup EXIT

echo ""
echo "🚀 Starting local development environment..."
echo ""

# ── 1. SAM local API (port 3001) ────────────────────────────
if command -v sam &> /dev/null; then
  echo "⚡ Starting SAM local API on http://localhost:3001..."
  (cd infra && sam local start-api --port 3001 --env-vars ../.env.local 2>&1) &
  
  echo "⏳ Waiting for API to be ready..."
  until curl -s http://localhost:3001/health > /dev/null; do
    sleep 2
  done
  echo "✅ API is up!"
else
  echo "⚠️  AWS SAM CLI not found. Install it to run Lambda functions locally."
  echo "   https://docs.aws.amazon.com/serverless-application-model/latest/developerguide/install-sam-cli.html"
fi

# ── 2. Next.js website (port 3000) ──────────────────────────
echo "📦 Starting Next.js website on http://localhost:3000..."
(cd website && npm run dev) &

# ── 3. Expo Metro bundler ────────────────────────────────────
if [ -d "app" ]; then
  echo "📱 Starting Expo (mobile) Metro bundler..."
  (cd app && npx expo start) &
fi

echo ""
echo "✅ All services starting. Press Ctrl+C to stop all."
wait
