# TEMPLATE_READY.md — Clone Readiness Checklist

Use this checklist before launching a new product from this template.
All items must be ✅ before going to production.

---

## 1. Branding & Configuration

- [ ] Run `npm run setup` — Interactively rebrand and update CDK prefixes
- [ ] `packages/config/src/branding.ts` — (Optional) Double check app name, logo, colors, support email
- [ ] `packages/config/src/plans.ts` — Plan prices, names, entitlements configured
- [ ] `packages/config/src/feature-flags.ts` — Feature flag keys match product features
- [ ] `packages/config/src/endpoints.ts` — API URLs per environment (automatically updated after CDK deploy)
- [ ] `.env.local` — Fill in AWS and Stripe keys (verified by preflight)

## 2. Infrastructure

- [ ] `infra/config/dev.ts` — Stack prefix changed from `pt-dev` to `<product>-dev`
- [ ] `infra/config/staging.ts` — Stack prefix updated
- [ ] `infra/config/prod.ts` — Stack prefix updated, PITR enabled
- [ ] CDK bootstrapped: `cdk bootstrap aws://<account>/<region>`
- [ ] Dev stack deployed: `npm run deploy:dev` (runs preflight checks automatically)
- [ ] CDK outputs synced: (automatically done by `npm run deploy:dev` via post-deploy script)

## 3. Auth

- [ ] Cognito UserPool deployed and `COGNITO_USER_POOL_ID` set
- [ ] Cognito Client deployed and `COGNITO_CLIENT_ID` set
- [ ] Signup flow tested (end-to-end: signup → verify → login)
- [ ] Forgot password flow tested
- [ ] Token refresh tested

## 4. Payments

- [ ] Stripe account created and keys set
- [ ] Stripe Price IDs created and added to `packages/config/plans.ts`
- [ ] Stripe webhook endpoint configured in Stripe Dashboard
- [ ] `STRIPE_WEBHOOK_SECRET` set in environment
- [ ] Test checkout session created in Stripe test mode
- [ ] Checkout success/failure pages tested

## 5. Mobile Billing (if applicable)

- [ ] Apple IAP: `services/payments/src/providers/apple-iap.ts` implemented
- [ ] Apple IAP: Product IDs added to `packages/config/plans.ts`
- [ ] Google Play: `services/payments/src/providers/google-play.ts` implemented
- [ ] Google Play: Product IDs added to `packages/config/plans.ts`

## 6. Entitlement Gating

- [ ] Feature flag keys in `packages/types` updated to match product features
- [ ] Entitlement resolver tested: Free user cannot access premium features
- [ ] Entitlement resolver tested: Pro user can access premium features
- [ ] DynamoDB override tested via admin dashboard

## 7. Testing

- [ ] Unit tests pass: `npm run test`
- [ ] Integration tests pass (with SAM local): `bash scripts/run-integration-tests.sh`
- [ ] E2E tests pass: `bash scripts/run-e2e.sh`

## 8. Seed Data

- [ ] Seed script run: `npm run seed`
- [ ] Test users verified: `free@test.com`, `pro@test.com`, `admin@test.com`

## 9. Documentation

- [ ] `README.md` updated with product-specific details
- [ ] `TEMPLATE_READY.md` completed ← you are here

## 10. TODO Markers Resolved

- [ ] No unresolved `// TODO:` markers in production code paths
- [ ] All API Gateway URLs in `endpoints.ts` point to real deployed APIs

---

## Final Smoke Test

```bash
# 1. Start local dev
bash scripts/dev.sh

# 2. Run full test suite
npm run test && bash scripts/run-e2e.sh

# 3. Manual validation
# - Visit http://localhost:3000/signup → create account
# - Visit http://localhost:3000/pricing → plans load from config ✅
# - Visit http://localhost:3000/dashboard/premium-feature → paywall visible ✅
# - Upgrade → visit premium feature → access granted ✅
```

**When all items above are ✅, you're ready to deploy to production.**
