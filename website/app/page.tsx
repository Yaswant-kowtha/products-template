import Link from 'next/link';
import { branding } from '@repo/config';

export default function HomePage() {
    return (
        <main style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '2rem', padding: '2rem' }}>
            <div style={{ textAlign: 'center', maxWidth: '640px' }}>
                <div style={{ marginBottom: '1.5rem' }}>
                    <span style={{ background: 'rgba(99,102,241,0.15)', color: 'var(--color-primary)', padding: '0.375rem 1rem', borderRadius: '9999px', fontSize: '0.875rem', fontWeight: 600 }}>
                        White-label starter ready
                    </span>
                </div>
                <h1 style={{ fontSize: '3.5rem', fontWeight: 800, lineHeight: 1.1, marginBottom: '1.25rem', background: 'linear-gradient(135deg, #f8fafc, #6366f1)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                    {branding.appName}
                </h1>
                <p style={{ fontSize: '1.25rem', color: 'var(--color-text-muted)', marginBottom: '2.5rem', lineHeight: 1.6 }}>
                    {branding.tagline}
                </p>
                <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
                    <Link href="/signup" className="btn btn-primary" style={{ padding: '0.875rem 2rem', fontSize: '1rem' }}>
                        Get started free
                    </Link>
                    <Link href="/pricing" className="btn btn-secondary" style={{ padding: '0.875rem 2rem', fontSize: '1rem' }}>
                        See pricing
                    </Link>
                </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1rem', maxWidth: '860px', width: '100%' }}>
                {[
                    { title: '🔐 Auth', desc: 'Cognito signup, login, forgot password, JWT refresh' },
                    { title: '💳 Billing', desc: 'Stripe web + Apple IAP + Google Play stubs' },
                    { title: '🎯 Entitlements', desc: 'Plan-based feature gating with admin overrides' },
                ].map((f) => (
                    <div key={f.title} className="card" style={{ textAlign: 'center' }}>
                        <div style={{ fontSize: '1.25rem', marginBottom: '0.5rem' }}>{f.title}</div>
                        <p style={{ color: 'var(--color-text-muted)', fontSize: '0.875rem', lineHeight: 1.5 }}>{f.desc}</p>
                    </div>
                ))}
            </div>
        </main>
    );
}
