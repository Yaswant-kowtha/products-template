# products-template

> **Production-grade, white-label full-stack monorepo starter.**  
> Clone it. Edit 6 config files. Ship a new product.

---

## Architecture Overview

```
                        ┌─────────────────────────────────────┐
                        │          products-template          │
                        └─────────────────────────────────────┘
                                         │
           ┌─────────────────────────────┼───────────────────────────┐
           │                             │                           │
   ┌───────▼───────┐           ┌─────────▼──────────┐      ┌────────▼────────┐
   │  app/ (Expo)  │           │  website/ (Next.js) │      │  apps/admin/    │
   │ React Native  │           │   + Stripe billing  │      │ Admin Dashboard │
   └───────┬───────┘           └─────────┬──────────┘      └────────┬────────┘
           │                             │                           │
           └─────────────────┬───────────┘────────────────────────-─┘
                             │
                    ┌────────▼────────────────────────────────┐
                    │    AWS API Gateway (HTTP API)            │
                    │    Cognito JWT Authorizer                │
                    └────────┬────────────────────────────────┘
                             │  Lambda per service
          ┌──────────────────┼────────────┬───────────────────┐
          │                  │            │                   │
   ┌──────▼──────┐  ┌───────▼──────┐ ┌──▼──────┐   ┌────────▼───────┐
   │  /auth/*    │  │  /users /    │ │/subscr. │   │  /payments/*   │
   │  Cognito    │  │  profile     │ │/flags   │   │ Stripe+IAP+GP  │
   └─────────────┘  └──────────────┘ └─────────┘   └────────────────┘
                             │
                  ┌──────────▼──────────┐
                  │   Amazon DynamoDB   │
                  │  5 tables + GSIs    │
                  └─────────────────────┘
```

**Shared code** (used by all workspaces):
- `packages/types` — TypeScript interfaces
- `packages/config` — White-label config hub ← **change this per product**
- `packages/api-contracts` — Zod schemas
- `packages/ui-tokens` — Design tokens (web + native)
- `packages/analytics` — Pluggable analytics

---

## Repository Structure

```
products-template/
├── app/                        # Expo React Native
├── website/                    # Next.js 14 (App Router)
├── apps/admin/                 # Internal admin dashboard
├── infra/                      # AWS CDK (TypeScript)
│   ├── stacks/                 # AuthStack, DatabaseStack, ApiStack, BillingStack
│   ├── config/                 # dev / staging / prod CDK config
│   └── seed/                   # Seed scripts (test users)
├── services/                   # Backend Lambda handlers
│   ├── shared/                 # DynamoDB, response helpers, middleware, idempotency
│   ├── auth/                   # Cognito auth handler
│   ├── users/                  # User CRUD
│   ├── profile/                # Profile CRUD
│   ├── subscriptions/          # Subscription + entitlement resolver ← KEY FILE
│   ├── payments/               # Billing abstraction + Stripe + IAP stubs
│   ├── feature-flags/          # Flag resolver
│   └── health/                 # Health check
├── packages/
│   ├── types/                  # Domain types + enums
│   ├── config/                 # ← WHITE-LABEL HUB (edit this per product)
│   ├── api-contracts/          # Zod schemas
│   ├── ui-tokens/              # Design tokens
│   └── analytics/              # Analytics abstraction
├── tests/
│   ├── unit/                   # Vitest unit tests
│   ├── integration/            # Integration tests
│   └── e2e/                    # Playwright E2E tests
├── scripts/                    # Shell scripts
├── .env.example                # Environment variables template
├── TEMPLATE_READY.md           # Clone readiness checklist
└── README.md                   # This file
```

---

## Quick Start (Automated)

The fastest way to initialize a new product is using the automated setup script:

```bash
# 1. Initialize branding and CDK prefixes
npm run setup

# 2. Preparation
cp .env.example .env.local
# Fill in AWS and Stripe keys (preflight will validate these)

# 3. Deploy Dev Environment (includes preflight & post-deploy sync)
npm run deploy:dev
```

---

## How to Clone for a New Product (Manual)

If you prefer manual configuration, you need to update these **6 files**:

| # | File | What to change |
|---|---|---|
| 1 | `packages/config/src/branding.ts` | App name, logo, colors, support email |
| 2 | `packages/config/src/plans.ts` | Plan names, prices, Stripe/Apple/Google IDs |
| 3 | `packages/config/src/feature-flags.ts` | Feature flag keys and descriptions |
| 4 | `packages/config/src/endpoints.ts` | API URLs per environment |
| 5 | `.env.example` → `.env.local` | AWS, Cognito, Stripe credentials |
| 6 | `infra/config/dev.ts` (+ staging, prod) | Stack prefix, memory, PITR settings |

Everything else (auth, subscriptions, entitlements, billing, admin) works out of the box.

---

## How to Change Branding

Edit [`packages/config/src/branding.ts`](./packages/config/src/branding.ts):

```typescript
export const branding: BrandingConfig = {
  appName: 'NewProductName',       // ← Change this
  tagline: 'Your new tagline',     // ← Change this
  colors: {
    primary: '#FF6B35',            // ← Change to your brand color
    ...
  },
  supportEmail: 'support@newapp.com', // ← Change this
};
```

