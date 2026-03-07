# Developer Guide — extending the Platform

This guide explains how to add new features, services, and configuration to your product.

---

## 1. Adding a New Feature Flag

Feature flags in this template control UI visibility and API access via the [Entitlement-based model](./README.md#billing-architecture).

1.  **Define the key**: Add a new key to `FeatureFlagKey` enum in `packages/types/src/index.ts`.
    ```typescript
    export enum FeatureFlagKey {
      // ...
      MyNewFeature = 'my_new_feature',
    }
    ```
2.  **Add to plans**: Define which plans get this feature in `packages/config/src/plans.ts`.
    ```typescript
    [PlanId.Pro]: {
      // ...
      entitlements: {
        [FeatureFlagKey.MyNewFeature]: true,
      },
    },
    ```
3.  **Use in Frontend**:
    ```tsx
    const { hasAccess } = useEntitlements();
    if (hasAccess(FeatureFlagKey.MyNewFeature)) {
      return <NewFeatureComponent />;
    }
    ```

---

## 2. Adding a New Backend Service (Lambda)

1.  **Create the directory**: `services/my-new-service`.
2.  **Add `package.json`**: Copy from `services/health/package.json` and update the name.
3.  **Implement handler**: Create `src/index.ts` and use the shared response helpers.
    ```typescript
    import { ok, AuthedHandler } from '@repo/services-shared';
    export const handler: AuthedHandler = async (event) => {
        return ok({ message: "Hello from new service" });
    };
    ```
4.  **Register in CDK**: Add the service to `infra/stacks/ApiStack.ts`.
    ```typescript
    const myService = new ServiceLambda(this, 'MyService', { /* ... */ });
    api.addRoute('/my-service', 'GET', myService);
    ```

---

## 3. Extending the Data Model (DynamoDB)

We use a Single-Table Design (mostly) with 5 core tables.

- **UsersTable**: Personal info, account status.
- **ProfilesTable**: Public metadata.
- **SubscriptionsTable**: Plan status, billing provider IDs.
- **WebhookEventsTable**: Idempotency locks.
- **FeatureFlagOverridesTable**: Admin-set overrides.

To add a new entity, either:
- **Option A (Relational)**: Add to `UsersTable` using a new `SK` prefix (e.g., `POST#<id>`).
- **Option B (New Table)**: Add a new stack in `infra/stacks/DatabaseStack.ts`.

---

## 4. Local Development Tips

### Testing Webhooks
Use the [Stripe CLI](https://stripe.com/docs/stripe-cli) to forward webhooks to your local SAM API:
```bash
stripe listen --forward-to localhost:3001/payments/webhook
```

### Bypassing Stripe (Mock Mode)
For E2E tests, set `STRIPE_MOCK=true` in `.env.local`. This skips real Stripe session creation and allows you to test the checkout flow logic without valid API keys.

---

## 5. Deployment Workflow

1.  **Feature Branch**: `git checkout -b feature/my-feature`
2.  **Local Test**: `npm run test && bash scripts/run-e2e.sh`
3.  **Dev Deploy**: `npm run deploy:dev`
4.  **Stage Verify**: `npm run deploy:staging`
5.  **Production**: `npm run deploy:prod`
