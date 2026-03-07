import Link from 'next/link';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
    return (
        <div style={{ display: 'flex', minHeight: '100vh' }}>
            {/* Sidebar */}
            <nav style={{ width: '240px', background: 'var(--color-surface)', borderRight: '1px solid var(--color-border)', padding: '2rem 1rem', display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                <div style={{ fontWeight: 700, fontSize: '1.125rem', marginBottom: '2rem', padding: '0 0.75rem', color: 'var(--color-primary)' }}>
                    Dashboard
                </div>
                {[
                    { href: '/dashboard', label: '🏠 Home' },
                    { href: '/dashboard/profile', label: '👤 Profile' },
                    { href: '/dashboard/settings', label: '⚙️ Settings' },
                    { href: '/dashboard/premium-feature', label: '⭐ Premium Feature' },
                    { href: '/pricing', label: '💳 Upgrade' },
                ].map((item) => (
                    <Link key={item.href} href={item.href} style={{ padding: '0.625rem 0.75rem', borderRadius: '8px', color: 'var(--color-text-muted)', fontSize: '0.9375rem', transition: 'all 0.15s' }}
                        onMouseEnter={(e) => { (e.target as HTMLElement).style.background = 'var(--color-border)'; (e.target as HTMLElement).style.color = 'var(--color-text)'; }}
                        onMouseLeave={(e) => { (e.target as HTMLElement).style.background = 'transparent'; (e.target as HTMLElement).style.color = 'var(--color-text-muted)'; }}
                    >
                        {item.label}
                    </Link>
                ))}
            </nav>
            {/* Main content */}
            <main style={{ flex: 1, padding: '2.5rem', overflow: 'auto' }}>{children}</main>
        </div>
    );
}
