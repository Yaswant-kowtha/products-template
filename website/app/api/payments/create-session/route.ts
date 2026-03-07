import { NextResponse } from 'next/server';
import Stripe from 'stripe';
import { getPlan } from '@repo/config';
import { PlanId } from '@repo/types';

// TODO: Set STRIPE_SECRET_KEY environment variable
const stripe = new Stripe(process.env['STRIPE_SECRET_KEY'] ?? 'sk_test_TODO', {
    apiVersion: '2023-10-16',
});

export async function GET(request: Request): Promise<NextResponse> {
    const { searchParams } = new URL(request.url);
    const planIdParam = searchParams.get('plan') as PlanId | null;
    const interval = (searchParams.get('interval') ?? 'monthly') as 'monthly' | 'yearly';

    if (!planIdParam || !Object.values(PlanId).includes(planIdParam)) {
        return NextResponse.json({ error: 'Invalid plan' }, { status: 400 });
    }

    const plan = getPlan(planIdParam);
    if (plan.monthlyPriceUsd === 0) {
        return NextResponse.redirect(new URL('/signup', request.url));
    }

    const priceId = interval === 'yearly' ? plan.stripePriceIdYearly : plan.stripePriceIdMonthly;
    if (!priceId) {
        return NextResponse.json({ error: 'Price not configured for this plan' }, { status: 400 });
    }

    const baseUrl = process.env['NEXT_PUBLIC_API_URL'] ?? 'http://localhost:3000';

    try {
        const session = await stripe.checkout.sessions.create({
            mode: 'subscription',
            line_items: [{ price: priceId, quantity: 1 }],
            success_url: `${baseUrl}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
            cancel_url: `${baseUrl}/checkout/failure`,
            metadata: { planId: planIdParam },
        });
        return NextResponse.redirect(session.url ?? `${baseUrl}/checkout/failure`);
    } catch (err) {
        console.error('Stripe session creation failed:', err);
        return NextResponse.json({ error: 'Failed to create checkout session' }, { status: 500 });
    }
}
