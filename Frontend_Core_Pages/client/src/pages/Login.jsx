import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { api } from '../lib/api.js';
import { useAuth } from '../lib/auth.jsx';
import { ErrorNote } from '../components/ui.jsx';
import GoogleSignIn from '../components/GoogleSignIn.jsx';

export default function Login({ options }) {
  const { user, signIn } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const next = location.state?.from?.pathname || '/duo';
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  if (user) return <Navigate to={next} replace />;

  async function finish(promise) {
    setError('');
    setBusy(true);
    try {
      signIn(await promise);
      navigate(next, { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  function onSubmit(e) {
    e.preventDefault();
    finish(api('/auth/login', { method: 'POST', body: { email, password } }));
  }

  const hasGoogle = options.googleClientId || options.demoGoogle;

  return (
    <main className="login">
      <div className="login-card">
        <img src="/assets/logo.png" alt="SpawnPoint" className="login-logo" />
        <h1>Sign in</h1>
        <p className="muted">Find a duo, chat and queue. Valorant first; EA FC and PUBG Mobile soon.</p>

        <form className="login-form" onSubmit={onSubmit}>
          <label className="field">
            <span>Email</span>
            <input className="input" type="email" autoComplete="email" value={email}
              onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" required autoFocus />
          </label>
          <label className="field">
            <span>Password</span>
            <input className="input" type="password" autoComplete="current-password" value={password}
              onChange={(e) => setPassword(e.target.value)} required />
          </label>
          <ErrorNote>{error}</ErrorNote>
          <button type="submit" className="btn btn-primary login-submit" disabled={busy || !email.trim() || !password}>
            {busy ? 'Signing in…' : 'Sign in'}
          </button>
        </form>

        {hasGoogle && (
          <>
            <div className="login-or"><span>or</span></div>
            <GoogleSignIn options={options} onResult={finish} onError={setError} />
          </>
        )}

        <p className="login-switch">New to SpawnPoint? <Link to="/signup" state={location.state}>Create an account</Link></p>
      </div>
    </main>
  );
}
