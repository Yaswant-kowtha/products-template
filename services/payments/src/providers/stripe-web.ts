// ============================================================
// providers/stripe-web.ts — Stripe Checkout implementation
// Web-only (Next.js). Mobile flows use Apple IAP / Google Play.
// ============================================================

import Stripe from 'stripe';
import { getPlan } from '@repo/config';
import { logger, acquireIdempotencyLock, markEventProcessed } from '@repo/services-shared';
import type { Subscription } from '@repo/types';
import { BillingProvider as BillingProviderEnum, PlanId, SubscriptionStatus } from '@repo/types';
import type { BillingProvider, CheckoutOptions } from './base';
import { upsertSubscription } from '../../subscriptions/src/repository';

// TODO: Set STRIPE_SECRET_KEY in .env.local / SSM
const stripe = new Stripe(process.env['STRIPE_SECRET_KEY'] ?? 'sk_test_TODO', {
    apiVersion: '2023-10-16',
});

const WEBHOOK_SECRET = process.env['STRIPE_WEBHOOK_SECRET'] ?? 'whsec_TODO';

export const stripeWebProvider: BillingProvider = {
    async createCheckoutSession({ userId, planId, interval, successUrl, cancelUrl }) {
        const plan = getPlan(planId);
        const priceId =
            interval === 'yearly' ? plan.stripePriceIdYearly : plan.stripePriceIdMonthly;

        if (!priceId) throw new Error(`No Stripe price ID configured for plan: ${planId}`);

        if (process.env['STRIPE_MOCK'] === 'true') {
            logger.info('STRIPE_MOCK=true: Bypassing Stripe and auto-upgrading user');
            const nextYear = new Date();
            nextYear.setFullYear(nextYear.getFullYear() + 1);

            await upsertSubscription({
                userId,
                planId,
                status: SubscriptionStatus.Active,
                provider: BillingProviderEnum.Stripe,
                providerSubscriptionId: `mock_sub_${Date.now()}`,
                currentPeriodStart: new Date().toISOString(),
                currentPeriodEnd: nextYear.toISOString(),
                cancelAtPeriodEnd: false,
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString(),
            });

            return { url: `${successUrl}?session_id=mock_session`, sessionId: 'mock_session' };
        }

        const session = await stripe.checkout.sessions.create({
            mode: 'subscription',
            line_items: [{ price: priceId, quantity: 1 }],
            success_url: successUrl,
            cancel_url: cancelUrl,
            metadata: { userId, planId },
            subscription_data: { metadata: { userId, planId } },
        });

        logger.info('Stripe checkout session created', { userId, planId, sessionId: session.id });
        return { url: session.url ?? '', sessionId: session.id };
    },

    async handleWebhook(payload, signature) {
        let event: Stripe.Event;
        try {
            event = stripe.webhooks.constructEvent(payload, signature, WEBHOOK_SECRET);
        } catch (err) {
            logger.error('Stripe webhook signature verification failed', { err });
            throw new Error('Invalid webhook signature');
        }

        // Idempotency: skip if already processed
        const acquired = await acquireIdempotencyLock(event.id);
        if (!acquired) return;

        try {
            await processStripeEvent(event);
            await markEventProcessed(event.id, 'processed');
        } catch (err) {
            await markEventProcessed(event.id, 'failed');
            throw err;
        }
    },

    async refreshSubscription(userId, providerSubscriptionId) {
        const stripeSub = await stripe.subscriptions.retrieve(providerSubscriptionId);
        return stripeSubToModel(userId, stripeSub);
    },
};

const processStripeEvent = async (event: Stripe.Event): Promise<void> => {
    logger.info('Processing Stripe event', { type: event.type, id: event.id });

    switch (event.type) {
        case 'checkout.session.completed': {
            const session = event.data.object as Stripe.Checkout.Session;
            const userId = session.metadata?.['userId'];
            const planId = session.metadata?.['planId'] as PlanId | undefined;
            const subId = session.subscription as string | null;
            if (!userId || !planId || !subId) break;

            const stripeSub = await stripe.subscriptions.retrieve(subId);
            await upsertSubscription(stripeSubToModel(userId, stripeSub, planId));
            break;
        }

        case 'customer.subscription.updated':
        case 'customer.subscription.deleted': {
            const stripeSub = event.data.object as Stripe.Subscription;
            const userId = stripeSub.metadata['userId'];
            if (!userId) break;
            const planId = (stripeSub.metadata['planId'] as PlanId) ?? PlanId.Free;
            await upsertSubscription(stripeSubToModel(userId, stripeSub, planId));
            break;
        }

        default:
            logger.info('Unhandled Stripe event type', { type: event.type });
    }
};

const stripeSubToModel = (
    userId: string,
    stripeSub: Stripe.Subscription,
    planId?: PlanId,
): Subscription => ({
    userId,
    planId: (planId ?? PlanId.Free),
    status: mapStripeStatus(stripeSub.status),
    provider: BillingProviderEnum.Stripe,
    providerSubscriptionId: stripeSub.id,
    currentPeriodStart: new Date((stripeSub.current_period_start ?? 0) * 1000).toISOString(),
    currentPeriodEnd: new Date((stripeSub.current_period_end ?? 0) * 1000).toISOString(),
    cancelAtPeriodEnd: stripeSub.cancel_at_period_end,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
});

const mapStripeStatus = (status: Stripe.Subscription.Status): SubscriptionStatus => {
    const map: Record<string, SubscriptionStatus> = {
        active: SubscriptionStatus.Active,
        canceled: SubscriptionStatus.Canceled,
        past_due: SubscriptionStatus.PastDue,
        trialing: SubscriptionStatus.Trialing,
        incomplete: SubscriptionStatus.Incomplete,
    };
    return map[status] ?? SubscriptionStatus.Incomplete;
};
