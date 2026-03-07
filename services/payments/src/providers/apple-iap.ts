// ============================================================
// providers/apple-iap.ts — Apple In-App Purchase stub
// TODO: Implement Apple receipt/token validation before launch.
// ============================================================

import { logger } from '@repo/services-shared';
import type { BillingProvider } from './base';

export const appleIapProvider: BillingProvider = {
    async createCheckoutSession({ userId, planId }) {
        // Apple IAP does not use a server-side checkout session.
        // The purchase is initiated on-device via StoreKit.
        // This stub is kept for interface compliance.
        logger.warn('Apple IAP: createCheckoutSession called — use on-device StoreKit instead', {
            userId,
            planId,
        });
        // TODO: Return a deep link or product ID for the mobile app to initiate StoreKit purchase
        return { url: '', sessionId: '' };
    },

    async handleWebhook(payload, _signature) {
        // TODO: Validate Apple receipt server-to-server notification
        // Apple sends S2S notifications to a URL you configure in App Store Connect.
        // Verify using: https://buy.itunes.apple.com/verifyReceipt (production)
        //               https://sandbox.itunes.apple.com/verifyReceipt (sandbox)
        logger.warn('Apple IAP: handleWebhook stub called — not yet implemented');
        const body = typeof payload === 'string' ? JSON.parse(payload) : {};
        logger.info('Apple IAP webhook payload', { body });
        // TODO: Parse notificationType (DID_RENEW, DID_FAIL_TO_RENEW, CANCEL, etc.)
        // TODO: Update DynamoDB subscription via upsertSubscription()
    },

    async refreshSubscription(userId, providerSubscriptionId) {
        // TODO: Verify receipt via Apple receipt validation API
        // TODO: Map Apple subscription status → SubscriptionStatus enum
        logger.warn('Apple IAP: refreshSubscription stub called', {
            userId,
            providerSubscriptionId,
        });
        throw new Error('Apple IAP refreshSubscription: not yet implemented');
    },
};
