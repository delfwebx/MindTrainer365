import { useState } from 'react';
import { TopBar } from '../components/ui.jsx';
import { friendlyError } from '../cloud/client.js';
import { setNewPassword } from '../cloud/sync.js';
import { go } from '../nav.js';

export default function ResetPassword() {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    if (password.length < 6) { setError('Use at least 6 characters.'); return; }
    setBusy(true);
    try {
      await setNewPassword(password);
      go('home');
    } catch (err) {
      setError(friendlyError(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="page" onSubmit={submit} noValidate>
      <TopBar title="Choose a new password" />
      <div className="field">
        <label htmlFor="npw">New password</label>
        <input id="npw" type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="new-password" />
      </div>
      {error && <p className="error" role="alert">{error}</p>}
      <button type="submit" className="btn btn-primary btn-block" disabled={busy}>{busy ? 'Saving…' : 'Save new password'}</button>
    </form>
  );
}
