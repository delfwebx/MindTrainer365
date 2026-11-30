import { useState } from 'react';
import { useAppState, setState } from '../engine/store.js';
import { DEPARTMENTS } from '../engine/config.js';
import { today, activePlan, doneToday, initialState } from '../engine/progress.js';
import { prettyDate } from '../engine/dates.js';
import { nextDay, autoPlayToday, finishPlan } from '../engine/testing.js';
import { CharacterPicker } from './Onboarding.jsx';
import { TopBar } from '../components/ui.jsx';
import { OrgLogo } from '../components/art.jsx';
import { go } from '../nav.js';
import { useAuth, signOut, createOrg, joinOrg, leaveOrg, newJoinCode, updateOrg } from '../cloud/sync.js';
import { friendlyError } from '../cloud/client.js';

function shrinkImage(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const max = 320;
        const k = Math.min(1, max / Math.max(img.width, img.height));
        const c = document.createElement('canvas');
        c.width = Math.round(img.width * k);
        c.height = Math.round(img.height * k);
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        resolve(c.toDataURL('image/png'));
      };
      img.onerror = reject;
      img.src = reader.result;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

function OrgCard({ s }) {
  const org = s.org || {};
  const [code, setCode] = useState('');
  const [newName, setNewName] = useState('');
  const [orgName, setOrgName] = useState(org.name || '');
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');
  const [note, setNote] = useState('');

  async function run(label, fn) {
    setBusy(label); setError(''); setNote('');
    try { await fn(); } catch (err) { setError(friendlyError(err)); } finally { setBusy(''); }
  }

  async function onLogo(e) {
    const f = e.target.files?.[0];
    if (!f) return;
    await run('logo', async () => updateOrg({ logo: await shrinkImage(f) }));
  }

  if (!org.id) {
    return (
      <section className="card stack-12">
        <strong>Organisation</strong>
        <span className="small muted">Join your workplace to grow a shared forest with your colleagues.</span>
        <div className="answer-row">
          <label htmlFor="join-code" className="sr-only">Join code</label>
          <input id="join-code" className="answer-input" value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} placeholder="Join code" autoComplete="off" maxLength={12} />
          <button type="button" className="btn btn-primary" disabled={!code.trim() || !!busy} onClick={() => run('join', () => joinOrg(code.trim()))}>{busy === 'join' ? 'Joining…' : 'Join'}</button>
        </div>
        <div className="divider">or start one</div>
        <div className="answer-row">
          <label htmlFor="new-org" className="sr-only">Organisation name</label>
          <input id="new-org" className="answer-input" value={newName} onChange={(e) => setNewName(e.target.value)} placeholder="Organisation name" maxLength={120} />
          <button type="button" className="btn btn-outline" disabled={!newName.trim() || !!busy} onClick={() => run('create', () => createOrg(newName.trim()))}>{busy === 'create' ? 'Creating…' : 'Create'}</button>
        </div>
        <span className="tiny muted">Creating one makes you its admin. You'll get a join code to share.</span>
        {error && <p className="error" role="alert">{error}</p>}
      </section>
    );
  }

  return (
    <section className="card stack-12">
      <div className="row-between"><strong>Organisation</strong>{org.isAdmin && <span className="chip-tag">Admin</span>}</div>
      <div className="row gap-10">
        {org.logo ? <OrgLogo org={org} /> : <span className="logo-slot">{org.isAdmin ? 'ADD LOGO' : 'NO LOGO'}</span>}
        <span className="grow strong">{org.name}</span>
      </div>
      {org.isAdmin && (
        <>
          <div className="row gap-10 wrap">
            <label className="btn btn-outline btn-small file-btn">
              {busy === 'logo' ? 'Uploading…' : org.logo ? 'Change logo' : 'Upload logo'}
              <input type="file" accept="image/*" onChange={onLogo} className="sr-only" />
            </label>
            {org.logo && <button type="button" className="btn btn-ghost btn-small" onClick={() => run('logo', () => updateOrg({ logo: null }))}>Remove logo</button>}
          </div>
          <div className="answer-row">
            <label htmlFor="org-name" className="sr-only">Organisation name</label>
            <input id="org-name" className="answer-input" value={orgName} onChange={(e) => setOrgName(e.target.value)} maxLength={120} />
            <button type="button" className="btn btn-outline" disabled={!orgName.trim() || orgName.trim() === org.name || !!busy} onClick={() => run('name', () => updateOrg({ name: orgName.trim() }))}>Rename</button>
          </div>
          <div className="join-code-box">
            <span className="tiny muted">Join code for colleagues</span>
            <span className="join-code">{org.joinCode}</span>
            <div className="row gap-10 wrap">
              <button type="button" className="btn btn-soft btn-small" onClick={() => { navigator.clipboard?.writeText(org.joinCode).then(() => setNote('Code copied.')).catch(() => setNote(`Your code is ${org.joinCode}`)); }}>Copy code</button>
              <button type="button" className="btn btn-ghost btn-small" disabled={!!busy} onClick={() => { if (window.confirm('Make a new code? The old one will stop working for new joiners.')) run('code', newJoinCode); }}>New code</button>
            </div>
          </div>
          <a className="btn btn-primary btn-block" href="#/org">Open organisation dashboard</a>
        </>
      )}
      {note && <p className="small green" role="status">{note}</p>}
      {error && <p className="error" role="alert">{error}</p>}
      <button type="button" className="btn btn-ghost btn-small" disabled={!!busy} onClick={() => { if (window.confirm(`Leave ${org.name}? Your progress stays with you.`)) run('leave', leaveOrg); }}>Leave organisation</button>
    </section>
  );
}

