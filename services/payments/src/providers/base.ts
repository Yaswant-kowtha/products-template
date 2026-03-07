// ============================================================
// providers/base.ts — Billing provider abstraction interface
// All billing providers must implement this interface.
// ============================================================

import type { Subscription } from '@repo/types';
import type { PlanId } from '@repo/types';

export interface CheckoutOptions {
    userId: string;
    planId: PlanId;
    interval: 'monthly' | 'yearly';
    successUrl: string;
    cancelUrl: string;
}

export interface BillingProvider {
    /**
     * Create a checkout session / initiate purchase flow.
     * Returns a redirect URL (Stripe) or receipt data (IAP).
     */
    createCheckoutSession(options: CheckoutOptions): Promise<{ url: string; sessionId: string }>;

    /**
     * Handle an incoming webhook/notification from the provider.
     * Must be idempotent — will be called potentially multiple times.
     */
    handleWebhook(payload: Buffer | string, signature: string): Promise<void>;

    /**
     * Fetch and refresh the user's subscription state from the provider.
     */
    refreshSubscription(userId: string, providerSubscriptionId: string): Promise<Subscription>;
}
