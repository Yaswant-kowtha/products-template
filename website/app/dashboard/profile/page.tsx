'use client';
import { useState } from 'react';

export default function ProfilePage() {
    const [displayName, setDisplayName] = useState('');
    const [bio, setBio] = useState('');
    const [success, setSuccess] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault(); setError(''); setSuccess(''); setLoading(true);
        try {
            const token = document.cookie.split(';').find((c) => c.trim().startsWith('access_token='))?.split('=')[1];
            const res = await fetch(`${process.env['NEXT_PUBLIC_API_URL']}/profile`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token ?? ''}` },
                body: JSON.stringify({ displayName, bio }),
            });
            const data = await res.json() as { success: boolean; error?: { message: string } };
            if (!data.success) throw new Error(data.error?.message ?? 'Save failed');
            setSuccess('Profile updated successfully!');
        } catch (err) { setError(err instanceof Error ? err.message : 'Save failed'); }
        finally { setLoading(false); }
    };

    return (
        <div style={{ maxWidth: '560px' }}>
            <h1 style={{ fontSize: '1.875rem', fontWeight: 700, marginBottom: '0.5rem' }}>Profile</h1>
            <p style={{ color: 'var(--color-text-muted)', marginBottom: '2rem' }}>Update your public profile information</p>
            {success && <div className="alert-success" style={{ marginBottom: '1rem' }}>{success}</div>}
            {error && <div className="alert-error" style={{ marginBottom: '1rem' }}>{error}</div>}
            <form onSubmit={(e) => void handleSave(e)} className="card" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                <div className="form-group">
                    <label className="label" htmlFor="displayName">Display Name</label>
                    <input id="displayName" className="input" type="text" value={displayName} onChange={(e) => setDisplayName(e.target.value)} placeholder="Your name" minLength={2} maxLength={50} />
                </div>
                <div className="form-group">
                    <label className="label" htmlFor="bio">Bio</label>
                    <textarea id="bio" className="input" value={bio} onChange={(e) => setBio(e.target.value)} placeholder="Tell us about yourself" maxLength={500} rows={4} style={{ resize: 'vertical' }} />
                </div>
                <button id="profile-save" type="submit" className="btn btn-primary" disabled={loading}>
                    {loading ? 'Saving…' : 'Save changes'}
                </button>
            </form>
        </div>
    );
}
