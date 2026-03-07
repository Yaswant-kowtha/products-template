# Demo-Product Clone Simulation Report

## 1. Config Updates (Applied Successfully ✅)
- **Branding**: `packages/config/src/branding.ts` successfully changed to `DemoProduct` with sky-blue theme and `.io` URLs.
- **Plans**: `packages/config/src/plans.ts` successfully updated with custom names (`Starter`, `Growth`, `Scale`) and pricing ($0, $29, $149) along with custom Stripe/Apple/Google product IDs.
- **CDK Stack Config**: `infra/config/dev.ts` stack prefixes updated from `pt-dev` to `dp-dev`.

---

## 2. Gap Analysis: Manual Refactoring & Blockers 🛑

During the simulation of deploying and testing the "demo-product", several gaps were identified that prevent an immediate zero-touch clone-and-run experience:

### A. TypeScript Architecture Constraints
1. **Missing Local `tsconfig.json` Files**: The initial template setup didn't include `tsconfig.json` for internal packages and services, causing `npm run typecheck` to fail inside the workspaces.
2. **Strict Object Types vs AWS/Stripe**: The root `tsconfig.base.json` included `"exactOptionalPropertyTypes": true`. This aggressively strict setting caused dozens of TypeScript errors in the `infra` (AWS CDK) and `services/payments` (Stripe SDK) workspaces, as both SDKs frequently violate this rule (e.g., passing `{ starting_after: undefined }` to Stripe).
3. **Workspace Path Resolution Errors**: With `rootDir: "src"`, TypeScript throws errors when a service imports from `@repo/config` because the shared packages live outside the service's `src` root.

### B. Deployment Prerequisites (Simulated)
1. **CDK Hardcoded Region**: The deployment scripts try to bootstrap to a specific account/region but those must be manually configured via AWS CLI first. `CDK_DEFAULT_ACCOUNT` requires valid AWS SSO or IAM credentials active in the shell.
2. **Pending Email Verification**: If `cognitoSelfSignupEnabled: true` is deployed, AWS requires a verified SES identity to send real signup emails, otherwise users are stuck in the sandbox.

### C. Test Environment Blockers
1. **Stripe Test Data**: The E2E tests require a valid Stripe test account setup with Webhook URLs matching the local ngrok or deployed API Gateway URL. If Stripe Price IDs are hardcoded to `price_demoproduct_growth_monthly`, the Checkout session creation API will crash if those prices don't actually exist in Stripe yet.
2. **Missing E2E Local Setup**: Running `bash scripts/run-e2e.sh` requires both the Next.js website (port 3000) and the API to be running locally, but the API endpoint URL must be manually injected into `.env.local` for the website to use it.

---

## 3. Proposed Improvements to Create Apps Faster 🚀

To make the template truly "clone, edit 6 files, and deploy", the following improvements should be made:

### 1. Monorepo Structural Fixes
- **Disable Restrictive TS Rules**: Keep `"exactOptionalPropertyTypes": false` in `tsconfig.base.json` to prevent fighting third-party SDKs.
- **Implement Robust TS Project References**: Switch the monorepo to use TypeScript Project References (`"composite": true`, `references: [...]`) so that types resolve correctly across workspace boundaries without `rootDir` leaks.

### 2. DX (Developer Experience) Automation
- **Setup script (`npm run setup`)**: Create an interactive shell script that prompts the developer for the new App Name, Prefix, and colors, automatically running `sed` to replace them in `packages/config`.
- **Pre-flight Check Script**: Add a script that validates `.env.local` for required keys (AWS credentials, Stripe keys) *before* attempting a CDK deploy, providing clear error messages if keys are missing.

### 3. Testing Resilience
- **Stripe Mocking**: Implement a mocked testing mode for `services/payments` using a feature flag (`EnableStripeMock`) so that unit and E2E tests can pass without needing a real Stripe account or active webhooks.
- **Local Dev Orchestration**: Replace the manual `scripts/dev.sh` with a dedicated monorepo runner like `concurrently` or `turbo` configured to wait for the API to be healthy before starting the Next.js frontend or running E2E tests.

### 4. Infrastructure Polish
- Add an output export from the `ApiStack` that automatically generates/updates the Next.js `.env.local` with the deployed API Gateway URL and Cognito details, removing manual copy-pasting.
