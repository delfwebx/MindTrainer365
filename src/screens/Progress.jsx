import { useAppState } from '../engine/store.js';
import { skillGrowth, mindScore, streak, activePlan, treeHealth, orchard } from '../engine/progress.js';
import { SKILLS } from '../engine/config.js';
import { gameById } from '../engine/catalog.js';
import { prettyDate } from '../engine/dates.js';
import { TopBar, Stat, Bar, formatTime } from '../components/ui.jsx';

export default function Progress() {
  const s = useAppState();
  const last = s.sessions.slice(-14);
  const growth = skillGrowth(s).sort((a, b) => b.latest - a.latest);
  const plan = activePlan(s);
  const missed = plan ? treeHealth(s, plan).totalMissed : 0;
  const recent = [...s.sessions].reverse().slice(0, 20);

  return (
    <div className="page">
      <TopBar title="Your progress" sub={`${s.sessions.length} session${s.sessions.length === 1 ? '' : 's'} so far`} />
      <div className="grid-3">
        <Stat label="Mind score" value={mindScore(s)} />
        <Stat label="Streak" value={`${streak(s)} day${streak(s) === 1 ? '' : 's'}`} />
        <Stat label="Missed (this plan)" value={missed} />
      </div>

      <a className="card orchard-link" href="#/orchard">
        <span className="grow"><strong>My orchard</strong><br /><span className="tiny muted">{orchard(s).length} trees grown · achievements and certificates</span></span>
        <span className="chip-tag">Open</span>
      </a>

      <section className="card stack-10">
        <div className="row-between"><strong>{last.length > 1 ? `Last ${last.length} sessions` : 'Your sessions'}</strong><span className="tiny muted">Average score</span></div>
        {last.length ? (
          <div className="mini-bars tall">
            {last.map((w) => (
              <div key={w.id} className="mini-bar-col" title={`${prettyDate(w.day)}: ${w.avg}`}>
                <div className="mini-bar" style={{ height: `${Math.max(6, w.avg)}px` }} />
                <span className="tiny muted">{w.avg}</span>
              </div>
            ))}
          </div>
        ) : <p className="small muted">Play your first session to see your chart.</p>}
      </section>

      {growth.length > 0 && (
        <section className="card stack-10">
          <strong>Skills</strong>
          {growth.map((g) => (
            <div key={g.skill} className="mix-row">
              <span className="mix-name">{SKILLS[g.skill].name}</span>
              <Bar pct={g.latest} />
              <span className="mix-pct">{g.change > 0 ? `+${g.change}` : g.change}</span>
            </div>
          ))}
          <span className="tiny muted">Bar shows your recent average. The number shows the change since your first plays.</span>
        </section>
      )}

      {recent.length > 0 && (
        <section className="card stack-8">
          <strong>History</strong>
          {recent.map((x) => (
            <details key={x.id} className="history-row">
              <summary>
                <span className="grow">{prettyDate(x.day)} · Day {x.dayNumber}</span>
                <span className="strong">{x.avg}</span>
              </summary>
              <div className="tiny muted stack-4">
                <span>Level {x.level} · {formatTime(x.seconds)} · {x.points} points{x.bonus ? ` (incl. ${x.bonus} bonus)` : ''}</span>
                <span>{x.games.map((g) => `${gameById(g.id)?.name} ${g.score}`).join(' · ')}</span>
              </div>
            </details>
          ))}
        </section>
      )}
    </div>
  );
}
