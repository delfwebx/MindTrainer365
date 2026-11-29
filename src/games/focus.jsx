import { useEffect, useMemo, useRef, useState } from 'react';
import { GameFrame, useCountdown, useFinish, shuffle, pick, clamp, Feedback, SkipButton } from './kit.jsx';

// ---------- Reaction Tap ----------

export function ReactionTap({ level, onDone }) {
  const trials = 5;
  const decoys = level >= 8;
  const finish = useFinish(onDone);
  const [attempt, setAttempt] = useState(0); // bumps to start a new wait
  const [state, setState] = useState('wait'); // wait | go | decoy | early | result
  const [times, setTimes] = useState([]);
  const [msg, setMsg] = useState('Tap the circle the moment it turns green.');
  const goAt = useRef(0);
  const timer = useRef(null);

  const score = (list) => {
    if (!list.length) return 0;
    const avg = list.reduce((a, b) => a + b, 0) / list.length;
    return clamp(100 - ((avg - 260) / 340) * 80, 10, 100);
  };

  useEffect(() => {
    setState('wait');
    const isDecoy = decoys && Math.random() < 0.3;
    timer.current = setTimeout(() => {
      if (isDecoy) {
        setState('decoy');
        timer.current = setTimeout(() => setAttempt((a) => a + 1), 900);
      } else {
        goAt.current = performance.now();
        setState('go');
      }
    }, 1100 + Math.random() * 2200);
    return () => clearTimeout(timer.current);
  }, [attempt, decoys]);

  function record(ms) {
    const list = [...times, ms];
    setTimes(list);
    if (list.length >= trials) setTimeout(() => finish(score(list)), 700);
    else setTimeout(() => setAttempt((a) => a + 1), 800);
  }

  function tap() {
    if (state === 'go') {
      const ms = Math.round(performance.now() - goAt.current);
      setMsg(`${ms} ms`);
      setState('result');
      record(ms);
    } else if (state === 'wait' || state === 'decoy') {
      clearTimeout(timer.current);
      setMsg(state === 'decoy' ? 'That was red! Only tap green.' : 'Too early! Wait for green.');
      setState('early');
      record(650);
    }
  }

  const label = { wait: 'Wait…', go: 'TAP!', decoy: 'Not this one', early: 'Oops', result: 'Nice' }[state];
  return (
    <GameFrame title="Reaction Tap" hint={`Try ${Math.min(times.length + 1, trials)} of ${trials}${decoys ? ' · ignore red' : ''}`}>
      <button type="button" className={`react-pad react-${state}`} onPointerDown={(e) => { e.preventDefault(); tap(); }} onKeyDown={(e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); tap(); } }}>
        {label}
      </button>
      <p className="center small" aria-live="polite">{msg}</p>
    </GameFrame>
  );
}

// ---------- Colour Words (Stroop) ----------

const INKS = [
  { name: 'Green', hex: '#2F7A4C' }, { name: 'Blue', hex: '#2E6FB0' },
  { name: 'Red', hex: '#C2452F' }, { name: 'Purple', hex: '#6B4FB0' },
];

function makeStroop() {
  const word = pick(INKS);
  const ink = Math.random() < 0.75 ? pick(INKS.filter((c) => c.name !== word.name)) : word;
  return { word: word.name, ink };
}

export function ColourWords({ level, onDone }) {
  const limit = 35;
  const target = clamp(14 + Math.floor(level / 2), 14, 30);
  const finish = useFinish(onDone);
  const [q, setQ] = useState(makeStroop);
  const [right, setRight] = useState(0);
  const [wrong, setWrong] = useState(0);
  const [flash, setFlash] = useState(null);
  const left = useCountdown(limit, () => finish((right / target) * 100 - wrong * 4));

  function choose(c) {
    if (c.name === q.ink.name) { setRight((r) => r + 1); setFlash('good'); }
    else { setWrong((w) => w + 1); setFlash('bad'); }
    setQ(makeStroop());
    setTimeout(() => setFlash(null), 200);
  }

  return (
    <GameFrame title="Colour Words" hint={`Tap the INK colour, not the word · ${right} right`} left={left} total={limit}>
      <div className={`big-word stroop ${flash ? `flash-${flash}` : ''}`} style={{ color: q.ink.hex }}>{q.word.toUpperCase()}</div>
      <div className="opt-grid">
        {INKS.map((c) => (
          <button key={c.name} type="button" className="opt" onClick={() => choose(c)}>
            <span className="swatch" style={{ background: c.hex }} aria-hidden="true" />{c.name}
          </button>
        ))}
      </div>
    </GameFrame>
  );
}

