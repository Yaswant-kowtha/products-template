#!/usr/bin/env bash
# scripts/run-e2e.sh — Run Playwright end-to-end tests
set -e
if [ -f .env.local ]; then export $(grep -v '^#' .env.local | xargs); fi
echo "🎭 Running Playwright E2E tests with STRIPE_MOCK=true..."
export STRIPE_MOCK=true
echo "   Make sure the website is running on http://localhost:3000"
npx playwright test --config playwright.config.ts
echo "✅ E2E tests complete!"
