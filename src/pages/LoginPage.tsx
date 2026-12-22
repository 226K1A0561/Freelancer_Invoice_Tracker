import { useState, type FormEvent } from 'react';
import { Navigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { APP_NAME } from '../lib/config';
import { useAuth } from '../auth/AuthContext';
import ThemeToggle from '../components/ThemeToggle';

export default function LoginPage() {
  const { user } = useAuth();
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  // Already logged in: skip this page.
  if (user) return <Navigate to="/invoices" replace />;

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setNotice(null);
    setBusy(true);

    const result = mode === 'signin'
      ? await supabase.auth.signInWithPassword({ email, password })
      : await supabase.auth.signUp({ email, password });

    setBusy(false);

    if (result.error) {
      setError(result.error.message);
      return;
    }
    if (mode === 'signup' && !result.data.session) {
      setNotice('Account created. Check your email to confirm, then sign in.');
    }
  }

  return (
    <div className="auth-wrap">
      <div className="card auth-card stack">
        <div className="row" style={{ justifyContent: 'space-between' }}>
          <h1>{APP_NAME}</h1>
          <ThemeToggle />
        </div>
        <p className="muted" style={{ margin: 0 }}>
          {mode === 'signin' ? 'Sign in to manage your invoices.' : 'Create an account to get started.'}
        </p>

        <form className="stack" onSubmit={handleSubmit}>
          <div className="field">
            <label htmlFor="email">Email</label>
            <input id="email" type="email" className="input" required value={email}
              onChange={(e) => setEmail(e.target.value)} />
          </div>
          <div className="field">
            <label htmlFor="password">Password</label>
            <input id="password" type="password" className="input" required minLength={6} value={password}
              onChange={(e) => setPassword(e.target.value)} />
          </div>

          {error && <p className="error">{error}</p>}
          {notice && <p className="muted">{notice}</p>}

          <button type="submit" className="btn btn-primary" disabled={busy}>
            {busy ? 'Please wait...' : mode === 'signin' ? 'Sign in' : 'Create account'}
          </button>
        </form>

        <button className="btn btn-ghost" onClick={() => setMode(mode === 'signin' ? 'signup' : 'signin')}>
          {mode === 'signin' ? 'No account? Sign up' : 'Have an account? Sign in'}
        </button>
      </div>
    </div>
  );
}