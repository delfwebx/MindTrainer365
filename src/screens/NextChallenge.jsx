import { useState } from 'react';
import { useAppState, setState } from '../engine/store.js';
import { lastCompletedPlan, startPlan, completedPlans } from '../engine/progress.js';
import { planInfo } from '../engine/config.js';
import { Tree } from '../components/art.jsx';
import { PlanPicker } from './ChoosePlan.jsx';
import { go } from '../nav.js';

export default function NextChallenge() {
  const s = useAppState();
  const last = lastCompletedPlan(s);
  const [mode, setMode] = useState('continue');
  const longer = last ? [10, 30, 60, 90, 180, 365].find((d) => d > last.days) || 365 : 30;
  const [days, setDays] = useState(longer);
  const treeNo = completedPlans(s).length + 1;
  const info = planInfo(days);

  function begin() {
    setState((st) => startPlan(st, days, mode));
    go('home');
  }

  const modes = [
    { id: 'continue', title: `Keep my level (Level ${s.level})`, body: 'Pick up where you left off. Day 1 of the next challenge starts at your current difficulty.' },
    { id: 'fresh', title: 'Start fresh as a seed', body: 'Back to Level 1 with the easy ramp. Good after a break or for a new skill mix.' },
  ];

  return (
    <div className="page">
      <div className="center stack-6">
        <Tree stage={4} width={110} height={94} scale={last ? planInfo(last.days).treeScale : 0.6} />
        {last ? (
          <>
            <span className="eyebrow green">{last.days}-DAY {last.tier.toUpperCase()} CHALLENGE COMPLETE</span>
            <h1 className="h-title">Your tree is fully grown</h1>
            <p className="muted small">It's planted in your orchard and your certificate is ready.</p>
          </>
        ) : <h1 className="h-title">Pick your next challenge</h1>}
      </div>

      <div className="stack-8">
        <strong className="small">What's next?</strong>
        {modes.map((m) => (
          <button key={m.id} type="button" className={mode === m.id ? 'mode-card on' : 'mode-card'} onClick={() => setMode(m.id)} aria-pressed={mode === m.id}>
            <span className="radio" aria-hidden="true" />
            <span className="grow left">
              <strong>{m.title}</strong>
              <span className="tiny muted block">{m.body}</span>
            </span>
          </button>
        ))}
      </div>

      <div className="stack-8">
        <strong className="small">Next challenge</strong>
        <PlanPicker value={days} onChange={setDays} />
      </div>

      <div className="card dark stack-4">
        <strong>{days}-day {info.tier} challenge, starting at Level {mode === 'continue' ? s.level : 1}</strong>
        <span className="small soft">Tree number {treeNo} starts as a seed{mode === 'continue' ? ', but your brain keeps its level. Expect a challenge from day one.' : ' and so does the difficulty.'}</span>
      </div>

      <div className="row gap-10 mt-auto">
        {last && <a className="btn btn-outline grow" href="#/orchard">See my orchard</a>}
        <button type="button" className="btn btn-sun grow" onClick={begin}>Plant next seed</button>
      </div>
    </div>
  );
}
