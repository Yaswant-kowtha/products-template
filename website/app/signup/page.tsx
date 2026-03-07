'use client';
import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { branding } from '@repo/config';

export default function SignupPage() {
    const router = useRouter();
    const [step, setStep] = useState<'signup' | 'verify'>('signup');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [displayName, setDisplayName] = useState('');
    const [code, setCode] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSignup = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(''); setLoading(true);
        try {
            const res = await fetch(`${process.env['NEXT_PUBLIC_API_URL']}/auth/signup`, {
                method: 'POST', headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password, displayName }),
            });
            const data = await res.json() as { success: boolean; error?: { message: string } };
            if (!data.success) throw new Error(data.error?.message ?? 'Signup failed');
            setStep('verify');
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Signup failed');
        } finally { setLoading(false); }
    };

    const handleVerify = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(''); setLoading(true);
        try {
            const res = await fetch(`${process.env['NEXT_PUBLIC_API_URL']}/auth/verify`, {
                method: 'POST', headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, code }),
            });
            const data = await res.json() as { success: boolean; error?: { message: string } };
            if (!data.success) throw new Error(data.error?.message ?? 'Verification failed');
            router.push('/onboarding');
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Verification failed');
        } finally { setLoading(false); }
    };

    return (
        <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem' }}>
            <div className="card" style={{ width: '100%', maxWidth: '440px', padding: '2.5rem' }}>
                <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
                    <h1 style={{ fontSize: '1.75rem', fontWeight: 700, marginBottom: '0.5rem' }}>
                        {step === 'signup' ? `Join ${branding.appName}` : 'Verify your email'}
                    </h1>
                    <p style={{ color: 'var(--color-text-muted)', fontSize: '0.9375rem' }}>
                        {step === 'signup' ? 'Create your free account' : `Enter the code sent to ${email}`}
                    </p>
                </div>

                {error && <div className="alert-error" style={{ marginBottom: '1rem' }}>{error}</div>}

                {step === 'signup' ? (
                    <form onSubmit={(e) => void handleSignup(e)} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                        <div className="form-group">
                            <label className="label" htmlFor="name">Display Name</label>
                            <input id="name" className="input" type="text" value={displayName} onChange={(e) => setDisplayName(e.target.value)} placeholder="Your name" required minLength={2} />
                        </div>
                        <div className="form-group">
                            <label className="label" htmlFor="email">Email</label>
                            <input id="email" className="input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" required />
                        </div>
                        <div className="form-group">
                            <label className="label" htmlFor="password">Password</label>
                            <input id="password" className="input" type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Min. 8 characters" required minLength={8} />
                        </div>
                        <button id="signup-submit" type="submit" className="btn btn-primary btn-full" disabled={loading} style={{ marginTop: '0.5rem' }}>
                            {loading ? 'Creating account…' : 'Create account'}
                        </button>
                    </form>
                ) : (
                    <form onSubmit={(e) => void handleVerify(e)} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                        <div className="form-group">
                            <label className="label" htmlFor="code">Verification Code</label>
                            <input id="code" className="input" type="text" value={code} onChange={(e) => setCode(e.target.value)} placeholder="6-digit code" required maxLength={6} style={{ textAlign: 'center', letterSpacing: '0.5em', fontSize: '1.25rem' }} />
                        </div>
                        <button id="verify-submit" type="submit" className="btn btn-primary btn-full" disabled={loading}>
                            {loading ? 'Verifying…' : 'Verify email'}
                        </button>
                    </form>
                )}

                <p style={{ textAlign: 'center', marginTop: '1.5rem', color: 'var(--color-text-muted)', fontSize: '0.875rem' }}>
                    Already have an account?{' '}
                    <Link href="/login" style={{ color: 'var(--color-primary)', fontWeight: 600 }}>Sign in</Link>
                </p>
            </div>
        </div>
    );
}
