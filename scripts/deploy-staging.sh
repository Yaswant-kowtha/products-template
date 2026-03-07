#!/usr/bin/env bash
# scripts/deploy-staging.sh — Deploy all CDK stacks to staging
set -e
if [ -f .env.local ]; then export $(grep -v '^#' .env.local | xargs); fi

npm run preflight

echo "🚀 Deploying to STAGING environment..."
cd infra && npm run deploy:staging -- --outputs-file output.json
cd .. && npm run postdeploy

echo "✅ Staging deployment complete!"