All UI components (web and mobile) read from this file automatically.

---

## How to Change Plans and Entitlements

Edit [`packages/config/src/plans.ts`](./packages/config/src/plans.ts):

```typescript
[PlanId.Pro]: {
  monthlyPriceUsd: 29,              // ← Your price
  stripePriceIdMonthly: 'price_XXX', // ← From Stripe Dashboard
  appleProductId: 'com.you.pro.monthly', // ← From App Store Connect
  entitlements: {
    [FeatureFlagKey.PremiumDashboard]: true,
    [FeatureFlagKey.TeamMembers]: 10, // ← Numeric limits supported
  },
},
```

The entitlement resolver (`services/subscriptions/src/entitlements.ts`) automatically picks up changes.

---

## Prerequisites

- Node.js ≥ 20, npm ≥ 10
- AWS CLI configured (`aws configure`)
- AWS CDK installed (`npm install -g aws-cdk`)
- AWS SAM CLI (for local Lambda testing)

---

## How to Deploy Infrastructure

### 1. Install dependencies
```bash
npm install
```

### 2. Set environment variables
```bash
cp .env.example .env.local
# Fill in: AWS_ACCOUNT_ID, STRIPE_SECRET_KEY, etc.
```

### 3. Bootstrap CDK (first-time only)
```bash
cd infra
npx cdk bootstrap aws://YOUR_ACCOUNT_ID/us-east-1
```

### 4. Deploy dev stack
```bash
npm run deploy:dev
```
This script automatically:
1. Runs **Preflight** (`scripts/preflight.mjs`) to validate your `.env.local`.
2. Runs **CDK Deploy**.
3. Runs **Post-Deploy** (`scripts/post-deploy.mjs`) to sync API Gateway and Cognito IDs back to your `.env.local`.

### 5. Seed test users
```bash
npm run seed
# Creates: free@test.com, pro@test.com, admin@test.com (password: Test@12345)
```

### 6. Deploy staging
```bash
bash scripts/deploy-staging.sh
```

---

## How to Run Local Development

```bash
bash scripts/dev.sh
```

This starts:
- **Next.js website** → `http://localhost:3000`
- **SAM local API** → `http://localhost:3001` (requires SAM CLI)
- **Expo Metro** → scans QR code for mobile

---

## How to Run Tests

### Unit tests
```bash
npm run test
# Covers: entitlement resolver, idempotency, plan config
```

### Integration tests _(requires SAM local or AWS dev env)_
```bash
bash scripts/run-integration-tests.sh
```

### E2E tests _(requires website running on localhost:3000)_
```bash
bash scripts/run-e2e.sh
```

The E2E test suite (`tests/e2e/full-journey.spec.ts`) covers:
1. Signup with email verification
2. Login
3. Profile update
4. Premium feature paywall (Free user)
5. Pricing page plan count verification

---

## Environment Variables Reference

See [`.env.example`](./.env.example) for the complete list with descriptions.

**Required for CDK deploy:**
- `AWS_ACCOUNT_ID`, `AWS_REGION`

**Required for billing:**
- `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `STRIPE_PUBLISHABLE_KEY`

**Required after CDK deploy:**
- `COGNITO_USER_POOL_ID`, `COGNITO_CLIENT_ID`, `API_BASE_URL`

**Mobile (after store setup):**
- `APPLE_IAP_SHARED_SECRET`, `GOOGLE_PLAY_SERVICE_ACCOUNT_JSON`

---

## Billing Architecture

| Platform | Provider | Status |
|---|---|---|
| Web (Next.js) | Stripe Checkout | ✅ Full implementation |
| iOS (Expo) | Apple IAP | 🔧 Stub (implement before launch) |
| Android (Expo) | Google Play | 🔧 Stub (implement before launch) |

**Webhook reliability:**
- Stripe signature validation on every webhook
- DynamoDB idempotency lock (prevents duplicate processing)
- SQS DLQ for failed webhooks with CloudWatch alarm
- Daily EventBridge reconciliation job (Stripe ↔ DynamoDB)

---

## End-to-End Validation

To validate the template works end-to-end:

1. Deploy dev stack: `bash scripts/deploy-dev.sh`
2. Copy outputs to `.env.local`
3. Run seed: `npm run seed`
4. Start website: `cd website && npm run dev`
5. Open `http://localhost:3000/signup` → create account
6. Open `http://localhost:3000/pricing` → plan prices load from config ✅
7. Open `http://localhost:3000/dashboard/premium-feature` → paywall visible ✅
8. Simulate Stripe webhook: upgrade `free@test.com` to Pro in seed
9. Reload premium feature → access granted ✅
10. Check TEMPLATE_READY.md → all items ✅

---

## TODO Markers

Search the codebase for `// TODO:` to find all items requiring real values before launch:

```bash
grep -r "// TODO:" --include="*.ts" .
```

Key TODOs:
- `STRIPE_SECRET_KEY` in services/payments and website
- Stripe Price IDs in `packages/config/plans.ts`
- Apple IAP implementation in `services/payments/src/providers/apple-iap.ts`
- Google Play implementation in `services/payments/src/providers/google-play.ts`
- API Gateway URLs in `packages/config/src/endpoints.ts` (after CDK deploy)
