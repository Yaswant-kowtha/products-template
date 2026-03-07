'use client';
import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { branding } from '@repo/config';

export default function LoginPage() {
    const router = useRouter();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(''); setLoading(true);
        try {
            const res = await fetch(`${process.env['NEXT_PUBLIC_API_URL']}/auth/login`, {
                method: 'POST', headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password }),
            });
            const data = await res.json() as { success: boolean; data?: { accessToken: string; idToken: string; refreshToken: string }; error?: { message: string } };
            if (!data.success || !data.data) throw new Error(data.error?.message ?? 'Login failed');
            // Store tokens in cookies (httpOnly in production — use API route for that)
            document.cookie = `access_token=${data.data.accessToken}; path=/; max-age=3600`;
            document.cookie = `id_token=${data.data.idToken}; path=/; max-age=3600`;
            document.cookie = `refresh_token=${data.data.refreshToken}; path=/; max-age=${30 * 86400}`;
            router.push('/dashboard');
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Login failed');
        } finally { setLoading(false); }
    };

    return (
        <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem' }}>
            <div className="card" style={{ width: '100%', maxWidth: '440px', padding: '2.5rem' }}>
                <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
                    <h1 style={{ fontSize: '1.75rem', fontWeight: 700, marginBottom: '0.5rem' }}>Welcome back</h1>
                    <p style={{ color: 'var(--color-text-muted)', fontSize: '0.9375rem' }}>Sign in to {branding.appName}</p>
                </div>
                {error && <div className="alert-error" style={{ marginBottom: '1rem' }}>{error}</div>}
                <form onSubmit={(e) => void handleLogin(e)} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    <div className="form-group">
                        <label className="label" htmlFor="email">Email</label>
                        <input id="email" className="input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" required />
                    </div>
                    <div className="form-group">
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <label className="label" htmlFor="password">Password</label>
                            <Link href="/forgot-password" style={{ fontSize: '0.8125rem', color: 'var(--color-primary)' }}>Forgot password?</Link>
                        </div>
                        <input id="password" className="input" type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Your password" required />
                    </div>
                    <button id="login-submit" type="submit" className="btn btn-primary btn-full" disabled={loading} style={{ marginTop: '0.5rem' }}>
                        {loading ? 'Signing in…' : 'Sign in'}
                    </button>
                </form>
                <p style={{ textAlign: 'center', marginTop: '1.5rem', color: 'var(--color-text-muted)', fontSize: '0.875rem' }}>
                    No account?{' '}<Link href="/signup" style={{ color: 'var(--color-primary)', fontWeight: 600 }}>Sign up free</Link>
                </p>
            </div>
        </div>
    );
}
