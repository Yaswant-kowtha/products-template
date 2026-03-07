import type { APIGatewayProxyEventV2WithJWTAuthorizer, APIGatewayProxyResultV2 } from 'aws-lambda';
import { withAuth, ok, badRequest, internalError } from '@repo/services-shared';
import { logger } from '@repo/services-shared';
import { CreateCheckoutSessionRequest } from '@repo/api-contracts';
import { BillingProvider as BillingProviderEnum } from '@repo/types';
import { stripeWebProvider } from './providers/stripe-web';
import { appleIapProvider } from './providers/apple-iap';
import { googlePlayProvider } from './providers/google-play';
import type { BillingProvider } from './providers/base';

const providers: Record<string, BillingProvider> = {
    [BillingProviderEnum.Stripe]: stripeWebProvider,
    [BillingProviderEnum.Apple]: appleIapProvider,
    [BillingProviderEnum.Google]: googlePlayProvider,
};

// POST /payments/checkout-session (authenticated)
export const checkoutHandler = async (
    event: APIGatewayProxyEventV2WithJWTAuthorizer,
): Promise<APIGatewayProxyResultV2> =>
    withAuth(async (_event, userId) => {
        const body = JSON.parse(event.body ?? '{}') as unknown;
        const parsed = CreateCheckoutSessionRequest.safeParse(body);
        if (!parsed.success) return badRequest({ message: 'Validation failed' });

        const { planId, interval, successUrl, cancelUrl } = parsed.data;
        const providerKey = BillingProviderEnum.Stripe; // Web always uses Stripe
        const provider = providers[providerKey];
        if (!provider) return badRequest({ message: 'Unsupported billing provider' });

        try {
            const result = await provider.createCheckoutSession({
                userId, planId, interval, successUrl, cancelUrl,
            });
            return ok(result);
        } catch (err) {
            return internalError(err);
        }
    })(event);

// POST /payments/webhook (unauthenticated — verified by signature)
export const webhookHandler = async (
    event: { body?: string; headers: Record<string, string | undefined> },
): Promise<APIGatewayProxyResultV2> => {
    const signature = event.headers['stripe-signature'] ?? '';
    const payload = event.body ?? '';

    if (!signature) {
        logger.warn('Webhook received without signature');
        return { statusCode: 400, body: JSON.stringify({ error: 'Missing signature' }) };
    }

    try {
        await stripeWebProvider.handleWebhook(payload, signature);
        return { statusCode: 200, body: JSON.stringify({ received: true }) };
    } catch (err) {
        logger.error('Webhook processing failed', { err });
        return { statusCode: 500, body: JSON.stringify({ error: 'Webhook failed' }) };
    }
};
