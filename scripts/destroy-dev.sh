#!/usr/bin/env bash
# scripts/destroy-dev.sh — Destroy all CDK stacks in dev environment
set -e
if [ -f .env.local ]; then export $(grep -v '^#' .env.local | xargs); fi
echo "⚠️  Destroying DEV environment stacks..."
read -p "Are you sure? (yes/no): " confirm
if [ "$confirm" = "yes" ]; then
  cd infra && npm run destroy:dev
  echo "✅ Dev environment destroyed."
else
  echo "Cancelled."
fi
