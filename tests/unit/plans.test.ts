import { describe, it, expect } from 'vitest';
import { getPlan, getOrderedPlans } from '@repo/config';
import { FeatureFlagKey, PlanId } from '@repo/types';

describe('packages/config — plans', () => {
    it('getPlan returns correct plan for each PlanId', () => {
        const free = getPlan(PlanId.Free);
        expect(free.id).toBe(PlanId.Free);
        expect(free.monthlyPriceUsd).toBe(0);

        const pro = getPlan(PlanId.Pro);
        expect(pro.id).toBe(PlanId.Pro);
        expect(pro.monthlyPriceUsd).toBeGreaterThan(0);

        const enterprise = getPlan(PlanId.Enterprise);
        expect(enterprise.id).toBe(PlanId.Enterprise);
        expect(enterprise.monthlyPriceUsd).toBeGreaterThan(pro.monthlyPriceUsd);
    });

    it('Free plan does not grant premium features', () => {
        const plan = getPlan(PlanId.Free);
        expect(plan.entitlements[FeatureFlagKey.PremiumDashboard]).toBe(false);
        expect(plan.entitlements[FeatureFlagKey.AdvancedAnalytics]).toBe(false);
    });

    it('Pro plan grants premium_dashboard and advanced_analytics', () => {
        const plan = getPlan(PlanId.Pro);
        expect(plan.entitlements[FeatureFlagKey.PremiumDashboard]).toBe(true);
        expect(plan.entitlements[FeatureFlagKey.AdvancedAnalytics]).toBe(true);
    });

    it('Enterprise plan grants all features', () => {
        const plan = getPlan(PlanId.Enterprise);
        expect(plan.entitlements[FeatureFlagKey.PrioritySupport]).toBe(true);
        expect(plan.entitlements[FeatureFlagKey.CustomBranding]).toBe(true);
    });

    it('getOrderedPlans returns plans in Free → Pro → Enterprise order', () => {
        const [free, pro, enterprise] = getOrderedPlans();
        expect(free?.id).toBe(PlanId.Free);
        expect(pro?.id).toBe(PlanId.Pro);
        expect(enterprise?.id).toBe(PlanId.Enterprise);
    });

    it('throws for unknown plan ID', () => {
        expect(() => getPlan('unknown' as PlanId)).toThrow();
    });
});
