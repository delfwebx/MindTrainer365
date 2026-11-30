import { useState } from 'react';
import { go } from '../nav.js';
import { TopBar } from '../components/ui.jsx';
import { Icon } from '../components/art.jsx';
import { PROVIDERS, friendlyError } from '../cloud/client.js';
import { signUp, logIn, sendReset, socialSignIn } from '../cloud/sync.js';

const LABEL = { google: 'Google', facebook: 'Facebook' };

export default function SignUp({ mode, provider }) {
  const social = provider === 'google' || provider === 'facebook';
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState('');

  async function submit(e) {
    e.preventDefault();
    setError('');
    const mail = email.trim().toLowerCase();
    if (!/^\S+@\S+\.\S+$/.test(mail)) { setError('Please enter a valid email address.'); return; }
    if (mode === 'signup' && !name.trim()) { setError('Please tell us your name.'); return; }
    if (mode !== 'forgot' && password.length < 6) { setError('Use at least 6 characters for your password.'); return; }
    setBusy(true);
    try {
      if (mode === 'signup') {
        const { needsConfirm } = await signUp({ name: name.trim(), email: mail, password });
        if (needsConfirm) setDone(`Almost there! We sent a confirmation link to ${mail}. Open it on this device, then you're in.`);
        else go('onboarding');
      } else if (mode === 'login') {
        await logIn({ email: mail, password });
        go('home');
      } else {
        await sendReset(mail);
        setDone(`If ${mail} has an account, a reset link is on its way. Open it on this device to choose a new password.`);
      }
    } catch (err) {
      setError(friendlyError(err));
    } finally {
      setBusy(false);
    }
  }

  const title = mode === 'login' ? 'Welcome back' : mode === 'forgot' ? 'Reset your password' : 'Create your account';

  if (done) {
    return (
      <div className="page">
        <TopBar back="welcome" title={mode === 'forgot' ? 'Check your email' : 'Confirm your email'} />
        <div className="notice">{done}</div>
        <a className="btn btn-outline btn-block" href="#/login">Back to log in</a>
      </div>
    );
  }

  return (
    <div className="page">
      <TopBar back="welcome" title={title} />
      {social && !PROVIDERS[provider] && (
        <div className="notice">{LABEL[provider]} sign-in is being switched on. For now, create your account with your email. You can still use the same email later.</div>
      )}
      {mode === 'signup' && (
        <div className="stack-10">
          {['google', 'facebook'].filter((p) => PROVIDERS[p]).map((p) => (
            <button key={p} type="button" className="btn btn-outline btn-block" onClick={() => socialSignIn(p).catch((err) => setError(friendlyError(err)))}>
              <Icon name={p} size={20} />Continue with {LABEL[p]}
            </button>
          ))}
        </div>
      )}
      <form className="stack-16" onSubmit={submit} noValidate>
        {mode === 'signup' && (
          <div className="field">
            <label htmlFor="name">Your name</label>
            <input id="name" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" />
          </div>
        )}
        <div className="field">
          <label htmlFor="email">Email</label>
          <input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
        </div>
        {mode !== 'forgot' && (
          <div className="field">
            <label htmlFor="pw">Password</label>
            <input id="pw" type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete={mode === 'login' ? 'current-password' : 'new-password'} />
            {mode === 'signup' && <span className="tiny muted">At least 6 characters.</span>}
          </div>
        )}
        {error && <p className="error" role="alert">{error}</p>}
        <button type="submit" className="btn btn-primary btn-block" disabled={busy}>
          {busy ? 'Please wait…' : mode === 'login' ? 'Log in' : mode === 'forgot' ? 'Send reset link' : 'Create account'}
        </button>
      </form>
      <div className="stack-8 center">
        {mode === 'login' && <a className="link small" href="#/forgot">Forgot your password?</a>}
        {mode === 'login' && <p className="small muted">New here? <a className="link" href="#/signup">Create an account</a></p>}
        {mode === 'signup' && <p className="small muted">Already have an account? <a className="link" href="#/login">Log in</a></p>}
      </div>
      <p className="tiny muted mt-auto">Your progress is saved to your account, so you can pick up on any phone or computer.</p>
    </div>
  );
}
