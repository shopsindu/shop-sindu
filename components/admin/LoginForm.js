'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function LoginForm() {
  const router = useRouter();
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setBusy(true); setError('');
    const res = await fetch('/api/admin/login', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password: new FormData(e.target).get('password') })
    });
    if (res.ok) { router.push('/admin'); router.refresh(); return; }
    setError((await res.json().catch(() => ({}))).error || 'Login failed.');
    setBusy(false);
  }

  return (
    <form className="login" onSubmit={submit}>
      <h1>Admin login</h1>
      <label>Password<input name="password" type="password" required autoFocus autoComplete="current-password" /></label>
      {error && <p className="error">{error}</p>}
      <button className="btn full" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button>
    </form>
  );
}
