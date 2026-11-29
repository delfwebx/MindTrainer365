import { useAppState } from '../engine/store.js';
import { SKILLS } from '../engine/config.js';
import { demoPeople, meInForest, deptSummary } from '../engine/demo.js';
import { Brand, MiniTree, OrgLogo } from '../components/art.jsx';
import { Bar } from '../components/ui.jsx';

const SAMPLE_SKILLS = { vocabulary: 22, typing: 31, memory: 18, math: 15, logic: 20, focus: 26, patterns: 17, calm: 9 };

export default function OrgDashboard() {
  const s = useAppState();
  const people = [...demoPeople(s.org?.name || 'Demo'), meInForest(s)];
  const depts = deptSummary(people);
  const total = people.length;
  const active = Math.round(total * 0.7);
  const healthy = Math.round((people.filter((p) => p.health !== 'wilting' && p.health !== 'drooping').length / total) * 100);
  const trees = people.reduce((a, p) => a + p.trees, 0);
  const top = [...people].sort((a, b) => b.gain - a.gain).slice(0, 5);

  return (
    <div className="org">
      <aside className="org-side">
        <Brand light />
        <nav className="org-nav" aria-label="Admin">
          <a className="on" href="#/org">Overview</a>
          <a href="#/org">Departments</a>
          <a href="#/org">Participants</a>
          <a href="#/org">Challenges &amp; plans</a>
          <a href="#/org">Well-being</a>
          <a href="#/org">Achievements &amp; exports</a>
        </nav>
        <p className="org-privacy">Individual mood check-ins stay private. Admins only see team averages of 5 or more people.</p>
        <a className="btn btn-outline-light btn-small" href="#/me">Back to the app</a>
      </aside>

      <section className="org-main">
        <div className="org-head">
          <div className="row gap-16">
            {s.org?.logo ? <OrgLogo org={s.org} /> : <span className="logo-slot">ORG LOGO</span>}
            <div>
              <span className="small muted">{s.org?.name || '[Organisation name]'} · sample data for testing</span>
              <h1 className="h-title">Your growing forest</h1>
            </div>
          </div>
          <div className="row gap-10 wrap">
            <button type="button" className="btn btn-sun btn-small" onClick={() => window.alert('Exports arrive with organisation accounts in phase 2.')}>Export achievements</button>
            <button type="button" className="btn btn-outline btn-small" onClick={() => window.alert('Invites arrive with organisation accounts in phase 2.')}>Invite participants</button>
          </div>
        </div>

        <section className="org-forest">
          <div className="row-between wrap"><h2 className="h-sub">Organisation forest</h2><span className="tiny green-soft">One tree per participant · brown trees have missed days</span></div>
          <div className="groves">
            {depts.map((d) => (
              <div key={d.dept} className="grove">
                <div className="grove-trees">
                  {d.people.slice(0, 14).map((p) => <MiniTree key={p.id} scale={p.scale} health={p.health} highlight={p.me} size={14} />)}
                </div>
                <div className="row-between small"><strong>{d.name.split(' ')[0]}</strong><span className="muted">{d.healthyPct}% healthy</span></div>
              </div>
            ))}
          </div>
        </section>

        <div className="kpis">
          <div className="kpi"><span>Participants enrolled</span><strong>{total}</strong><em>sample</em></div>
          <div className="kpi"><span>Active today</span><strong>{active}</strong><em>{Math.round((active / total) * 100)}% of enrolled</em></div>
          <div className="kpi"><span>Healthy trees</span><strong>{healthy}%</strong><em>no recent missed days</em></div>
          <div className="kpi"><span>Trees grown</span><strong>{trees}</strong><em>finished challenges</em></div>
        </div>

        <div className="org-row">
          <section className="org-card flex-3">
            <h2 className="h-sub">By department</h2>
            <div className="table-wrap">
              <table className="org-table">
                <thead><tr><th>Department</th><th>Enrolled</th><th>Completion</th><th>Score growth</th><th>Well-being</th><th>Healthy</th></tr></thead>
                <tbody>
                  {depts.map((d) => (
                    <tr key={d.dept}>
                      <td className="strong">{d.name}</td>
                      <td>{d.count}</td>
                      <td><div className="row gap-8"><Bar pct={d.completion} height={8} />{d.completion}%</div></td>
                      <td className="green strong">+{d.growth}</td>
                      <td>{d.wellbeing} / 5</td>
                      <td>{d.healthyPct}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
          <section className="org-card flex-2">
            <h2 className="h-sub">Skill growth since day 1</h2>
            {Object.entries(SAMPLE_SKILLS).map(([k, v]) => (
              <div key={k} className="mix-row"><span className="mix-name">{SKILLS[k].name}</span><Bar pct={(v / 35) * 100} /><span className="mix-pct strong">+{v}%</span></div>
            ))}
          </section>
        </div>

        <div className="org-row">
          <section className="org-card">
            <h2 className="h-sub">Achievement value</h2>
            <p className="small muted">Each finished challenge earns a certificate you can map to learning hours, recognition points or CPD.</p>
            <div className="grid-3">
              <div className="stat stat-green"><span className="stat-label">Learning hours</span><span className="stat-value">{Math.round(people.reduce((a, p) => a + p.sessions, 0) / 6)}</span></div>
              <div className="stat stat-sun"><span className="stat-label">Badges</span><span className="stat-value">{people.reduce((a, p) => a + p.trees * 3 + 2, 0)}</span></div>
              <div className="stat"><span className="stat-label">Certificates</span><span className="stat-value">{trees}</span></div>
            </div>
          </section>
          <section className="org-card">
            <h2 className="h-sub">Top growers this week</h2>
            {top.map((p, i) => (
              <div key={p.id} className={p.me ? 'rank-row me' : 'rank-row'}><span className="rank-n">{i + 1}</span><span className="grow strong">{p.name}</span><span className="muted small">{p.dept}</span><span className="green strong">+{p.gain}</span></div>
            ))}
          </section>
        </div>
      </section>
    </div>
  );
}
