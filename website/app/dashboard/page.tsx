import { branding } from '@repo/config';

export default function DashboardPage() {
    return (
        <div>
            <h1 style={{ fontSize: '2rem', fontWeight: 700, marginBottom: '0.5rem' }}>Welcome back 👋</h1>
            <p style={{ color: 'var(--color-text-muted)', marginBottom: '2.5rem' }}>
                You&apos;re now using {branding.appName}. Explore the features below.
            </p>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1.25rem' }}>
                {[
                    { title: 'Profile', desc: 'Update your display name and avatar', href: '/dashboard/profile', icon: '👤' },
                    { title: 'Settings', desc: 'Configure your preferences', href: '/dashboard/settings', icon: '⚙️' },
                    { title: 'Premium Feature', desc: 'Unlock with a Pro subscription', href: '/dashboard/premium-feature', icon: '⭐' },
                ].map((card) => (
                    <a key={card.title} href={card.href} className="card" style={{ display: 'block', textDecoration: 'none', transition: 'transform 0.2s', cursor: 'pointer' }}
                        onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.transform = 'translateY(-2px)'; }}
                        onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.transform = 'none'; }}
                    >
                        <div style={{ fontSize: '1.75rem', marginBottom: '0.75rem' }}>{card.icon}</div>
                        <h2 style={{ fontSize: '1.0625rem', fontWeight: 600, marginBottom: '0.375rem' }}>{card.title}</h2>
                        <p style={{ color: 'var(--color-text-muted)', fontSize: '0.875rem' }}>{card.desc}</p>
                    </a>
                ))}
            </div>
        </div>
    );
}
