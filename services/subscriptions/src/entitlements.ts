// ============================================================
// entitlements.ts — CENTRAL ENTITLEMENT RESOLVER
// Every premium feature check goes through this, not raw plan IDs.
// ============================================================

import { QueryCommand } from '@aws-sdk/lib-dynamodb';
import { dynamodb, tableName, logger } from '@repo/services-shared';
import { getPlan } from '@repo/config';
import type { Entitlement, EntitlementMap, FeatureFlagKey } from '@repo/types';
import { PlanId, SubscriptionStatus } from '@repo/types';
import { getSubscription } from './repository';

const OVERRIDE_TABLE = tableName('FeatureFlagOverrides');

/**
 * Resolves full feature entitlements for a user.
 * Resolution order:
 *   1. Get user subscription → determine planId
 *   2. Get plan entitlement map from packages/config/plans.ts
 *   3. Apply DynamoDB per-user flag overrides (admin-set)
 *   4. Return merged Entitlement object
 */
export const resolveEntitlements = async (userId: string): Promise<Entitlement> => {
    // Entitlements follow a three-step resolution process:
    // 1. Resolve the active plan based on subscription status.
    // 2. Load the base feature set for that plan (from packages/config/src/plans.ts).
    // 3. Apply any per-user flag overrides stored in DynamoDB (highest priority).

    // 1. Resolve plan
    const subscription = await getSubscription(userId);
    const isActive =
        subscription?.status === SubscriptionStatus.Active ||
        subscription?.status === SubscriptionStatus.Trialing;
    const planId = isActive ? subscription!.planId : PlanId.Free;

    // 2. Plan base entitlements
    const plan = getPlan(planId);
    const baseFeatures: EntitlementMap = { ...plan.entitlements };

    // 3. Load per-user DynamoDB overrides
    const overridesRes = await dynamodb.send(
        new QueryCommand({
            TableName: OVERRIDE_TABLE,
            KeyConditionExpression: 'PK = :pk',
            ExpressionAttributeValues: { ':pk': `USER#${userId}` },
        }),
    );
    const overrides: EntitlementMap = {};
    for (const item of overridesRes.Items ?? []) {
        const key = item['flagKey'] as FeatureFlagKey | undefined;
        if (!key) continue;
        const expiry = item['expiresAt'] as string | undefined;
        if (expiry && new Date(expiry) < new Date()) continue; // expired override
        overrides[key as FeatureFlagKey] = item['value'] as boolean | number;
    }

    // 4. Merge: overrides take precedence over plan defaults
    const resolved: EntitlementMap = { ...baseFeatures, ...overrides };

    logger.info('Entitlements resolved', { userId, planId, overrideCount: Object.keys(overrides).length });

    return {
        userId,
        planId,
        features: resolved,
        overrides,
        resolvedAt: new Date().toISOString(),
    };
};

/**
 * Quick check: does this user have access to a specific feature?
 */
export const hasAccess = async (userId: string, feature: FeatureFlagKey): Promise<boolean> => {
    const entitlement = await resolveEntitlements(userId);
    const value = entitlement.features[feature];
    if (typeof value === 'boolean') return value;
    if (typeof value === 'number') return value > 0;
    return false;
};
