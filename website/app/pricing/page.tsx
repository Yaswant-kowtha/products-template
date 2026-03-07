import Link from 'next/link';
import { getOrderedPlans } from '@repo/config';
import { FeatureFlagKey } from '@repo/types';

export default function PricingPage() {
    const plans = getOrderedPlans();

    return (
        <div style={{ minHeight: '100vh', padding: '4rem 2rem' }}>
            <div className="container">
                <div style={{ textAlign: 'center', marginBottom: '3.5rem' }}>
                    <h1 style={{ fontSize: '3rem', fontWeight: 800, marginBottom: '1rem' }}>Simple, transparent pricing</h1>
                    <p style={{ color: 'var(--color-text-muted)', fontSize: '1.125rem' }}>Start free. Upgrade when you&apos;re ready.</p>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.5rem', maxWidth: '960px', margin: '0 auto' }}>
                    {plans.map((plan) => {
                        const isPro = plan.monthlyPriceUsd > 0 && plan.monthlyPriceUsd < 50;
                        return (
                            <div key={plan.id} className="card" style={{ position: 'relative', border: isPro ? '2px solid var(--color-primary)' : undefined, padding: '2rem' }}>
                                {isPro && (
                                    <div style={{ position: 'absolute', top: '-13px', left: '50%', transform: 'translateX(-50%)', background: 'var(--color-primary)', color: 'white', padding: '0.25rem 1rem', borderRadius: '9999px', fontSize: '0.75rem', fontWeight: 700, whiteSpace: 'nowrap' }}>
                                        MOST POPULAR
                                    </div>
                                )}
                                <h2 style={{ fontSize: '1.375rem', fontWeight: 700, marginBottom: '0.5rem' }}>{plan.name}</h2>
                                <p style={{ color: 'var(--color-text-muted)', fontSize: '0.9rem', marginBottom: '1.5rem' }}>{plan.description}</p>
                                <div style={{ marginBottom: '1.5rem' }}>
                                    <span style={{ fontSize: '2.75rem', fontWeight: 800 }}>${plan.monthlyPriceUsd}</span>
                                    {plan.monthlyPriceUsd > 0 && <span style={{ color: 'var(--color-text-muted)', fontSize: '0.9rem' }}>/mo</span>}
                                </div>
                                <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.625rem', marginBottom: '2rem' }}>
                                    {Object.entries(plan.entitlements).map(([key, value]) => (
                                        <li key={key} style={{ display: 'flex', alignItems: 'center', gap: '0.625rem', fontSize: '0.9rem' }}>
                                            <span style={{ color: value ? 'var(--color-success)' : 'var(--color-text-muted)' }}>{value ? '✓' : '✗'}</span>
                                            <span style={{ color: value ? 'var(--color-text)' : 'var(--color-text-muted)' }}>
                                                {key === FeatureFlagKey.TeamMembers ? `Up to ${String(value)} team members` : key.replace(/_/g, ' ')}
                                            </span>
                                        </li>
                                    ))}
                                </ul>
                                <Link
                                    id={`pricing-cta-${plan.id}`}
                                    href={plan.monthlyPriceUsd === 0 ? '/signup' : `/api/payments/create-session?plan=${plan.id}`}
                                    className={`btn btn-full ${isPro ? 'btn-primary' : 'btn-secondary'}`}
                                >
                                    {plan.monthlyPriceUsd === 0 ? 'Get started free' : `Upgrade to ${plan.name}`}
                                </Link>
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
}
