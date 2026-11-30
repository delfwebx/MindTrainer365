import { useEffect, useRef, useState } from 'react';
import { getState, setState } from '../engine/store.js';
import { pickGames, completeSession, doneToday, activePlan, planDayNumber, today } from '../engine/progress.js';
import { SESSION_SECONDS, BANK_DRAW_SECONDS, SKILLS } from '../engine/config.js';
import { gameById } from '../engine/catalog.js';
import { GAME_COMPONENTS } from '../games/index.js';
import { Icon, Character } from '../components/art.jsx';
import { formatTime } from '../components/ui.jsx';
import { go } from '../nav.js';
import { typingEnabled } from '../device.js';

export const lastSummary = { current: null };

const CHEERS = ['Nice pace!', 'Keep it rolling.', 'Your tree is loving this.', 'Halfway there, nearly.', 'Strong work.'];

export default function Session() {
  const s0 = getState();
  const [games] = useState(() => pickGames(s0, undefined, { keyboard: typingEnabled(s0.user) }));
  const [phase, setPhase] = useState(doneToday(s0) ? 'already' : 'intro');
  const [idx, setIdx] = useState(0);
  const [results, setResults] = useState([]);
  const [elapsed, setElapsed] = useState(0);
  const [limit, setLimit] = useState(SESSION_SECONDS);
  const [bankUsed, setBankUsed] = useState(0);
  const [paused, setPaused] = useState(false);
  const [toast, setToast] = useState('');
  const notes = useRef([]);
  const finishing = useRef(false);

  const running = (phase === 'play' || phase === 'between') && !paused;

  useEffect(() => {
    if (!running) return undefined;
    const t = setInterval(() => setElapsed((e) => e + 1), 1000);
    return () => clearInterval(t);
  }, [running]);

  function finish(list, secs, used) {
    if (finishing.current) return;
    finishing.current = true;
    const filled = games.map((id, i) => list[i] || { id, skill: gameById(id).skill, score: 0 });
    let st = getState();
    if (notes.current.length) st = { ...st, notes: [...st.notes, ...notes.current.map((n) => ({ day: today(st), text: n }))] };
    const { state, summary } = completeSession(st, { games: filled, seconds: secs, bankUsed: used });
    lastSummary.current = summary;
    setState(state);
    go('results');
  }

  // Out of time: draw from the time bank first, then end the session.
  useEffect(() => {
    if (!running || elapsed < limit) return;
    const bankLeft = getState().timeBank - bankUsed;
    if (bankLeft > 0) {
      const draw = Math.min(BANK_DRAW_SECONDS, bankLeft);
      setBankUsed((b) => b + draw);
      setLimit((l) => l + draw);
      setToast(`Time bank used: +${draw}s`);
      setTimeout(() => setToast(''), 2500);
    } else {
      finish(results, elapsed, bankUsed);
    }
  }, [elapsed, limit, running]); // eslint-disable-line react-hooks/exhaustive-deps

  function onGameDone(score, meta) {
    const g = gameById(games[idx]);
    if (meta?.note) notes.current.push(meta.note);
    const list = [...results, { id: g.id, skill: g.skill, score }];
    setResults(list);
    if (idx + 1 >= games.length) {
      finish(list, elapsed, bankUsed);
    } else {
      setPhase('between');
      setTimeout(() => { setIdx((i) => i + 1); setPhase('play'); }, 1600);
    }
  }

  function quit() {
    if (window.confirm('Leave this session? Today’s progress will not be saved.')) go('home');
  }

  const remaining = limit - elapsed;
  const plan = activePlan(s0);

  if (phase === 'already') {
    return (
      <div className="page session-page">
        <h1 className="h-title light">You've trained today</h1>
        <p className="soft">One session a day keeps your tree growing. Come back tomorrow, or try any game in practice mode.</p>
        <a className="btn btn-sun btn-block" href="#/results">See today's results</a>
        <a className="btn btn-outline-light btn-block" href="#/games">Practice a game</a>
      </div>
    );
  }

  if (phase === 'intro') {
    return (
      <div className="page session-page">
        <div className="row-between">
          <a className="icon-btn dark" href="#/home" aria-label="Back"><Icon name="back" size={18} color="#FFFFFF" /></a>
          <span className="soft small">Level {s0.level}{s0.timeBank ? ` · ${formatTime(s0.timeBank)} banked` : ''}</span>
        </div>
        <div className="stack-6">
          <span className="eyebrow">DAY {plan ? planDayNumber(s0, plan) : 1}</span>
          <h1 className="h-title light">Today's five</h1>
          <p className="soft small">You have 10 minutes. Finish early with a score of 50 or more to earn bonus points and bank the time you saved.</p>
        </div>
        <ol className="intro-list">
          {games.map((id, i) => {
            const g = gameById(id);
            return (
              <li key={id}>
                <span className="tile-glyph" style={{ background: SKILLS[g.skill].color }}>{SKILLS[g.skill].glyph}</span>
                <span className="grow"><strong>{i + 1}. {g.name}</strong><br /><span className="soft tiny">{g.blurb}</span></span>
              </li>
            );
          })}
        </ol>
        <button type="button" className="btn btn-sun btn-block mt-auto" onClick={() => setPhase('play')}>I'm ready, start the clock</button>
      </div>
    );
  }

  const Game = GAME_COMPONENTS[games[idx]];
  const g = gameById(games[idx]);
  return (
    <div className="page session-page">
      <div className="row-between">
        <button type="button" className="icon-btn dark" onClick={() => setPaused(true)} aria-label="Pause"><Icon name="pause" size={16} color="#FFFFFF" /></button>
        <span className={remaining <= 30 ? 'clock-pill warn' : 'clock-pill'} aria-label={`${remaining} seconds left`}>
          <Icon name="clock" size={16} color="#F2B441" />{formatTime(remaining)}
        </span>
        <span className="soft small">Level {s0.level}</span>
      </div>
      <div className="seg-progress" aria-label={`Game ${idx + 1} of ${games.length}`}>
        {games.map((id, i) => <span key={id} className={i < results.length ? 'done' : i === idx ? 'now' : ''} />)}
      </div>
      {toast && <div className="toast" role="status">{toast}</div>}

      {phase === 'between' ? (
        <div className="between">
          <Character id={s0.user.character} size={72} />
          <p className="h-sub light">{CHEERS[idx % CHEERS.length]}</p>
          <p className="soft">Next up: {gameById(games[idx + 1])?.name}</p>
        </div>
      ) : (
        <>
          <span className="eyebrow">ACTIVITY {idx + 1} OF {games.length} · {SKILLS[g.skill].name.toUpperCase()}</span>
          <div className="game-host">
            <Game key={`${games[idx]}-${idx}`} level={s0.level} onDone={onGameDone} />
          </div>
        </>
      )}

      {paused && (
        <div className="overlay" role="dialog" aria-modal="true" aria-label="Paused">
          <div className="overlay-card">
            <h2 className="h-title">Paused</h2>
            <p className="muted small">The session clock is stopped. Game timers carry on, so jump back in soon.</p>
            <button type="button" className="btn btn-primary btn-block" onClick={() => setPaused(false)}>Resume</button>
            <button type="button" className="btn btn-ghost btn-block" onClick={quit}>Leave session</button>
          </div>
        </div>
      )}
    </div>
  );
}
