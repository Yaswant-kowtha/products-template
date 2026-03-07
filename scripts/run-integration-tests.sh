#!/usr/bin/env bash
# scripts/run-integration-tests.sh — Run backend integration tests
set -e
if [ -f .env.local ]; then export $(grep -v '^#' .env.local | xargs); fi
echo "🧪 Running integration tests..."
npx vitest run --config vitest.config.ts tests/integration
echo "✅ Integration tests complete!"