// ---------- Number Hunt (Schulte table) ----------

export function NumberHunt({ level, onDone }) {
  const size = level >= 15 ? 5 : level >= 5 ? 4 : 3;
  const total = size * size;
  const limit = total * 4;
  const finish = useFinish(onDone);
  const cells = useMemo(() => shuffle([...Array(total).keys()].map((x) => x + 1)), [total]);
  const [nextN, setNextN] = useState(1);
  const [miss, setMiss] = useState(0);
  const [startAt] = useState(() => Date.now());
  const left = useCountdown(limit, () => finish(((nextN - 1) / total) * 60));

  function tap(v) {
    if (v !== nextN) { setMiss((m) => m + 1); return; }
    if (v === total) {
      const secs = (Date.now() - startAt) / 1000;
      const targetSecs = total * 1.3;
      finish(clamp(100 * Math.min(1, targetSecs / secs) + 10 - miss * 3, 30, 100));
    }
    setNextN(v + 1);
  }

  return (
    <GameFrame title="Number Hunt" hint={`Tap 1 to ${total} in order · next: ${Math.min(nextN, total)}`} left={left} total={limit}>
      <div className="hunt-grid" style={{ gridTemplateColumns: `repeat(${size}, minmax(0, 1fr))` }}>
        {cells.map((v) => (
          <button key={v} type="button" className={v < nextN ? 'hunt-cell done' : 'hunt-cell'} onClick={() => tap(v)}>{v}</button>
        ))}
      </div>
    </GameFrame>
  );
}

// ---------- Box Breathing ----------

const PHASES = ['Breathe in', 'Hold', 'Breathe out', 'Hold'];

export function BoxBreathing({ onDone }) {
  const cycles = 2;
  const finish = useFinish(onDone);
  const [step, setStep] = useState(0);
  const [count, setCount] = useState(4);

  useEffect(() => {
    if (step >= cycles * 4) { finish(100); return undefined; }
    const t = setTimeout(() => {
      if (count > 1) setCount((c) => c - 1);
      else { setCount(4); setStep((s) => s + 1); }
    }, 1000);
    return () => clearTimeout(t);
  }, [step, count, finish]);

  const phase = PHASES[step % 4];
  const grow = phase === 'Breathe in' ? 'in' : phase === 'Breathe out' ? 'out' : step % 4 === 1 ? 'full' : 'empty';
  return (
    <GameFrame title="Box Breathing" hint={`Round ${Math.min(Math.floor(step / 4) + 1, cycles)} of ${cycles} · a short breather`}>
      <div className="breath-wrap">
        <div className={`breath-box breath-${grow}`}><span>{count}</span></div>
        <p className="breath-label" aria-live="polite">{phase}</p>
      </div>
      <div className="game-foot"><SkipButton label="Skip breathing" onClick={() => finish(60)} /></div>
    </GameFrame>
  );
}

// ---------- Gratitude Note ----------

export function GratitudeNote({ onDone }) {
  const finish = useFinish(onDone);
  const [text, setText] = useState('');
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  return (
    <GameFrame title="Gratitude Note" hint="One small thing that went well today. Only you can see this.">
      <label htmlFor="grat" className="sr-only">Your note</label>
      <textarea id="grat" className="type-box" rows={4} value={text} onChange={(e) => setText(e.target.value)} placeholder="Today I'm glad that…" maxLength={280} />
      <div className="answer-row">
        <button type="button" className="btn btn-primary" disabled={words < 3} onClick={() => finish(100, { note: text.trim() })}>Save note</button>
        <SkipButton label="Skip" onClick={() => finish(50)} />
      </div>
    </GameFrame>
  );
}
