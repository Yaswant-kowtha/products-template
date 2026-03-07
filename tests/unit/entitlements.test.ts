import { describe, it, expect, vi, beforeEach } from 'vitest';
import { resolveEntitlements } from '../../services/subscriptions/src/entitlements';
import { FeatureFlagKey, PlanId, SubscriptionStatus, BillingProvider } from '@repo/types';

// Mock DynamoDB calls
vi.mock('../../services/subscriptions/src/repository', () => ({
    getSubscription: vi.fn(),
}));

vi.mock('../../services/shared/src/dynamodb', () => ({
    dynamodb: { send: vi.fn() },
    tableName: (n: string) => `local-${n}`,
}));

vi.mock('../../services/shared/src/logger', () => ({
    logger: { info: vi.fn(), warn: vi.fn(), error: vi.fn() },
}));

import { getSubscription } from '../../services/subscriptions/src/repository';
import { dynamodb } from '@repo/services-shared';

describe('resolveEntitlements', () => {
    beforeEach(() => { vi.clearAllMocks(); });

    it('returns Free plan entitlements when subscription is absent', async () => {
        vi.mocked(getSubscription).mockResolvedValue(null);
        vi.mocked(dynamodb.send).mockResolvedValue({ Items: [] } as never);

        const result = await resolveEntitlements('user-123');

        expect(result.planId).toBe(PlanId.Free);
        expect(result.features[FeatureFlagKey.PremiumDashboard]).toBe(false);
        expect(result.features[FeatureFlagKey.TeamMembers]).toBe(1);
    });

    it('returns Pro plan entitlements for active Pro subscriber', async () => {
        vi.mocked(getSubscription).mockResolvedValue({
            userId: 'user-123',
            planId: PlanId.Pro,
            status: SubscriptionStatus.Active,
            provider: BillingProvider.Stripe,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
        });
        vi.mocked(dynamodb.send).mockResolvedValue({ Items: [] } as never);

        const result = await resolveEntitlements('user-123');

        expect(result.planId).toBe(PlanId.Pro);
        expect(result.features[FeatureFlagKey.PremiumDashboard]).toBe(true);
        expect(result.features[FeatureFlagKey.AdvancedAnalytics]).toBe(true);
        expect(result.features[FeatureFlagKey.TeamMembers]).toBe(10);
    });

    it('applies DynamoDB overrides on top of plan entitlements', async () => {
        vi.mocked(getSubscription).mockResolvedValue({
            userId: 'user-123',
            planId: PlanId.Free,
            status: SubscriptionStatus.Active,
            provider: BillingProvider.Stripe,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
        });
        vi.mocked(dynamodb.send).mockResolvedValue({
            Items: [{ flagKey: FeatureFlagKey.PremiumDashboard, value: true }],
        } as never);

        const result = await resolveEntitlements('user-123');

        // Override grants access to Free user
        expect(result.features[FeatureFlagKey.PremiumDashboard]).toBe(true);
        expect(result.overrides[FeatureFlagKey.PremiumDashboard]).toBe(true);
    });

    it('treats canceled subscription as Free plan', async () => {
        vi.mocked(getSubscription).mockResolvedValue({
            userId: 'user-123',
            planId: PlanId.Pro,
            status: SubscriptionStatus.Canceled,
            provider: BillingProvider.Stripe,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
        });
        vi.mocked(dynamodb.send).mockResolvedValue({ Items: [] } as never);

        const result = await resolveEntitlements('user-123');

        expect(result.planId).toBe(PlanId.Free);
        expect(result.features[FeatureFlagKey.PremiumDashboard]).toBe(false);
    });
});
