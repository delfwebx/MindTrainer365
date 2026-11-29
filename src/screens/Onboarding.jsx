import { useState } from 'react';
import { getState, setState } from '../engine/store.js';
import { DEPARTMENTS, CHARACTERS } from '../engine/config.js';
import { Character } from '../components/art.jsx';
import { TopBar } from '../components/ui.jsx';
import { go } from '../nav.js';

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
  const [orgName, setOrgName] = useState(getState().org?.name || '');

  function next(e) {
    e.preventDefault();
    setState((s) => ({ ...s, user: { ...s.user, department, role: role.trim(), character }, org: { ...s.org, name: orgName.trim() } }));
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
        <span className="tiny muted">We use this to tilt your games: writers get more vocabulary, analysts more numbers.</span>
      </div>
      <div className="field">
        <label htmlFor="org">Organisation (optional)</label>
        <input id="org" value={orgName} onChange={(e) => setOrgName(e.target.value)} placeholder="Leave blank if you're training on your own" />
      </div>
      <div className="field">
        <span className="label">Pick your character</span>
        <CharacterPicker value={character} onChange={setCharacter} />
      </div>
      <button type="submit" className="btn btn-primary btn-block mt-auto">Continue</button>
    </form>
  );
}
