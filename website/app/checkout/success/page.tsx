import Link from 'next/link';

export default function CheckoutSuccessPage({
    searchParams,
}: {
    searchParams: { session_id?: string };
}) {
    return (
        <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem' }}>
            <div className="card" style={{ maxWidth: '500px', width: '100%', textAlign: 'center', padding: '3rem' }}>
                <div style={{ fontSize: '4rem', marginBottom: '1.5rem' }}>🎉</div>
                <h1 style={{ fontSize: '2rem', fontWeight: 700, marginBottom: '0.75rem', color: 'var(--color-success)' }}>
                    You&apos;re all set!
                </h1>
                <p style={{ color: 'var(--color-text-muted)', marginBottom: '0.5rem', lineHeight: 1.6 }}>
                    Your subscription has been activated. You now have access to all Pro features.
                </p>
                {searchParams.session_id && (
                    <p style={{ color: 'var(--color-text-muted)', fontSize: '0.8rem', marginBottom: '2rem' }}>
                        Session: {searchParams.session_id}
                    </p>
                )}
                <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap', marginTop: '1.5rem' }}>
                    <Link id="checkout-success-dashboard" href="/dashboard/premium-feature" className="btn btn-primary">
                        Try premium features →
                    </Link>
                    <Link href="/dashboard" className="btn btn-secondary">Back to dashboard</Link>
                </div>
            </div>
        </div>
    );
}
