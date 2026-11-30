import { useState } from 'react';
import { getState, setState } from '../engine/store.js';
import { DEPARTMENTS, CHARACTERS } from '../engine/config.js';
import { Character } from '../components/art.jsx';
import { TopBar } from '../components/ui.jsx';
import { go } from '../nav.js';
import { joinOrg } from '../cloud/sync.js';
import { friendlyError } from '../cloud/client.js';

export function CharacterPicker({ value, onChange }) {
  return (
    <div className="char-grid" role="radiogroup" aria-label="Pick your character">
      {CHARACTERS.map((c) => (
        <button key={c.id} type="button" role="radio" aria-checked={value === c.id} className={value === c.id ? 'char on' : 'char'} onClick={() => onChange(c.id)}>
          <Character id={c.id} size={52} />
          <span>{c.name}</span>
        </button>
      ))}
    </div>
  );
}

export default function Onboarding() {
  const u = getState().user || {};
  const [department, setDepartment] = useState(u.department || 'marketing');
  const [role, setRole] = useState(u.role || '');
  const [character, setCharacter] = useState(u.character || 'pip');
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function next(e) {
    e.preventDefault();
    setError('');
    setState((s) => ({ ...s, user: { ...s.user, department, role: role.trim(), character } }));
    if (code.trim()) {
      setBusy(true);
      try {
        await joinOrg(code.trim());
      } catch (err) {
        setBusy(false);
        setError(friendlyError(err));
        return;
      }
      setBusy(false);
    }
    go('plan');
  }

  return (
    <form className="page" onSubmit={next}>
      <TopBar title="Tell us about your work" sub="Step 1 of 2" />
      <div className="progress-line"><div style={{ width: '50%' }} /></div>
      <div className="field">
        <label htmlFor="dept">Department</label>
        <select id="dept" value={department} onChange={(e) => setDepartment(e.target.value)}>
          {Object.entries(DEPARTMENTS).map(([id, d]) => <option key={id} value={id}>{d.name}</option>)}
        </select>
      </div>
      <div className="field">
        <label htmlFor="role">What do you do?</label>
        <input id="role" value={role} onChange={(e) => setRole(e.target.value)} placeholder="e.g. I write and send email campaigns" />
        <span className="tiny muted">Optional. Helps your organisation understand who is training.</span>
      </div>
      <div className="field">
        <label htmlFor="code">Organisation join code (optional)</label>
        <input id="code" value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} placeholder="e.g. 7F3K2Q" autoCapitalize="characters" autoComplete="off" maxLength={12} />
        <span className="tiny muted">Training with your workplace? Your admin can give you a code. You can also add it later in Me.</span>
      </div>
      <div className="field">
        <span className="label">Pick your character</span>
        <CharacterPicker value={character} onChange={setCharacter} />
      </div>
      {error && <p className="error" role="alert">{error}</p>}
      <button type="submit" className="btn btn-primary btn-block mt-auto" disabled={busy}>{busy ? 'Joining…' : 'Continue'}</button>
    </form>
  );
}
