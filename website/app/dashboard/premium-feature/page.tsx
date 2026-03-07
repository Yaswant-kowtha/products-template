import Link from 'next/link';

export default function PremiumFeaturePage() {
    // In production, check entitlements server-side (cookies → API call)
    // For demo: read from cookie/query param; real apps use server component + redirect
    return (
        <div style={{ maxWidth: '640px' }}>
            <h1 style={{ fontSize: '1.875rem', fontWeight: 700, marginBottom: '0.5rem' }}>⭐ Premium Feature</h1>
            <p style={{ color: 'var(--color-text-muted)', marginBottom: '2rem' }}>Advanced analytics available on Pro and Enterprise plans</p>

            {/* Feature Gate Demo — rendered client-side for template demo purposes */}
            <PremiumGate />
        </div>
    );
}

function PremiumGate() {
    'use client';
    // In real usage: call GET /flags to check entitlement, redirect if locked
    // For template demo, we show both states with a toggle
    return (
        <div>
            {/* Paywall (shown when not entitled) */}
            <div className="card" style={{ border: '1px solid rgba(99,102,241,0.3)', background: 'rgba(99,102,241,0.05)', textAlign: 'center', padding: '3rem' }}>
                <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🔒</div>
                <h2 style={{ fontSize: '1.375rem', fontWeight: 700, marginBottom: '0.75rem' }}>Pro Feature</h2>
                <p style={{ color: 'var(--color-text-muted)', marginBottom: '2rem', lineHeight: 1.6 }}>
                    Advanced analytics charts and data exports are available on the Pro plan and above.
                    Upgrade now to unlock this feature.
                </p>
                <Link id="paywall-upgrade-btn" href="/pricing" className="btn btn-primary" style={{ padding: '0.875rem 2.5rem', fontSize: '1rem' }}>
                    Upgrade to Pro →
                </Link>
            </div>

            {/* Premium content (shown when entitled) — demo below paywall */}
            <div className="card" style={{ marginTop: '1.5rem', opacity: 0.4, pointerEvents: 'none' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                    <h3 style={{ fontWeight: 600 }}>Advanced Analytics</h3>
                    <span className="badge badge-pro">Pro</span>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1rem' }}>
                    {['Total Users', 'MRR', 'Churn Rate'].map((metric) => (
                        <div key={metric} style={{ background: 'var(--color-background)', borderRadius: '8px', padding: '1rem', textAlign: 'center' }}>
                            <div style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--color-primary)' }}>—</div>
                            <div style={{ color: 'var(--color-text-muted)', fontSize: '0.8125rem', marginTop: '0.25rem' }}>{metric}</div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
