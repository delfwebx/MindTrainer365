import { useState } from 'react';
import { useAppState } from '../engine/store.js';
import { DEPARTMENTS } from '../engine/config.js';
import { deptSummary } from '../engine/demo.js';
import { useOrgPeople } from '../cloud/useOrg.js';
import { MiniTree, OrgLogo } from '../components/art.jsx';
import { TopBar, Stat } from '../components/ui.jsx';

export default function Forest() {
  const s = useAppState();
  const [tab, setTab] = useState('dept');
  const { real, loading, error, people } = useOrgPeople(s);
  const me = people.find((p) => p.me);
  const mine = people.filter((p) => p.dept === me.dept);
  const shown = tab === 'dept' ? mine : people;
  const healthy = shown.length ? Math.round((shown.filter((p) => p.health === 'thriving' || p.health === 'revived').length / shown.length) * 100) : 0;
  const groves = deptSummary(people).sort((a, b) => b.healthyPct - a.healthyPct);
  const gardeners = [...mine].sort((a, b) => b.gain - a.gain);
  const myRank = gardeners.findIndex((p) => p.me) + 1;

  return (
    <div className="page">
      <TopBar title="The forest" right={<OrgLogo org={s.org} small />} />
      <div className="tabs" role="tablist">
        <button type="button" role="tab" aria-selected={tab === 'dept'} className={tab === 'dept' ? 'tab-btn on' : 'tab-btn'} onClick={() => setTab('dept')}>My department</button>
        <button type="button" role="tab" aria-selected={tab === 'org'} className={tab === 'org' ? 'tab-btn on' : 'tab-btn'} onClick={() => setTab('org')}>Whole organisation</button>
      </div>

      <section className="tree-card">
        <div className="row-between small">
          <strong className="green">{tab === 'dept' ? `${DEPARTMENTS[me.dept].name} grove` : `${s.org?.name || 'Organisation'} forest`}</strong>
          <span className="green-soft">{shown.length} trees</span>
        </div>
        <div className="forest-floor">
          {shown.map((p) => (
            <span key={p.id} title={p.me ? 'You' : p.name}>
              <MiniTree scale={p.scale} health={p.health} highlight={p.me} size={tab === 'dept' ? 30 : 18} />
            </span>
          ))}
        </div>
        <div className="legend tiny">
          <span><i className="lg lg-green" /> Thriving</span>
          <span><i className="lg lg-brown" /> Wilting (missed days)</span>
          <span><i className="lg lg-ring" /> Your tree</span>
        </div>
      </section>

      <div className="grid-3">
        <Stat label="Healthy" value={`${healthy}%`} />
        <Stat label="Sessions" value={shown.reduce((a, p) => a + p.sessions, 0).toLocaleString()} />
        {tab === 'dept' ? <Stat label="Your rank" value={`#${myRank}`} /> : <Stat label="Groves" value={groves.length} />}
      </div>

      <section className="card stack-10">
        <strong>{tab === 'dept' ? 'Top gardeners this week' : 'Healthiest groves'}</strong>
        {(tab === 'dept' ? gardeners.slice(0, 5) : groves.slice(0, 6)).map((r, i) => (
          <div key={r.id || r.dept} className={r.me ? 'rank-row me' : 'rank-row'}>
            <span className="rank-n">{i + 1}</span>
            <span className="grow strong">{r.me ? `${r.name} (you)` : r.name}</span>
            <span className="green strong">{tab === 'dept' ? `${r.gain >= 0 ? '+' : ''}${r.gain}` : `${r.healthyPct}%`}</span>
          </div>
        ))}
        {tab === 'dept' && myRank > 5 && (
          <div className="rank-row me"><span className="rank-n">{myRank}</span><span className="grow strong">You</span><span className="green strong">{me.gain >= 0 ? '+' : ''}{me.gain}</span></div>
        )}
      </section>
      {loading && <p className="tiny muted" role="status">Loading your colleagues…</p>}
      {error && <p className="error" role="alert">{error}</p>}
      {real ? (
        <p className="tiny muted">Score growth compares each person's latest sessions with their first ones. Moods are never shown here.</p>
      ) : (
        <p className="tiny muted">These colleagues are sample data. Join or create an organisation in <a className="link" href="#/me">Me</a> to see your real forest.</p>
      )}
    </div>
  );
}
