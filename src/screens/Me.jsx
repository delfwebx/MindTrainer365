import { useState } from 'react';
import { useAppState, setState, resetAll } from '../engine/store.js';
import { DEPARTMENTS } from '../engine/config.js';
import { today, activePlan, doneToday } from '../engine/progress.js';
import { prettyDate } from '../engine/dates.js';
import { nextDay, autoPlayToday, finishPlan } from '../engine/testing.js';
import { CharacterPicker } from './Onboarding.jsx';
import { TopBar } from '../components/ui.jsx';
import { OrgLogo } from '../components/art.jsx';
import { go } from '../nav.js';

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

export default function Me() {
  const s = useAppState();
  const [name, setName] = useState(s.user.name);
  const [department, setDepartment] = useState(s.user.department);
  const [role, setRole] = useState(s.user.role || '');
  const [character, setCharacter] = useState(s.user.character);
  const [orgName, setOrgName] = useState(s.org?.name || '');
  const [typingGames, setTypingGames] = useState(s.user.typingGames || 'auto');
  const [saved, setSaved] = useState(false);
  const plan = activePlan(s);

  function save(e) {
    e.preventDefault();
    setState((st) => ({ ...st, user: { ...st.user, name: name.trim() || st.user.name, department, role: role.trim(), character, typingGames }, org: { ...st.org, name: orgName.trim() } }));
    setSaved(true);
    setTimeout(() => setSaved(false), 1800);
  }

  async function onLogo(e) {
    const f = e.target.files?.[0];
    if (!f) return;
    try {
      const logo = await shrinkImage(f);
      setState((st) => ({ ...st, org: { ...st.org, logo } }));
    } catch {
      window.alert('Could not read that image. Try a PNG or JPG.');
    }
  }

  return (
    <div className="page">
      <TopBar title="Me" sub={s.user.email} />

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

      <section className="card stack-12">
        <strong>Organisation</strong>
        <div className="field"><label htmlFor="me-org">Organisation name</label><input id="me-org" value={orgName} onChange={(e) => setOrgName(e.target.value)} onBlur={() => setState((st) => ({ ...st, org: { ...st.org, name: orgName.trim() } }))} placeholder="Optional" /></div>
        <div className="row gap-10">
          {s.org?.logo ? <OrgLogo org={s.org} /> : <span className="logo-slot">ORG LOGO</span>}
          <label className="btn btn-outline btn-small file-btn">
            Upload logo
            <input type="file" accept="image/*" onChange={onLogo} className="sr-only" />
          </label>
          {s.org?.logo && <button type="button" className="btn btn-ghost btn-small" onClick={() => setState((st) => ({ ...st, org: { ...st.org, logo: '' } }))}>Remove</button>}
        </div>
        <a className="btn btn-outline btn-block" href="#/org">Open organisation dashboard (demo)</a>
      </section>

      <section className="card stack-10">
        <strong>Challenge</strong>
        <span className="small muted">{plan ? `${plan.days}-day ${plan.tier}, started ${prettyDate(plan.startedOn)}` : 'No active challenge'}</span>
        <a className="btn btn-outline btn-block" href={plan ? '#/plan' : '#/next'}>{plan ? 'Switch challenge' : 'Choose next challenge'}</a>
      </section>

      <section className="card stack-10 test-tools">
        <strong>Testing tools</strong>
        <span className="tiny muted">Pretend time passes so you can test streaks, wilting, levels and certificates. Today is {prettyDate(today(s))}{s.clockOffset ? ` (${s.clockOffset} days ahead)` : ''}.</span>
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
        <button type="button" className="btn btn-ghost btn-block" onClick={() => { setState((st) => ({ ...st, user: { ...st.user, signedOut: true } })); go('welcome'); }}>Sign out</button>
        <button type="button" className="btn btn-danger btn-block" onClick={() => { if (window.confirm('Delete your test account and all progress on this device?')) { resetAll(); go('welcome'); } }}>Reset everything</button>
      </div>
    </div>
  );
}
