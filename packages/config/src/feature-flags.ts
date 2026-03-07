// ============================================================
// feature-flags.ts — Feature flag definitions and defaults
// ============================================================

import { FeatureFlagKey } from '@repo/types';

export interface FeatureFlagDefinition {
    key: FeatureFlagKey;
    description: string;
    defaultValue: boolean | number;
}

export const featureFlags: Record<FeatureFlagKey, FeatureFlagDefinition> = {
    [FeatureFlagKey.PremiumDashboard]: {
        key: FeatureFlagKey.PremiumDashboard,
        description: 'Access to the premium dashboard with advanced widgets',
        defaultValue: false,
    },
    [FeatureFlagKey.AdvancedAnalytics]: {
        key: FeatureFlagKey.AdvancedAnalytics,
        description: 'Advanced analytics charts and data exports',
        defaultValue: false,
    },
    [FeatureFlagKey.ApiAccess]: {
        key: FeatureFlagKey.ApiAccess,
        description: 'Programmatic API access via API keys',
        defaultValue: false,
    },
    [FeatureFlagKey.PrioritySupport]: {
        key: FeatureFlagKey.PrioritySupport,
        description: 'Priority support queue with SLA guarantees',
        defaultValue: false,
    },
    [FeatureFlagKey.ExportData]: {
        key: FeatureFlagKey.ExportData,
        description: 'Export data to CSV/JSON',
        defaultValue: false,
    },
    [FeatureFlagKey.CustomBranding]: {
        key: FeatureFlagKey.CustomBranding,
        description: 'White-label branding for the app',
        defaultValue: false,
    },
    [FeatureFlagKey.TeamMembers]: {
        key: FeatureFlagKey.TeamMembers,
        description: 'Maximum number of team members allowed',
        defaultValue: 1,
    },
};

export const getDefaultFlagValue = (key: FeatureFlagKey): boolean | number => {
    return featureFlags[key]?.defaultValue ?? false;
};
