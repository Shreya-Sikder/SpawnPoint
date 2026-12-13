import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { api } from '../lib/api.js';
import { useAuth } from '../lib/auth.jsx';
import { ErrorNote } from '../components/ui.jsx';
import GoogleSignIn from '../components/GoogleSignIn.jsx';

const TAG_RE = /^[A-Za-z0-9._]{3,32}$/;

export default function Signup({ options }) {
  const { user, signIn } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ displayName: '', gamerTag: '', email: '', password: '', confirm: '' });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  if (user) return <Navigate to="/duo" replace />;

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  async function finish(promise, goTo = '/duo') {
    setError('');
    setBusy(true);
    try {
      const data = await promise;
      signIn(data);
      navigate(goTo === 'profile' ? `/profile/${data.user.id}` : goTo);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  function onSubmit(e) {
    e.preventDefault();
    if (!TAG_RE.test(form.gamerTag.trim())) return setError('Gamer tags use 3–32 letters, numbers, dots or underscores.');
    if (form.password.length < 6) return setError('Use a password of at least 6 characters.');
    if (form.password !== form.confirm) return setError("The two passwords don't match.");
    const { confirm, ...body } = form;
    finish(api('/auth/register', { method: 'POST', body }), 'profile');
  }

  const hasGoogle = options.googleClientId || options.demoGoogle;

  return (
    <main className="login">
      <div className="login-card">
        <img src="/assets/logo.png" alt="SpawnPoint" className="login-logo" />
        <h1>Create your account</h1>
        <p className="muted">You'll get a random avatar. Add your Valorant rank and Riot ID on your profile after.</p>

        <form className="login-form" onSubmit={onSubmit}>
          <label className="field">
            <span>Name</span>
            <input className="input" autoComplete="name" value={form.displayName} onChange={set('displayName')}
              placeholder="Your name" required minLength={2} maxLength={100} autoFocus />
          </label>
          <label className="field">
            <span>Gamer tag</span>
            <input className="input" autoComplete="username" value={form.gamerTag} onChange={set('gamerTag')}
              placeholder="e.g. dhk.jett" required maxLength={32} />
            <small className="hint">3–32 letters, numbers, dots or underscores. Other players see this.</small>
          </label>
          <label className="field">
            <span>Email</span>
            <input className="input" type="email" autoComplete="email" value={form.email} onChange={set('email')}
              placeholder="you@example.com" required />
          </label>
          <div className="field-pair">
            <label className="field">
              <span>Password</span>
              <input className="input" type="password" autoComplete="new-password" value={form.password} onChange={set('password')}
                required minLength={6} maxLength={72} />
            </label>
            <label className="field">
              <span>Confirm password</span>
              <input className="input" type="password" autoComplete="new-password" value={form.confirm} onChange={set('confirm')}
                required />
            </label>
          </div>
          <ErrorNote>{error}</ErrorNote>
          <button type="submit" className="btn btn-primary login-submit" disabled={busy}>
            {busy ? 'Creating account…' : 'Create account'}
          </button>
        </form>

        {hasGoogle && (
          <>
            <div className="login-or"><span>or</span></div>
            <GoogleSignIn options={options} onResult={(p) => finish(p)} onError={setError} />
          </>
        )}

        <p className="login-switch">Already have an account? <Link to="/login">Sign in</Link></p>
      </div>
    </main>
  );
}
