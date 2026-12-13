import { useEffect, useRef, useState } from 'react';
import { GoogleLogin } from '@react-oauth/google';
import { api } from '../lib/api.js';
import { ErrorNote } from './ui.jsx';

// Sample accounts for the demo Google sign-in. Nothing here talks to Google.
const DEMO_ACCOUNTS = [
  { name: 'Tanvir Hasan', email: 'tanvir.demo@gmail.com' },
  { name: 'Farzana Akter', email: 'farzana.demo@gmail.com' },
];

/**
 * "Continue with Google". With GOOGLE_CLIENT_ID set this is Google's real button.
 * Otherwise, while DEV_LOGIN=true, it's a demo button that opens a pretend account picker.
 * onResult receives the API promise, like the email form does.
 */
export default function GoogleSignIn({ options, onResult, onError }) {
  const [open, setOpen] = useState(false);

  if (options.googleClientId) {
    return (
      <div className="google-btn">
        <GoogleLogin
          theme="filled_black"
          shape="pill"
          text="continue_with"
          onSuccess={(res) => onResult(api('/auth/google', { method: 'POST', body: { credential: res.credential } }))}
          onError={() => onError('Google sign-in was cancelled or failed. Try again.')}
        />
      </div>
    );
  }
  if (!options.demoGoogle) return null;

  return (
    <>
      <button type="button" className="btn btn-google" onClick={() => setOpen(true)}>
        <span className="g-mark" aria-hidden="true">G</span>
        Continue with Google
        <span className="demo-tag">Demo</span>
      </button>
      {open && <DemoGooglePicker onClose={() => setOpen(false)} onResult={onResult} />}
    </>
  );
}

function DemoGooglePicker({ onClose, onResult }) {
  const [custom, setCustom] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const dialog = useRef(null);

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    dialog.current?.querySelector('button, input')?.focus();
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);

  async function choose(account) {
    setError('');
    setBusy(true);
    const request = api('/auth/google-demo', { method: 'POST', body: account });
    try {
      await request;
      onResult(request);
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  return (
    <div className="modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal demo-google" role="dialog" aria-modal="true" aria-labelledby="demo-google-title" ref={dialog}>
        <div className="modal-head">
          <h2 id="demo-google-title">Choose an account</h2>
          <button type="button" className="icon-close" aria-label="Close" onClick={onClose}>×</button>
        </div>
        <p className="muted small">Demo sign-in for testing. No real Google account is used, and no password is asked for.</p>

        {!custom ? (
          <ul className="demo-accounts">
            {DEMO_ACCOUNTS.map((a) => (
              <li key={a.email}>
                <button type="button" disabled={busy} onClick={() => choose(a)}>
                  <span className="demo-initial" aria-hidden="true">{a.name[0]}</span>
                  <span><strong>{a.name}</strong><span className="muted small">{a.email}</span></span>
                </button>
              </li>
            ))}
            <li>
              <button type="button" disabled={busy} onClick={() => setCustom(true)}>
                <span className="demo-initial demo-initial-plus" aria-hidden="true">+</span>
                <span><strong>Use another account</strong><span className="muted small">Type any name and email</span></span>
              </button>
            </li>
          </ul>
        ) : (
          <form className="login-form" onSubmit={(e) => { e.preventDefault(); choose({ name, email }); }}>
            <label className="field"><span>Name</span>
              <input className="input" value={name} onChange={(e) => setName(e.target.value)} required minLength={2} maxLength={100} />
            </label>
            <label className="field"><span>Email</span>
              <input className="input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
            </label>
            <div className="modal-actions">
              <button type="button" className="btn btn-ghost" onClick={() => setCustom(false)}>Back</button>
              <button type="submit" className="btn btn-primary" disabled={busy}>{busy ? 'Signing in…' : 'Continue'}</button>
            </div>
          </form>
        )}
        <ErrorNote>{error}</ErrorNote>
      </div>
    </div>
  );
}
