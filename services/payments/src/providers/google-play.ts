// ============================================================
// providers/google-play.ts — Google Play Billing stub
// TODO: Implement Google Play Developer API validation before launch.
// ============================================================

import { logger } from '@repo/services-shared';
import type { BillingProvider } from './base';

export const googlePlayProvider: BillingProvider = {
    async createCheckoutSession({ userId, planId }) {
        // Google Play IAP does not use server-side checkout sessions.
        // Purchase is initiated on-device via Google Play Billing Library.
        logger.warn('Google Play: createCheckoutSession called — use on-device billing instead', {
            userId,
            planId,
        });
        // TODO: Return productId from packages/config/plans.ts for mobile to use
        return { url: '', sessionId: '' };
    },

    async handleWebhook(payload, _signature) {
        // TODO: Validate Google Play real-time developer notification (RTDN)
        // Configure RTDN in Google Play Console → Monetize → Subscriptions → Real-time notifications
        // RTDN sends a Pub/Sub message; decode base64 body → DeveloperNotification
        logger.warn('Google Play: handleWebhook stub called — not yet implemented');
        const body = typeof payload === 'string' ? JSON.parse(payload) : {};
        logger.info('Google Play webhook payload', { body });
        // TODO: Call Google Play Developer API to verify purchaseToken
        // GET https://androidpublisher.googleapis.com/androidpublisher/v3/applications/{packageName}/purchases/subscriptions/{subscriptionId}/tokens/{token}
        // TODO: Map acknowledgementState / paymentState → SubscriptionStatus
        // TODO: Update DynamoDB subscription via upsertSubscription()
    },

    async refreshSubscription(userId, providerSubscriptionId) {
        // TODO: Use Google Play Developer API to verify subscription state
        // Requires service account credentials (GOOGLE_PLAY_SERVICE_ACCOUNT_JSON env var)
        logger.warn('Google Play: refreshSubscription stub called', {
            userId,
            providerSubscriptionId,
        });
        throw new Error('Google Play refreshSubscription: not yet implemented');
    },
};
