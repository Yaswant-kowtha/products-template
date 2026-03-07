// ============================================================
// @repo/api-contracts — Zod schemas for all API endpoints
// Used by both frontend clients and Lambda handlers.
// ============================================================

import { z } from 'zod';
import { BillingProvider, FeatureFlagKey, PlanId, SubscriptionStatus } from '@repo/types';

// ─── Auth Contracts ───────────────────────────────────────────
export const SignupRequest = z.object({
    email: z.string().email(),
    password: z.string().min(8, 'Password must be at least 8 characters'),
    displayName: z.string().min(2).max(50),
});

export const LoginRequest = z.object({
    email: z.string().email(),
    password: z.string().min(1),
});

export const VerifyEmailRequest = z.object({
    email: z.string().email(),
    code: z.string().length(6),
});

export const ForgotPasswordRequest = z.object({
    email: z.string().email(),
});

export const ResetPasswordRequest = z.object({
    email: z.string().email(),
    code: z.string().length(6),
    newPassword: z.string().min(8),
});

export const RefreshTokenRequest = z.object({
    refreshToken: z.string().min(1),
});

// ─── User Contracts ───────────────────────────────────────────
export const UpdateUserRequest = z.object({
    email: z.string().email().optional(),
});

// ─── Profile Contracts ────────────────────────────────────────
export const UpdateProfileRequest = z.object({
    displayName: z.string().min(2).max(50).optional(),
    avatarUrl: z.string().url().optional(),
    bio: z.string().max(500).optional(),
    timezone: z.string().optional(),
});

// ─── Subscription Contracts ───────────────────────────────────
export const UpgradeSubscriptionRequest = z.object({
    planId: z.nativeEnum(PlanId),
    interval: z.enum(['monthly', 'yearly']).default('monthly'),
    provider: z.nativeEnum(BillingProvider).default(BillingProvider.Stripe),
});

export const SubscriptionResponse = z.object({
    userId: z.string(),
    planId: z.nativeEnum(PlanId),
    status: z.nativeEnum(SubscriptionStatus),
    provider: z.nativeEnum(BillingProvider),
    currentPeriodEnd: z.string().optional(),
    cancelAtPeriodEnd: z.boolean().optional(),
});

// ─── Payment Contracts ────────────────────────────────────────
export const CreateCheckoutSessionRequest = z.object({
    planId: z.nativeEnum(PlanId),
    interval: z.enum(['monthly', 'yearly']).default('monthly'),
    successUrl: z.string().url(),
    cancelUrl: z.string().url(),
});

export const CreateCheckoutSessionResponse = z.object({
    url: z.string().url(),
    sessionId: z.string(),
});

// ─── Feature Flag Contracts ───────────────────────────────────
export const FeatureFlagResponse = z.record(
    z.nativeEnum(FeatureFlagKey),
    z.union([z.boolean(), z.number()]),
);

// ─── Health Contract ──────────────────────────────────────────
export const HealthResponse = z.object({
    status: z.literal('ok'),
    version: z.string(),
    env: z.string(),
    timestamp: z.string(),
});

// ─── Inferred Types ───────────────────────────────────────────
export type SignupRequest = z.infer<typeof SignupRequest>;
export type LoginRequest = z.infer<typeof LoginRequest>;
export type VerifyEmailRequest = z.infer<typeof VerifyEmailRequest>;
export type ForgotPasswordRequest = z.infer<typeof ForgotPasswordRequest>;
export type ResetPasswordRequest = z.infer<typeof ResetPasswordRequest>;
export type RefreshTokenRequest = z.infer<typeof RefreshTokenRequest>;
export type UpdateUserRequest = z.infer<typeof UpdateUserRequest>;
export type UpdateProfileRequest = z.infer<typeof UpdateProfileRequest>;
export type UpgradeSubscriptionRequest = z.infer<typeof UpgradeSubscriptionRequest>;
export type SubscriptionResponse = z.infer<typeof SubscriptionResponse>;
export type CreateCheckoutSessionRequest = z.infer<typeof CreateCheckoutSessionRequest>;
export type CreateCheckoutSessionResponse = z.infer<typeof CreateCheckoutSessionResponse>;
export type FeatureFlagResponse = z.infer<typeof FeatureFlagResponse>;
export type HealthResponse = z.infer<typeof HealthResponse>;
