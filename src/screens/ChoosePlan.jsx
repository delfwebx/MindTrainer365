import { useState } from 'react';
import { getState, setState } from '../engine/store.js';
import { PLANS, planInfo } from '../engine/config.js';
import { startPlan, activePlan } from '../engine/progress.js';
import { TopBar } from '../components/ui.jsx';
import { go } from '../nav.js';

export function PlanPicker({ value, onChange }) {
  return (
    <div className="plan-grid" role="radiogroup" aria-label="Challenge length">
      {PLANS.map((p) => (
        <button key={p.days} type="button" role="radio" aria-checked={value === p.days} className={value === p.days ? 'plan-btn on' : 'plan-btn'} onClick={() => onChange(p.days)}>
          <span className="plan-days">{p.days}</span>
          <span className="plan-tier">{p.tier}</span>
        </button>
      ))}
    </div>
  );
}

export function HowItWorks() {
  return (
    <div className="card stack-8">
      <strong>How your daily session works</strong>
      <span className="small muted">Five games a day, picked at random from eight skill areas: memory, maths, logic, patterns, vocabulary, focus, calm, and typing when you're on a computer. The games get harder as your level goes up.</span>
    </div>
  );
}

export default function ChoosePlan() {
  const s = getState();
  const [days, setDays] = useState(30);
  const current = activePlan(s);
  const info = planInfo(days);

  function begin() {
    if (current && !window.confirm(`You're on day ${s.sessions.filter((x) => x.planId === current.id).length} of a ${current.days}-day challenge. Start a new one instead?`)) return;
    setState((st) => startPlan(st, days, 'continue'));
    go('home');
  }

  return (
    <div className="page">
      <TopBar back={current ? 'home' : 'onboarding'} title="Choose your challenge" sub={current ? 'Switch challenge' : 'Step 2 of 2'} />
      {!current && <div className="progress-line"><div style={{ width: '100%' }} /></div>}
      <p className="muted small">One 10-minute session a day. Each day gets a little harder.</p>
      <PlanPicker value={days} onChange={setDays} />
      <HowItWorks />
      <div className="card dark stack-4">
        <strong>{days} days, {days} sessions, {days * 5} activities</strong>
        <span className="accent small">Finish it to earn the {info.tier} certificate and a {info.tier.toLowerCase()}-sized tree</span>
        <span className="small soft">Go at your own pace. Difficulty rises 5 to 10% a day, and longer plans earn higher tiers.</span>
      </div>
      <button type="button" className="btn btn-sun btn-block mt-auto" onClick={begin}>Plant my seed</button>
    </div>
  );
}
