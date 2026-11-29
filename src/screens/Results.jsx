import { useAppState } from '../engine/store.js';
import { sessionOn, today } from '../engine/progress.js';
import { BADGES, SKILLS, planInfo, SESSION_SECONDS } from '../engine/config.js';
import { gameById } from '../engine/catalog.js';
import { Tree } from '../components/art.jsx';
import { Bar, formatTime } from '../components/ui.jsx';
import { lastSummary } from './Session.jsx';

export default function Results() {
  const s = useAppState();
  const sess = sessionOn(s, today(s)) || s.sessions[s.sessions.length - 1];
  if (!sess) {
    return (
      <div className="page">
        <h1 className="h-title">No sessions yet</h1>
        <a className="btn btn-primary btn-block" href="#/home">Back home</a>
      </div>
    );
  }
  const sum = lastSummary.current && lastSummary.current.session.id === sess.id ? lastSummary.current : null;
  const plan = s.plans.find((p) => p.id === sess.planId);
  const completed = plan?.completedOn ? plan : null;
  const week = s.sessions.slice(-7);
  const maxAvg = Math.max(...week.map((w) => w.avg), 1);
  const nextLevel = s.level;
  const levelNote = sum ? (sum.delta > 0 ? '7% harder' : sum.delta < 0 ? 'eased off a step' : 'same level') : '';

  return (
    <div className="page">
      <div className="center stack-6">
        <Tree stage={completed ? 4 : 3} width={120} height={102} scale={planInfo(plan?.days || 30).treeScale} />
        <span className="eyebrow green">{completed ? `${plan.days}-DAY CHALLENGE COMPLETE` : `DAY ${sess.dayNumber} COMPLETE`}</span>
        <h1 className="h-title">{completed ? 'Your tree is fully grown!' : sess.avg >= 70 ? 'Your tree grew a new branch' : 'Good effort. Your tree drank it up.'}</h1>
        <p className="muted small">
          {sess.seconds <= SESSION_SECONDS ? `Finished in ${formatTime(sess.seconds)}` : `Took ${formatTime(sess.seconds)} with time bank`}
          {' · '}{sess.avg * 5} points{sess.bonus ? ` + ${sess.bonus} speed bonus` : ''}
        </p>
      </div>

      <section className="card stack-10">
        <strong>Today's five</strong>
        {sess.games.map((g) => (
          <div key={g.id} className="mix-row">
            <span className="mix-name">{gameById(g.id)?.name}</span>
            <Bar pct={g.score} color={g.score >= 70 ? '#3E8E5E' : g.score >= 40 ? '#C9A43B' : '#C2452F'} height={8} />
            <span className="mix-pct strong">{g.score}</span>
          </div>
        ))}
        <span className="tiny muted">Skills today: {[...new Set(sess.games.map((g) => SKILLS[g.skill].name))].join(', ')}</span>
      </section>

      {week.length > 1 && (
        <section className="card stack-10">
          <div className="row-between"><strong>Recent sessions</strong><span className="tiny muted">Average score</span></div>
          <div className="mini-bars">
            {week.map((w) => (
              <div key={w.id} className="mini-bar-col">
                <div className={w.id === sess.id ? 'mini-bar now' : 'mini-bar'} style={{ height: `${Math.max(6, (w.avg / maxAvg) * 70)}px` }} />
                <span className="tiny muted">D{w.dayNumber}</span>
              </div>
            ))}
          </div>
        </section>
      )}

      <div className="grid-3">
        <div className="stat stat-sun">
          <span className="stat-label">Badges</span>
          <span className="stat-value small-value">{sum?.newBadges.length ? BADGES[sum.newBadges[0]].name : 'None new'}</span>
          {sum?.newBadges.length > 1 && <span className="stat-note">+{sum.newBadges.length - 1} more</span>}
        </div>
        <div className="stat stat-dark">
          <span className="stat-label">Time bank</span>
          <span className="stat-value small-value">+{formatTime(sess.banked)}</span>
          <span className="stat-note accent">{formatTime(s.timeBank)} saved</span>
        </div>
        <div className="stat stat-green">
          <span className="stat-label">{completed ? 'Next' : 'Tomorrow'}</span>
          <span className="stat-value small-value">Level {nextLevel}</span>
          {levelNote && <span className="stat-note">{levelNote}</span>}
        </div>
      </div>

      {completed ? (
        <div className="stack-10 mt-auto">
          <a className="btn btn-sun btn-block" href={`#/certificate/${plan.id}`}>View my certificate</a>
          <a className="btn btn-primary btn-block" href="#/next">Choose my next challenge</a>
        </div>
      ) : (
        <a className="btn btn-primary btn-block mt-auto" href="#/home">Back to my tree</a>
      )}
    </div>
  );
}
