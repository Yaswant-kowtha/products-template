// ============================================================
// plans.ts — Subscription plan definitions and entitlements
// Change plan pricing, names, and feature entitlements here.
// ============================================================

import type { Plan } from '@repo/types';
import { FeatureFlagKey, PlanId } from '@repo/types';

// ── DEMO-PRODUCT PLANS ────────────────────────────────
export const plans: Record<PlanId, Plan> = {
    [PlanId.Free]: {
        id: PlanId.Free,
        name: 'Starter',
        description: 'Perfect for individuals getting started',
        monthlyPriceUsd: 0,
        yearlyPriceUsd: 0,
        entitlements: {
            [FeatureFlagKey.PremiumDashboard]: false,
            [FeatureFlagKey.AdvancedAnalytics]: false,
            [FeatureFlagKey.ApiAccess]: false,
            [FeatureFlagKey.PrioritySupport]: false,
            [FeatureFlagKey.ExportData]: false,
            [FeatureFlagKey.CustomBranding]: false,
            [FeatureFlagKey.TeamMembers]: 1,
        },
    },

    [PlanId.Pro]: {
        id: PlanId.Pro,
        name: 'Growth',
        description: 'For growing teams who need more power',
        monthlyPriceUsd: 29,
        yearlyPriceUsd: 290,
        stripePriceIdMonthly: 'price_demoproduct_growth_monthly',
        stripePriceIdYearly: 'price_demoproduct_growth_yearly',
        appleProductId: 'io.demoproduct.growth.monthly',
        googleProductId: 'growth_monthly',
        entitlements: {
            [FeatureFlagKey.PremiumDashboard]: true,
            [FeatureFlagKey.AdvancedAnalytics]: true,
            [FeatureFlagKey.ApiAccess]: true,
            [FeatureFlagKey.PrioritySupport]: false,
            [FeatureFlagKey.ExportData]: true,
            [FeatureFlagKey.CustomBranding]: false,
            [FeatureFlagKey.TeamMembers]: 10,
        },
    },

    [PlanId.Enterprise]: {
        id: PlanId.Enterprise,
        name: 'Scale',
        description: 'For large organizations with advanced needs',
        monthlyPriceUsd: 149,
        yearlyPriceUsd: 1490,
        stripePriceIdMonthly: 'price_demoproduct_scale_monthly',
        stripePriceIdYearly: 'price_demoproduct_scale_yearly',
        appleProductId: 'io.demoproduct.scale.monthly',
        googleProductId: 'scale_monthly',
        entitlements: {
            [FeatureFlagKey.PremiumDashboard]: true,
            [FeatureFlagKey.AdvancedAnalytics]: true,
            [FeatureFlagKey.ApiAccess]: true,
            [FeatureFlagKey.PrioritySupport]: true,
            [FeatureFlagKey.ExportData]: true,
            [FeatureFlagKey.CustomBranding]: true,
            [FeatureFlagKey.TeamMembers]: 999,
        },
    },
};

export const getPlan = (planId: PlanId): Plan => {
    const plan = plans[planId];
    if (!plan) throw new Error(`Unknown plan: ${planId}`);
    return plan;
};

export const getOrderedPlans = (): Plan[] => [
    plans[PlanId.Free],
    plans[PlanId.Pro],
    plans[PlanId.Enterprise],
];
