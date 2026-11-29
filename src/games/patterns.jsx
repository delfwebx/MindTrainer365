import { useState } from 'react';
import { GameFrame, useCountdown, useFinish, randInt, pick, shuffle, clamp, Feedback } from './kit.jsx';

function makeSeries(level) {
  const kinds = ['add', 'sub', 'mul'];
  if (level >= 4) kinds.push('alt');
  if (level >= 7) kinds.push('grow', 'square');
  if (level >= 12) kinds.push('fib', 'mulAdd');
  const kind = pick(kinds);
  let terms = [];
  if (kind === 'add') { const s = randInt(1, 20), d = randInt(2, 6 + level); terms = [0, 1, 2, 3, 4, 5].map((i) => s + d * i); }
  if (kind === 'sub') { const d = randInt(2, 5 + level), s = d * 6 + randInt(5, 30); terms = [0, 1, 2, 3, 4, 5].map((i) => s - d * i); }
  if (kind === 'mul') { const s = randInt(1, 5), m = pick([2, 3]); terms = [0, 1, 2, 3, 4, 5].map((i) => s * m ** i); }
  if (kind === 'alt') { const s = randInt(1, 15), a = randInt(2, 9), b = randInt(1, 5); terms = [s]; for (let i = 1; i < 6; i += 1) terms.push(terms[i - 1] + (i % 2 ? a : -b)); }
  if (kind === 'grow') { const s = randInt(1, 10); let d = randInt(1, 3); terms = [s]; for (let i = 1; i < 6; i += 1) { terms.push(terms[i - 1] + d); d += 1; } }
  if (kind === 'square') { const o = randInt(1, 5); terms = [0, 1, 2, 3, 4, 5].map((i) => (i + o) ** 2); }
  if (kind === 'fib') { const a = randInt(1, 5), b = randInt(1, 6); terms = [a, b]; for (let i = 2; i < 6; i += 1) terms.push(terms[i - 1] + terms[i - 2]); }
  if (kind === 'mulAdd') { const s = randInt(1, 4); terms = [s]; for (let i = 1; i < 6; i += 1) terms.push(terms[i - 1] * 2 + 1); }
  const answer = terms[5];
  const opts = new Set([answer]);
  const spread = Math.max(3, Math.round(Math.abs(answer - terms[4]) / 2) || 3);
  while (opts.size < 4) {
    const v = answer + randInt(-spread * 2, spread * 2);
    if (v !== answer) opts.add(v);
  }
  return { shown: terms.slice(0, 5), answer, options: shuffle([...opts]) };
}

export function NextInSeries({ level, onDone }) {
  const rounds = 5;
  const limit = 75;
  const finish = useFinish(onDone);
  const [round, setRound] = useState(0);
  const [q, setQ] = useState(() => makeSeries(level));
  const [right, setRight] = useState(0);
  const [fb, setFb] = useState(null);
  const left = useCountdown(limit, () => finish((right / rounds) * 100));

  function choose(v) {
    if (fb) return;
    const ok = v === q.answer;
    const total = right + (ok ? 1 : 0);
    setRight(total);
    setFb(ok ? { kind: 'good', text: 'Nice spot!' } : { kind: 'bad', text: `It was ${q.answer}` });
    if (round + 1 >= rounds) setTimeout(() => finish((total / rounds) * 100), 900);
    else setTimeout(() => { setFb(null); setRound((r) => r + 1); setQ(makeSeries(level)); }, 1000);
  }

  return (
    <GameFrame title="What comes next?" hint={`Question ${round + 1} of ${rounds}`} left={left} total={limit}>
      <div className="series">
        {q.shown.map((t, i) => <span key={i} className="series-term">{t}</span>)}
        <span className="series-term q">?</span>
      </div>
      <div className="opt-grid">
        {q.options.map((o) => <button key={o} type="button" className="opt" onClick={() => choose(o)}>{o}</button>)}
      </div>
      <Feedback kind={fb?.kind}>{fb?.text}</Feedback>
    </GameFrame>
  );
}

