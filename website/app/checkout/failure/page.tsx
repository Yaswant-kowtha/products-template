import Link from 'next/link';

export default function CheckoutFailurePage() {
    return (
        <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem' }}>
            <div className="card" style={{ maxWidth: '500px', width: '100%', textAlign: 'center', padding: '3rem' }}>
                <div style={{ fontSize: '4rem', marginBottom: '1.5rem' }}>😞</div>
                <h1 style={{ fontSize: '2rem', fontWeight: 700, marginBottom: '0.75rem', color: 'var(--color-error)' }}>
                    Payment cancelled
                </h1>
                <p style={{ color: 'var(--color-text-muted)', marginBottom: '2rem', lineHeight: 1.6 }}>
                    No charge was made. You can try again anytime from the pricing page.
                </p>
                <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
                    <Link id="checkout-failure-retry" href="/pricing" className="btn btn-primary">Try again</Link>
                    <Link href="/dashboard" className="btn btn-secondary">Back to dashboard</Link>
                </div>
            </div>
        </div>
    );
}
