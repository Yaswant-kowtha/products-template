'use client';
import { useState } from 'react';
import Link from 'next/link';

export default function ForgotPasswordPage() {
    const [step, setStep] = useState<'request' | 'reset' | 'done'>('request');
    const [email, setEmail] = useState('');
    const [code, setCode] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleRequest = async (e: React.FormEvent) => {
        e.preventDefault(); setError(''); setLoading(true);
        try {
            const res = await fetch(`${process.env['NEXT_PUBLIC_API_URL']}/auth/forgot-password`, {
                method: 'POST', headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email }),
            });
            const data = await res.json() as { success: boolean; error?: { message: string } };
            if (!data.success) throw new Error(data.error?.message);
            setStep('reset');
        } catch (err) { setError(err instanceof Error ? err.message : 'Failed'); } finally { setLoading(false); }
    };

    const handleReset = async (e: React.FormEvent) => {
        e.preventDefault(); setError(''); setLoading(true);
        try {
            const res = await fetch(`${process.env['NEXT_PUBLIC_API_URL']}/auth/reset-password`, {
                method: 'POST', headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, code, newPassword }),
            });
            const data = await res.json() as { success: boolean; error?: { message: string } };
            if (!data.success) throw new Error(data.error?.message);
            setStep('done');
        } catch (err) { setError(err instanceof Error ? err.message : 'Failed'); } finally { setLoading(false); }
    };

    return (
        <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem' }}>
            <div className="card" style={{ width: '100%', maxWidth: '440px', padding: '2.5rem' }}>
                <h1 style={{ fontSize: '1.75rem', fontWeight: 700, marginBottom: '0.5rem', textAlign: 'center' }}>Reset password</h1>
                {error && <div className="alert-error" style={{ margin: '1rem 0' }}>{error}</div>}
                {step === 'done' ? (
                    <div style={{ textAlign: 'center' }}>
                        <div className="alert-success" style={{ marginBottom: '1.5rem' }}>Password reset successfully!</div>
                        <Link href="/login" className="btn btn-primary">Sign in</Link>
                    </div>
                ) : step === 'request' ? (
                    <form onSubmit={(e) => void handleRequest(e)} style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginTop: '1.5rem' }}>
                        <div className="form-group">
                            <label className="label" htmlFor="email">Email</label>
                            <input id="email" className="input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
                        </div>
                        <button id="forgot-submit" type="submit" className="btn btn-primary btn-full" disabled={loading}>{loading ? 'Sending…' : 'Send reset code'}</button>
                    </form>
                ) : (
                    <form onSubmit={(e) => void handleReset(e)} style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginTop: '1.5rem' }}>
                        <div className="form-group">
                            <label className="label" htmlFor="code">Reset Code</label>
                            <input id="code" className="input" type="text" value={code} onChange={(e) => setCode(e.target.value)} required maxLength={6} />
                        </div>
                        <div className="form-group">
                            <label className="label" htmlFor="newpw">New Password</label>
                            <input id="newpw" className="input" type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} required minLength={8} />
                        </div>
                        <button id="reset-submit" type="submit" className="btn btn-primary btn-full" disabled={loading}>{loading ? 'Resetting…' : 'Reset password'}</button>
                    </form>
                )}
                <p style={{ textAlign: 'center', marginTop: '1.5rem', fontSize: '0.875rem', color: 'var(--color-text-muted)' }}>
                    <Link href="/login" style={{ color: 'var(--color-primary)' }}>Back to login</Link>
                </p>
            </div>
        </div>
    );
}
