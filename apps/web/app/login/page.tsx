'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { api, User } from '../../lib/api';

export default function Login() {
  const router = useRouter();
  const [phone, setPhone] = useState('01700000004'); // guest demo
  const [password, setPassword] = useState('demo1234');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await api<{ token: string; user: User }>('/auth/login', {
        method: 'POST',
        body: { phone, password },
      });
      localStorage.setItem('staybd_token', res.token);
      localStorage.setItem('staybd_user', JSON.stringify(res.user));
      router.push('/dashboard');
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const quick = (p: string) => {
    setPhone(p);
    setPassword('demo1234');
  };

  return (
    <div style={{ minHeight: '100vh', background: 'linear-gradient(135deg, #0d2b52, #0e5a7d)' }}>
      <nav className="nav" style={{ background: 'transparent' }}>
        <div className="brand">🏨 StayBd<span className="dot">.</span></div>
        <div className="links"><Link href="/">← Back to Explore</Link></div>
      </nav>

      <div className="card auth-card">
        <div className="auth-logo">
          <h1>Welcome back</h1>
          <p>Sign in to your StayBd account</p>
        </div>
        <form className="auth-form" onSubmit={submit}>
          <h2>Login</h2>
          <p className="sub">Demo: phone + password (production uses phone OTP)</p>
          <div className="field">
            <label className="label">Phone (Bangladeshi)</label>
            <input className="input" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="01XXXXXXXXX" />
          </div>
          <div className="field">
            <label className="label">Password</label>
            <input className="input" type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" />
          </div>
          {error && <div style={{ color: '#991b1b', fontSize: 13, marginBottom: 12 }}>⚠️ {error}</div>}
          <button className="btn btn-primary" style={{ width: '100%' }} disabled={loading}>
            {loading ? 'Signing in...' : 'Sign In'}
          </button>

          <div style={{ marginTop: 20, borderTop: '1px solid #e2e8f0', paddingTop: 16 }}>
            <p className="muted" style={{ marginBottom: 8, fontWeight: 700 }}>Quick demo logins (password: demo1234):</p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              <button type="button" className="btn btn-outline btn-sm" onClick={() => quick('01700000004')}>Guest</button>
              <button type="button" className="btn btn-outline btn-sm" onClick={() => quick('01700000003')}>Owner</button>
              <button type="button" className="btn btn-outline btn-sm" onClick={() => quick('01700000002')}>Admin</button>
              <button type="button" className="btn btn-outline btn-sm" onClick={() => quick('01700000001')}>Super Admin</button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
