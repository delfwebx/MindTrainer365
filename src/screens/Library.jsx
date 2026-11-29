import { useAppState } from '../engine/store.js';
import { SKILLS } from '../engine/config.js';
import { GAMES } from '../engine/catalog.js';
import { mixPercentages } from '../engine/progress.js';
import { TopBar } from '../components/ui.jsx';

export default function Library() {
  const s = useAppState();
  const mix = mixPercentages(s.user);
  const top = new Set(mix.slice(0, 3).map((m) => m.skill));
  const ready = GAMES.filter((g) => g.ready).length;
  return (
    <div className="page">
      <TopBar title="Game library" sub={`${GAMES.length} games in 8 skill areas · ${ready} playable now`} />
      <p className="small muted">Your daily session picks 5 of these, weighted for your department. Tap any playable game to practise it. Practice does not count towards your tree.</p>
      {Object.entries(SKILLS).map(([id, sk]) => (
        <section key={id} className="card stack-10">
          <div className="row gap-10">
            <span className="tile-glyph" style={{ background: sk.color }}>{sk.glyph}</span>
            <div className="grow">
              <strong>{sk.name}</strong>
              <div className="tiny muted">{sk.trains}</div>
            </div>
            {top.has(id) && <span className="chip-tag">In your mix</span>}
          </div>
          <div className="chips">
            {GAMES.filter((g) => g.skill === id).map((g) => (g.ready ? (
              <a key={g.id} className="chip" href={`#/practice/${g.id}`}>{g.name}</a>
            ) : (
              <span key={g.id} className="chip soon" title="Coming soon">{g.name} · soon</span>
            )))}
          </div>
        </section>
      ))}
    </div>
  );
}
