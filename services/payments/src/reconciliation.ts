// ============================================================
// reconciliation.ts — Stripe ↔ DynamoDB subscription reconciler
// Runs daily via EventBridge scheduled rule.
// ============================================================

import Stripe from 'stripe';
import { logger } from '@repo/services-shared';
import { getSubscription, upsertSubscription } from '../../subscriptions/src/repository';
import { BillingProvider, PlanId, SubscriptionStatus } from '@repo/types';

// TODO: Set STRIPE_SECRET_KEY in SSM / Lambda env
const stripe = new Stripe(process.env['STRIPE_SECRET_KEY'] ?? 'sk_test_TODO', {
    apiVersion: '2023-10-16',
});

export const reconcileHandler = async (): Promise<void> => {
    logger.info('Reconciliation job started');
    let processed = 0;
    let discrepancies = 0;

    // Paginate through all active Stripe subscriptions
    let startingAfter: string | undefined;
    do {
        const params: Stripe.SubscriptionListParams = {
            status: 'active',
            limit: 100,
        };
        if (startingAfter) params.starting_after = startingAfter;
        const page = await stripe.subscriptions.list(params);

        for (const stripeSub of page.data) {
            const userId = stripeSub.metadata['userId'];
            if (!userId) continue;

            const dbSub = await getSubscription(userId);
            const expectedStatus =
                stripeSub.status === 'active' ? SubscriptionStatus.Active : SubscriptionStatus.Canceled;

            if (dbSub?.status !== expectedStatus) {
                logger.warn('Reconciliation: discrepancy found', {
                    userId,
                    dbStatus: dbSub?.status,
                    stripeStatus: stripeSub.status,
                });
                discrepancies++;
                // Auto-correct
                await upsertSubscription({
                    userId,
                    planId: (stripeSub.metadata['planId'] as PlanId) ?? PlanId.Free,
                    status: expectedStatus,
                    provider: BillingProvider.Stripe,
                    providerSubscriptionId: stripeSub.id,
                    currentPeriodEnd: new Date(stripeSub.current_period_end * 1000).toISOString(),
                    cancelAtPeriodEnd: stripeSub.cancel_at_period_end,
                    createdAt: dbSub?.createdAt ?? new Date().toISOString(),
                    updatedAt: new Date().toISOString(),
                });
            }
            processed++;
        }

        startingAfter = page.has_more ? page.data[page.data.length - 1]?.id : undefined;
    } while (startingAfter);

    logger.info('Reconciliation complete', { processed, discrepancies });
};
