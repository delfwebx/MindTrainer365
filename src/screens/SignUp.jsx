import { useState } from 'react';
import { getState, setState } from '../engine/store.js';
import { go } from '../nav.js';
import { TopBar } from '../components/ui.jsx';

async function hash(text) {
  try {
    const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
    return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, '0')).join('');
  } catch {
    return `plain:${text.length}`;
  }
}

export default function SignUp({ mode, provider }) {
  const social = provider === 'google' || provider === 'facebook';
  const existing = getState().user;
  const [name, setName] = useState(mode === 'login' ? '' : '');
  const [email, setEmail] = useState(mode === 'login' ? existing?.email || '' : '');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  async function submit(e) {
    e.preventDefault();
    setError('');
    const mail = email.trim().toLowerCase();
    if (!/^\S+@\S+\.\S+$/.test(mail)) { setError('Please enter a valid email address.'); return; }

    if (mode === 'login') {
      const u = getState().user;
      if (!u || u.email !== mail) { setError('No account with that email on this device yet. Sign up instead.'); return; }
      if (u.passHash && u.passHash !== (await hash(password))) { setError('That password does not match.'); return; }
      setState((s) => ({ ...s, user: { ...s.user, signedOut: false } }));
      go('home');
      return;
    }

    if (!name.trim()) { setError('Please tell us your name.'); return; }
    if (!social && password.length < 6) { setError('Use at least 6 characters for your password.'); return; }
    const passHash = social ? '' : await hash(password);
    const prev = getState().user;
    if (prev && prev.email !== mail && !window.confirm('This device already has a different test account. Replace it and its progress?')) return;
    setState((s) => {
      const keep = prev && prev.email === mail;
      const base = keep ? s : { ...s, plans: [], sessions: [], badges: {}, moods: {}, notes: [], level: 1, timeBank: 0 };
      return { ...base, user: { ...(keep ? s.user : {}), name: name.trim(), email: mail, provider: social ? provider : 'email', passHash, signedOut: false, joinedOn: new Date().toISOString() } };
    });
    go('onboarding');
  }

  const title = mode === 'login' ? 'Welcome back' : social ? `Continue with ${provider === 'google' ? 'Google' : 'Facebook'}` : 'Create your account';
  return (
    <div className="page">
      <TopBar back="welcome" title={title} />
      {social && (
        <div className="notice">
          Real {provider === 'google' ? 'Google' : 'Facebook'} sign-in arrives with accounts in phase 2. For testing, we'll set up a profile on this device with your name and email.
        </div>
      )}
      <form className="stack-16" onSubmit={submit} noValidate>
        {mode !== 'login' && (
          <div className="field">
            <label htmlFor="name">Your name</label>
            <input id="name" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" />
          </div>
        )}
        <div className="field">
          <label htmlFor="email">{mode === 'login' ? 'Email' : 'Work or personal email'}</label>
          <input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
        </div>
        {!social && (
          <div className="field">
            <label htmlFor="pw">Password</label>
            <input id="pw" type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete={mode === 'login' ? 'current-password' : 'new-password'} />
          </div>
        )}
        {error && <p className="error" role="alert">{error}</p>}
        <button type="submit" className="btn btn-primary btn-block">{mode === 'login' ? 'Log in' : 'Continue'}</button>
      </form>
      <p className="tiny muted mt-auto">This test version keeps everything on this device only. Nothing is sent anywhere.</p>
    </div>
  );
}
