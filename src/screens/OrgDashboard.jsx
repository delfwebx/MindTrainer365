import { useAppState } from '../engine/store.js';
import { PLANS } from '../engine/config.js';
import { deptSummary } from '../engine/demo.js';
import { useOrgPeople } from '../cloud/useOrg.js';
import { Brand, MiniTree, OrgLogo } from '../components/art.jsx';
import { Bar } from '../components/ui.jsx';
import { DEPARTMENTS } from '../engine/config.js';

function csvCell(v) {
  const t = v === null || v === undefined ? '' : String(v);
  const safe = /^[=+\-@]/.test(t) ? `'${t}` : t; // stop spreadsheet formulas
  return /[",\n]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
}

function downloadCsv(orgName, people) {
  const head = ['Name', 'Department', 'Sessions', 'Level', 'Trees grown', 'Certificates', 'Badges', 'Score growth', 'Completion %', 'Tree health', 'Last played'];
  const rows = people.map((p) => [
    p.name, DEPARTMENTS[p.dept]?.name || p.dept, p.sessions, p.level, p.trees,
    (p.certificates || []).map((c) => `${c.days}-day ${c.tier} (${c.completedOn})`).join('; '),
    p.badges, p.gain, p.completion, p.health, p.lastPlayed || '',
  ]);
  const csv = [head, ...rows].map((r) => r.map(csvCell).join(',')).join('\n');
  const blob = new Blob([`﻿${csv}`], { type: 'text/csv;charset=utf-8' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `${(orgName || 'organisation').replace(/[^\w-]+/g, '-')}-mind-trainer-achievements.csv`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}

export default function OrgDashboard() {
  const s = useAppState();
  const org = s.org || {};
  const { real, loading, error, people, mood } = useOrgPeople(s, { withMood: !!org.isAdmin });

  if (org.id && !org.isAdmin) {
    return (
      <div className="page">
        <h1 className="h-title">Admins only</h1>
        <p className="muted small">The organisation dashboard is for {org.name}'s admin. You can see your colleagues in the Forest tab.</p>
        <a className="btn btn-primary btn-block" href="#/forest">Go to the forest</a>
      </div>
    );
  }

  const moodByDept = Object.fromEntries((mood || []).map((m) => [m.department, m.mood_avg]));
  const depts = deptSummary(people).map((d) => ({ ...d, wellbeing: real ? (moodByDept[d.dept] ? (1 + ((moodByDept[d.dept] - 1) * 4) / 3).toFixed(1) : null) : d.wellbeing }));
  const total = people.length;
  const weekAgo = new Date(Date.now() - 7 * 86400000).toISOString().slice(0, 10);
  const active = real ? people.filter((p) => p.lastPlayed && p.lastPlayed >= weekAgo).length : Math.round(total * 0.7);
  const healthy = total ? Math.round((people.filter((p) => p.health !== 'wilting' && p.health !== 'drooping').length / total) * 100) : 0;
  const trees = people.reduce((a, p) => a + (p.trees || 0), 0);
  const sessions = people.reduce((a, p) => a + (p.sessions || 0), 0);
  const top = [...people].sort((a, b) => b.gain - a.gain).slice(0, 5);
  const certs = PLANS.map((p) => ({ ...p, count: people.reduce((a, x) => a + (x.certificates || []).filter((c) => c.days === p.days).length, 0) }));

  return (
    <div className="org">
      <aside className="org-side">
        <Brand light />
        <nav className="org-nav" aria-label="Admin">
          <a className="on" href="#/org">Overview</a>
          <a href="#/forest">Forest</a>
          <a href="#/me">Organisation settings</a>
        </nav>
        <p className="org-privacy">Individual mood check-ins stay private. Admins only see department averages of 5 or more people.</p>
        <a className="btn btn-outline-light btn-small" href="#/home">Back to the app</a>
      </aside>

      <section className="org-main">
        <div className="org-head">
          <div className="row gap-16">
            {org.logo ? <OrgLogo org={org} /> : <span className="logo-slot">ORG LOGO</span>}
            <div>
              <span className="small muted">{real ? `${org.name} · live data` : 'Sample data. Create or join an organisation in Me to see real people.'}</span>
              <h1 className="h-title">Your growing forest</h1>
            </div>
          </div>
          <div className="row gap-10 wrap">
            <button type="button" className="btn btn-sun btn-small" disabled={!real || !people.length} onClick={() => downloadCsv(org.name, people)}>Export achievements (CSV)</button>
            {real && <a className="btn btn-outline btn-small" href="#/me">Join code: {org.joinCode}</a>}
          </div>
        </div>
        {loading && <p className="small muted" role="status">Loading your organisation…</p>}
        {error && <p className="error" role="alert">{error}</p>}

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
          <div className="kpi"><span>Participants</span><strong>{total}</strong><em>{real ? 'joined with your code' : 'sample'}</em></div>
          <div className="kpi"><span>Active this week</span><strong>{active}</strong><em>{total ? Math.round((active / total) * 100) : 0}% of participants</em></div>
          <div className="kpi"><span>Healthy trees</span><strong>{healthy}%</strong><em>no recent missed days</em></div>
          <div className="kpi"><span>Trees grown</span><strong>{trees}</strong><em>finished challenges</em></div>
        </div>

        <div className="org-row">
          <section className="org-card flex-3">
            <h2 className="h-sub">By department</h2>
            <div className="table-wrap">
              <table className="org-table">
                <thead><tr><th>Department</th><th>People</th><th>Completion</th><th>Score growth</th><th>Well-being</th><th>Healthy</th></tr></thead>
                <tbody>
                  {depts.map((d) => (
                    <tr key={d.dept}>
                      <td className="strong">{d.name}</td>
                      <td>{d.count}</td>
                      <td><div className="row gap-8"><Bar pct={d.completion} height={8} />{d.completion}%</div></td>
                      <td className="green strong">{d.growth >= 0 ? '+' : ''}{d.growth}</td>
                      <td>{d.wellbeing ? `${d.wellbeing} / 5` : <span className="muted tiny">needs 5+ people</span>}</td>
                      <td>{d.healthyPct}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
          <section className="org-card flex-2">
            <h2 className="h-sub">Certificates by challenge</h2>
            {certs.map((c) => (
              <div key={c.days} className="mix-row"><span className="mix-name">{c.days}-day {c.tier}</span><Bar pct={trees ? (c.count / Math.max(1, trees)) * 100 : 0} /><span className="mix-pct strong">{c.count}</span></div>
            ))}
          </section>
        </div>

        <div className="org-row">
          <section className="org-card">
            <h2 className="h-sub">Achievement value</h2>
            <p className="small muted">Each finished challenge earns a certificate you can map to learning hours, recognition points or CPD.</p>
            <div className="grid-3">
              <div className="stat stat-green"><span className="stat-label">Training hours</span><span className="stat-value">{Math.round(sessions / 6)}</span></div>
              <div className="stat stat-sun"><span className="stat-label">Badges</span><span className="stat-value">{people.reduce((a, p) => a + (p.badges || 0), 0)}</span></div>
              <div className="stat"><span className="stat-label">Certificates</span><span className="stat-value">{trees}</span></div>
            </div>
          </section>
          <section className="org-card">
            <h2 className="h-sub">Top growers</h2>
            {top.map((p, i) => (
              <div key={p.id} className={p.me ? 'rank-row me' : 'rank-row'}><span className="rank-n">{i + 1}</span><span className="grow strong">{p.name}</span><span className="muted small">{DEPARTMENTS[p.dept]?.name.split(' ')[0]}</span><span className="green strong">{p.gain >= 0 ? '+' : ''}{p.gain}</span></div>
            ))}
          </section>
        </div>
      </section>
    </div>
  );
}
