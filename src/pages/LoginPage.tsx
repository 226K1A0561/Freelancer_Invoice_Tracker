import { useState, type FormEvent } from 'react';
import { Link, Navigate } from 'react-router-dom';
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
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  if (user) return <Navigate to="/invoices" replace />;

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');
    setNotice('');
    setBusy(true);

    const result = mode === 'signin'
      ? await supabase.auth.signInWithPassword({ email, password })
      : await supabase.auth.signUp({ email, password });

    setBusy(false);
    if (result.error) return setError(result.error.message);
    if (mode === 'signup' && !result.data.session) {
      setNotice('Account created. Check your email to confirm, then sign in.');
    }
  }

  return (
    <div className="auth-wrap">
      <div className="card auth-card stack">
        <Link to="/">← Back to home</Link>
        <div className="row" style={{ justifyContent: 'space-between' }}>
          <h1>{APP_NAME}</h1>
          <ThemeToggle />
        </div>
        <p className="muted">
          {mode === 'signin' ? 'Sign in to manage your invoices.' : 'Create an account to get started.'}
        </p>

        <form className="stack" onSubmit={handleSubmit}>
          <label className="field">Email
            <input type="email" className="input" required value={email}
              onChange={(e) => setEmail(e.target.value)} />
          </label>
          <label className="field">Password
            <input type="password" className="input" required minLength={6} value={password}
              onChange={(e) => setPassword(e.target.value)} />
          </label>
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