import { useAppState, setState } from '../engine/store.js';
import {
  activePlan, planProgress, planDayNumber, treeStage, treeHealth, HEALTH_LABELS,
  weekStrip, streak, pickGames, doneToday, mindScore, today, sessionOn,
} from '../engine/progress.js';
import { planInfo, SKILLS } from '../engine/config.js';
import { gameById } from '../engine/catalog.js';
import { weekdayShort } from '../engine/dates.js';
import { Character, Tree, Icon, OrgLogo } from '../components/art.jsx';
import { Stat, formatTime } from '../components/ui.jsx';
import { typingEnabled } from '../device.js';

const MOODS = [
  { v: 1, label: 'Low', color: '#F6F4EC' },
  { v: 2, label: 'Okay', color: '#FBE3AE' },
  { v: 3, label: 'Good', color: '#C9E8D2' },
  { v: 4, label: 'Great', color: '#7BC48F' },
];

function greeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 18) return 'Good afternoon';
  return 'Good evening';
}

export default function Home() {
  const s = useAppState();
  const plan = activePlan(s);
  if (!plan) return null;
  const progress = planProgress(s, plan);
  const stage = treeStage(progress);
  const health = treeHealth(s, plan);
  const strip = weekStrip(s);
  const games = pickGames(s, undefined, { keyboard: typingEnabled(s.user) });
  const played = doneToday(s);
  const t = today(s);
  const mood = s.moods[t];
  const todays = sessionOn(s, t);
  const char = s.user.character;
  const charName = char ? char[0].toUpperCase() + char.slice(1) : '';
  const stages = ['Seed', 'Sprout', 'Sapling', 'Young tree', 'Tree'];

  return (
    <div className="page">
      <div className="home-head">
        <Character id={char} size={48} />
        <div className="grow">
          <span className="small muted">{greeting()}</span>
          <span className="h-name">{s.user.name.split(' ')[0]} &amp; {charName}</span>
        </div>
        <OrgLogo org={s.org} small />
        <span className="pill" aria-label={`${streak(s)} day streak`}><Icon name="flame" size={16} />{streak(s)}</span>
      </div>

      <section className="tree-card">
        <div className="row-between small">
          <strong className="green">{plan.days}-day {planInfo(plan.days).tier} challenge</strong>
          <span className="green-soft">Day {planDayNumber(s, plan)} of {plan.days}</span>
        </div>
        <Tree stage={stage.index} health={health.health} scale={planInfo(plan.days).treeScale} label={`Your tree: ${stage.name}, ${HEALTH_LABELS[health.health].name}`} />
        <div className="stage-track" aria-label={`Stage: ${stage.name}`}>
          {stages.map((name, i) => (
            <span key={name} className="stage-item">
              <span className={i <= stage.index ? 'stage-name on' : 'stage-name'}>{name}</span>
              {i < stages.length - 1 && <span className={i < stage.index ? 'stage-bar on' : 'stage-bar'} />}
            </span>
          ))}
        </div>
      </section>

      <div className="stack-6">
        <div className="week">
          {strip.map((d) => (
            <div key={d.day} className="week-day">
              <span className={`dot dot-${d.status}`}>{d.status === 'done' ? '✓' : d.status === 'missed' ? '×' : d.status === 'today' ? '•' : ''}</span>
              <span className="tiny muted">{weekdayShort(d.day)}</span>
            </div>
          ))}
        </div>
        {health.health !== 'thriving' && <span className={`health-note health-${health.health}`}>{HEALTH_LABELS[health.health].note}</span>}
      </div>

      <section className="card stack-12">
        <div className="row-between">
          <strong>Today's session</strong>
          <span className="tiny muted">5 games · 10 min · Level {s.level}</span>
        </div>
        <div className="game-tiles">
          {games.map((id) => {
            const g = gameById(id);
            const score = todays?.games.find((x) => x.id === id)?.score;
            return (
              <div key={id} className="game-tile">
                <span className="tile-glyph" style={{ background: SKILLS[g.skill].color }}>{SKILLS[g.skill].glyph}</span>
                <span className="tile-name">{g.name}</span>
                {score !== undefined && <span className="tile-score">{score}</span>}
              </div>
            );
          })}
        </div>
        {played ? (
          <div className="done-today">
            <span>Done for today. Your tree will be waiting tomorrow.</span>
            <a className="btn btn-outline btn-small" href="#/results">See results</a>
          </div>
        ) : (
          <a className="btn btn-primary btn-block" href="#/session">Start today's session</a>
        )}
      </section>

      <div className="grid-3">
        <Stat label="Mind score" value={mindScore(s)} />
        <Stat label="Level" value={s.level} />
        <Stat label="Time bank" value={formatTime(s.timeBank)} />
      </div>

      <section className="card row-between">
        <span className="small">How are you feeling today?</span>
        <div className="moods" role="radiogroup" aria-label="Mood">
          {MOODS.map((m) => (
            <button
              key={m.v}
              type="button"
              role="radio"
              aria-checked={mood === m.v}
              aria-label={m.label}
              title={m.label}
              className={mood === m.v ? 'mood on' : 'mood'}
              style={{ background: m.color }}
              onClick={() => setState((st) => ({ ...st, moods: { ...st.moods, [t]: m.v } }))}
            />
          ))}
        </div>
      </section>
    </div>
  );
}
