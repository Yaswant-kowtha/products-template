// ============================================================
// @repo/types — Core domain types shared across the monorepo
// ============================================================

// ─── Auth ────────────────────────────────────────────────────
export interface AuthTokens {
    accessToken: string;
    idToken: string;
    refreshToken: string;
    expiresIn: number;
}

export interface JwtPayload {
    sub: string;
    email: string;
    'custom:role'?: UserRole;
    'cognito:groups'?: string[];
    exp: number;
    iat: number;
}

// ─── User ────────────────────────────────────────────────────
export type UserRole = 'user' | 'admin';

export interface User {
    userId: string;
    email: string;
    role: UserRole;
    createdAt: string;
    updatedAt: string;
    isEmailVerified: boolean;
}

// ─── Profile ──────────────────────────────────────────────────
export interface Profile {
    userId: string;
    displayName: string;
    avatarUrl?: string;
    bio?: string;
    timezone?: string;
    createdAt: string;
    updatedAt: string;
}

// ─── Plans & Subscriptions ───────────────────────────────────
export enum PlanId {
    Free = 'free',
    Pro = 'pro',
    Enterprise = 'enterprise',
}

export enum SubscriptionStatus {
    Active = 'active',
    Canceled = 'canceled',
    PastDue = 'past_due',
    Trialing = 'trialing',
    Incomplete = 'incomplete',
}

export enum BillingProvider {
    Stripe = 'stripe',
    Apple = 'apple',
    Google = 'google',
}

export interface Subscription {
    userId: string;
    planId: PlanId;
    status: SubscriptionStatus;
    provider: BillingProvider;
    providerSubscriptionId?: string;
    currentPeriodStart?: string;
    currentPeriodEnd?: string;
    cancelAtPeriodEnd?: boolean;
    createdAt: string;
    updatedAt: string;
}

export interface Plan {
    id: PlanId;
    name: string;
    description: string;
    monthlyPriceUsd: number;
    yearlyPriceUsd: number;
    stripePriceIdMonthly?: string;
    stripePriceIdYearly?: string;
    appleProductId?: string;
    googleProductId?: string;
    entitlements: EntitlementMap;
}

// ─── Entitlements ─────────────────────────────────────────────
export enum FeatureFlagKey {
    PremiumDashboard = 'premium_dashboard',
    AdvancedAnalytics = 'advanced_analytics',
    ApiAccess = 'api_access',
    PrioritySupport = 'priority_support',
    ExportData = 'export_data',
    CustomBranding = 'custom_branding',
    TeamMembers = 'team_members',
}

export type EntitlementMap = Partial<Record<FeatureFlagKey, boolean | number>>;

export interface Entitlement {
    userId: string;
    planId: PlanId;
    features: EntitlementMap;
    overrides: EntitlementMap;
    resolvedAt: string;
}

export interface FeatureFlagOverride {
    userId: string;
    flagKey: FeatureFlagKey;
    value: boolean | number;
    reason?: string;
    expiresAt?: string;
}

// ─── Webhook Events ───────────────────────────────────────────
export interface WebhookEvent {
    eventId: string;
    provider: BillingProvider;
    type: string;
    payload: Record<string, unknown>;
    processedAt?: string;
    status: 'pending' | 'processed' | 'failed';
    createdAt: string;
}

// ─── API Responses ────────────────────────────────────────────
export interface ApiResponse<T> {
    success: boolean;
    data?: T;
    error?: ApiError;
    meta?: ResponseMeta;
}

export interface ApiError {
    code: string;
    message: string;
    details?: Record<string, string>;
}

export interface ResponseMeta {
    requestId?: string;
    timestamp: string;
    total?: number;
    page?: number;
    pageSize?: number;
}

export interface PaginatedResponse<T> extends ApiResponse<T[]> {
    meta: ResponseMeta & {
        total: number;
        page: number;
        pageSize: number;
        nextToken?: string;
    };
}