const SHAPES = ['circle', 'square', 'triangle', 'diamond'];
const COLORS = [['#67A9A0', '#86BDB5'], ['#5AA9D6', '#7EC0E4'], ['#E88D74', '#F0A994'], ['#8C8FD6', '#A9ACE4']];

// Shapes follow the redesigned art (game-odd-one-out/*.svg); colour and rotation stay in code.
export function Shape({ shape, color, rotate }) {
  return (
    <svg viewBox="0 0 100 100" width="100%" height="100%" aria-hidden="true">
      <circle cx="50" cy="50" r="43" fill="#F3EBDD" />
      <g style={{ transform: `rotate(${rotate}deg)`, transformOrigin: '50px 50px' }} stroke="#24634A" strokeWidth="3" fill={color}>
        {shape === 'circle' && <circle cx="50" cy="50" r="34" />}
        {shape === 'square' && <rect x="20" y="20" width="60" height="60" rx="8" />}
        {shape === 'triangle' && <path d="M50 17 84 79H16Z" />}
        {shape === 'diamond' && <path d="M50 13 86 50 50 87 14 50Z" />}
        {shape !== 'circle' && <circle cx="50" cy={shape === 'triangle' ? 40 : 32} r="6" fill="#FFFFFF" stroke="none" />}
      </g>
    </svg>
  );
}

function makeOdd(level) {
  const n = level >= 14 ? 5 : level >= 6 ? 4 : 3;
  const shape = pick(SHAPES);
  const [col, near] = pick(COLORS);
  const rot = pick([0, 90, 180]);
  const kinds = ['shape', 'color'];
  if (shape !== 'circle') kinds.push('rotate');
  const kind = pick(kinds);
  const odd = randInt(0, n * n - 1);
  const items = Array.from({ length: n * n }, (_, i) => {
    if (i !== odd) return { shape, color: col, rotate: rot };
    if (kind === 'shape') return { shape: pick(SHAPES.filter((s) => s !== shape)), color: col, rotate: rot };
    if (kind === 'color') return { shape, color: level >= 10 ? near : pick(COLORS.filter((c) => c[0] !== col))[0], rotate: rot };
    return { shape, color: col, rotate: rot + 90 };
  });
  return { n, items, odd };
}

export function OddOneOut({ level, onDone }) {
  const rounds = 6;
  const limit = 60;
  const finish = useFinish(onDone);
  const [round, setRound] = useState(0);
  const [q, setQ] = useState(() => makeOdd(level));
  const [right, setRight] = useState(0);
  const [wrongTaps, setWrongTaps] = useState(0);
  const [fb, setFb] = useState(null);
  const score = (r, w) => (r / rounds) * 100 - w * 5;
  const left = useCountdown(limit, () => finish(score(right, wrongTaps)));

  function tap(i) {
    if (fb) return;
    if (i === q.odd) {
      const total = right + 1;
      setRight(total);
      setFb({ kind: 'good', text: 'Got it!' });
      if (round + 1 >= rounds) setTimeout(() => finish(score(total, wrongTaps) + clamp(left / 3, 0, 10)), 500);
      else setTimeout(() => { setFb(null); setRound((r) => r + 1); setQ(makeOdd(level)); }, 450);
    } else {
      setWrongTaps((w) => w + 1);
    }
  }

  return (
    <GameFrame title="Odd one out" hint={`Round ${round + 1} of ${rounds} · tap the one that's different`} left={left} total={limit}>
      <div className="odd-grid" style={{ gridTemplateColumns: `repeat(${q.n}, minmax(0, 1fr))` }}>
        {q.items.map((it, i) => (
          <button key={`${round}-${i}`} type="button" className="odd-cell" onClick={() => tap(i)} aria-label={`Shape ${i + 1}`}>
            <Shape {...it} />
          </button>
        ))}
      </div>
      <Feedback kind={fb?.kind}>{fb?.text}</Feedback>
    </GameFrame>
  );
}
