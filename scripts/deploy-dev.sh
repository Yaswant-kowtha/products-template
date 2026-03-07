#!/usr/bin/env bash
# scripts/deploy-dev.sh — Deploy all CDK stacks to dev environment
set -e
if [ -f .env.local ]; then export $(grep -v '^#' .env.local | xargs); fi

npm run preflight

echo "🚀 Deploying to DEV environment..."
cd infra && npm run deploy:dev -- --outputs-file output.json
cd .. && npm run postdeploy

echo "✅ Dev deployment complete!"
