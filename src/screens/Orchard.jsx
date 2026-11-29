import { useAppState } from '../engine/store.js';
import { orchard, activePlan, planProgress, treeStage, treeHealth, totalDaysTrained } from '../engine/progress.js';
import { PLANS, BADGES, planInfo } from '../engine/config.js';
import { Tree } from '../components/art.jsx';
import { TopBar, Stat } from '../components/ui.jsx';
import { prettyDate } from '../engine/dates.js';

export default function Orchard() {
  const s = useAppState();
  const trees = orchard(s);
  const plan = activePlan(s);
  const earned = Object.keys(BADGES).filter((b) => s.badges[b]);

  return (
    <div className="page">
      <TopBar back="progress" title="My orchard" sub="Every finished challenge plants a tree" />
      <section className="tree-card">
        <div className="orchard-row">
          {trees.map((t) => (
            <a key={t.id} className="orchard-tree" href={`#/certificate/${t.id}`} aria-label={`Tree ${t.number}, ${t.days}-day ${t.tier}, view certificate`}>
              <Tree stage={4} days={t.days} width={Math.round(60 + t.scale * 60)} height={Math.round(60 + t.scale * 60)} />
              <strong className="tiny green">Tree {t.number}</strong>
              <span className="tiny green-soft">{t.days}-day {t.tier}</span>
            </a>
          ))}
          {plan && (
            <div className="orchard-tree">
              <Tree stage={treeStage(planProgress(s, plan)).index} health={treeHealth(s, plan).health} width={70} height={60} />
              <strong className="tiny green">Growing</strong>
              <span className="tiny green-soft">{plan.days}-day {planInfo(plan.days).tier}</span>
            </div>
          )}
          {!trees.length && !plan && <p className="small muted">No trees yet.</p>}
        </div>
        {!trees.length && <p className="tiny green-soft center">Finish your first challenge to plant tree number 1.</p>}
      </section>

      <div className="grid-3">
        <Stat label="Trees grown" value={trees.length} />
        <Stat label="Days trained" value={totalDaysTrained(s)} />
        <Stat label="Current level" value={s.level} />
      </div>

      <section className="card stack-10">
        <strong>Longer challenge, bigger tree</strong>
        <div className="size-guide">
          {PLANS.map((p) => (
            <div key={p.days} className="size-col">
              <Tree stage={4} days={p.days} width={Math.round(26 + p.treeScale * 34)} height={Math.round(26 + p.treeScale * 34)} label={`${p.days}-day tree`} />
              <span className="tiny"><strong>{p.days}d</strong><br />{p.tier}</span>
            </div>
          ))}
        </div>
      </section>

      {trees.length > 0 && (
        <section className="card stack-10">
          <strong>Certificates</strong>
          {trees.map((t) => (
            <a key={t.id} className="rank-row link-row" href={`#/certificate/${t.id}`}>
              <span className="grow strong">{t.days}-day {t.tier}</span>
              <span className="tiny muted">{prettyDate(t.completedOn)}</span>
            </a>
          ))}
        </section>
      )}

      <section className="card stack-10">
        <div className="row-between"><strong>Achievements</strong><span className="tiny muted">{earned.length} of {Object.keys(BADGES).length}</span></div>
        {Object.entries(BADGES).map(([id, b]) => (
          <div key={id} className="badge-row">
            <span className={s.badges[id] ? 'badge-dot on' : 'badge-dot'}>{s.badges[id] ? '✓' : ''}</span>
            <span className="grow strong small">{b.name}</span>
            <span className="tiny muted right">{b.rule}</span>
          </div>
        ))}
      </section>
    </div>
  );
}