function SyncStatus() {
  const auth = useAuth();
  const text = auth.sync === 'saving' ? 'Saving…' : auth.sync === 'error' ? `Not saved yet: ${auth.error} We'll keep trying.` : auth.syncedAt ? 'All progress saved to your account.' : 'Signed in.';
  return <span className={auth.sync === 'error' ? 'tiny error' : 'tiny muted'} role="status">{text}</span>;
}

export default function Me() {
  const s = useAppState();
  const [name, setName] = useState(s.user.name);
  const [department, setDepartment] = useState(s.user.department);
  const [role, setRole] = useState(s.user.role || '');
  const [character, setCharacter] = useState(s.user.character);
  const [typingGames, setTypingGames] = useState(s.user.typingGames || 'auto');
  const [saved, setSaved] = useState(false);
  const plan = activePlan(s);

  function save(e) {
    e.preventDefault();
    setState((st) => ({ ...st, user: { ...st.user, name: name.trim() || st.user.name, department, role: role.trim(), character, typingGames } }));
    setSaved(true);
    setTimeout(() => setSaved(false), 1800);
  }

  return (
    <div className="page">
      <TopBar title="Me" sub={s.user.email} />
      <SyncStatus />

      <form className="card stack-12" onSubmit={save}>
        <strong>Profile</strong>
        <div className="field"><label htmlFor="me-name">Name</label><input id="me-name" value={name} onChange={(e) => setName(e.target.value)} /></div>
        <div className="field">
          <label htmlFor="me-dept">Department</label>
          <select id="me-dept" value={department} onChange={(e) => setDepartment(e.target.value)}>
            {Object.entries(DEPARTMENTS).map(([id, d]) => <option key={id} value={id}>{d.name}</option>)}
          </select>
        </div>
        <div className="field"><label htmlFor="me-role">What do you do?</label><input id="me-role" value={role} onChange={(e) => setRole(e.target.value)} /></div>
        <div className="field">
          <label htmlFor="me-typing">Typing games in daily sessions</label>
          <select id="me-typing" value={typingGames} onChange={(e) => setTypingGames(e.target.value)}>
            <option value="auto">Automatic (computers only)</option>
            <option value="on">Always include (I use a keyboard)</option>
            <option value="off">Never include</option>
          </select>
          <span className="tiny muted">Changes apply from tomorrow if you've already seen today's games.</span>
        </div>
        <div className="field"><span className="label">Character</span><CharacterPicker value={character} onChange={setCharacter} /></div>
        <button type="submit" className="btn btn-primary btn-block">{saved ? 'Saved ✓' : 'Save profile'}</button>
      </form>

      <OrgCard key={s.org?.id || 'none'} s={s} />

      <section className="card stack-10">
        <strong>Challenge</strong>
        <span className="small muted">{plan ? `${plan.days}-day ${plan.tier}, started ${prettyDate(plan.startedOn)}` : 'No active challenge'}</span>
        <a className="btn btn-outline btn-block" href={plan ? '#/plan' : '#/next'}>{plan ? 'Switch challenge' : 'Choose next challenge'}</a>
      </section>

      <section className="card stack-10 test-tools">
        <strong>Testing tools</strong>
        <span className="tiny muted">Pretend time passes so you can test streaks, wilting, levels and certificates. Today is {prettyDate(today(s))}{s.clockOffset ? ` (${s.clockOffset} days ahead)` : ''}. These change your real saved progress.</span>
        <div className="grid-2">
          <button type="button" className="btn btn-soft btn-small" onClick={() => setState((st) => nextDay(st))}>Next day</button>
          <button type="button" className="btn btn-soft btn-small" onClick={() => setState((st) => nextDay(st, 4))}>Skip 3 days</button>
          <button type="button" className="btn btn-soft btn-small" disabled={!plan || doneToday(s)} onClick={() => setState((st) => autoPlayToday(st))}>Auto-play today</button>
          <button type="button" className="btn btn-soft btn-small" disabled={!plan || doneToday(s)} onClick={() => setState((st) => autoPlayToday(st, 'poor'))}>Auto-play badly</button>
          <button type="button" className="btn btn-soft btn-small" onClick={() => { for (let i = 0; i < 7; i += 1) setState((st) => autoPlayToday(doneToday(st) ? nextDay(st) : st)); }} disabled={!plan}>Play 7 days</button>
          <button type="button" className="btn btn-soft btn-small" disabled={!plan} onClick={() => { setState((st) => finishPlan(st)); go('results'); }}>Finish this plan</button>
        </div>
      </section>

      <div className="stack-10">
        <button type="button" className="btn btn-outline btn-block" onClick={async () => { await signOut(); go('welcome'); }}>Sign out</button>
        <button type="button" className="btn btn-danger btn-block" onClick={() => { if (window.confirm('Start over? This deletes all your trees, sessions and badges from your account. Your profile and organisation stay.')) setState((st) => ({ ...initialState(), user: st.user, org: st.org })); }}>Reset my progress</button>
      </div>
    </div>
  );
}
