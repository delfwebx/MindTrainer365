import { useEffect, useMemo, useRef, useState } from 'react';
import { GameFrame, useCountdown, useFinish, shuffle, clamp, randInt, SkipButton, Feedback } from './kit.jsx';

const SYMBOLS = ['★', '●', '▲', '■', '◆', '♥', '☀', '☂', '♣', '✿', '☾', '✚'];

export function CardMatch({ level, onDone }) {
  const pairs = clamp(4 + Math.floor((level - 1) / 3), 4, 10);
  const limit = 60 + pairs * 6;
  const finish = useFinish(onDone);
  const deck = useMemo(() => shuffle(SYMBOLS.slice(0, pairs).flatMap((s) => [s, s])), [pairs]);
  const [open, setOpen] = useState([]);
  const [matched, setMatched] = useState([]);
  const [moves, setMoves] = useState(0);
  const lock = useRef(false);

  const found = matched.length / 2;
  const left = useCountdown(limit, () => finish((found / pairs) * 70));

  useEffect(() => {
    if (found === pairs) {
      const ideal = pairs * 1.6;
      setTimeout(() => finish(40 + 60 * Math.min(1, ideal / Math.max(moves, 1))), 400);
    }
  }, [found, pairs, moves, finish]);

  function flip(i) {
    if (lock.current || open.includes(i) || matched.includes(i)) return;
    const next = [...open, i];
    setOpen(next);
    if (next.length === 2) {
      setMoves((m) => m + 1);
      lock.current = true;
      const [a, b] = next;
      if (deck[a] === deck[b]) {
        setMatched((m) => [...m, a, b]);
        setOpen([]);
        lock.current = false;
      } else {
        setTimeout(() => { setOpen([]); lock.current = false; }, 700);
      }
    }
  }

  const cols = pairs > 8 ? 5 : 4;
  return (
    <GameFrame title="Find the matching pairs" hint={`${pairs} pairs · ${moves} moves`} left={left} total={limit}>
      <div className="card-grid" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}>
        {deck.map((sym, i) => {
          const show = open.includes(i) || matched.includes(i);
          const cls = matched.includes(i) ? 'mcard matched' : show ? 'mcard open' : 'mcard';
          return (
            <button key={i} type="button" className={cls} onClick={() => flip(i)} aria-label={show ? `Card ${i + 1}, ${sym}` : `Card ${i + 1}, hidden`}>
              {show ? sym : ''}
            </button>
          );
        })}
      </div>
    </GameFrame>
  );
}

export function SequenceRecall({ level, onDone }) {
  const size = level >= 15 ? 4 : 3;
  const base = clamp(3 + Math.floor((level - 1) / 4), 3, 10);
  const rounds = 3;
  const speed = Math.max(380, 720 - level * 10);
  const finish = useFinish(onDone);
  const [round, setRound] = useState(0);
  const [seq, setSeq] = useState([]);
  const [lit, setLit] = useState(-1);
  const [phase, setPhase] = useState('watch');
  const [input, setInput] = useState([]);
  const [credit, setCredit] = useState(0);
  const [fb, setFb] = useState(null);
  const left = useCountdown(90, () => finish((credit / rounds) * 100), phase === 'watch');

  useEffect(() => {
    if (round >= rounds) return undefined;
    const len = base + round;
    const s = Array.from({ length: len }, () => randInt(0, size * size - 1));
    setSeq(s);
    setInput([]);
    setPhase('watch');
    let i = 0;
    const timers = [];
    s.forEach((cell, idx) => {
      timers.push(setTimeout(() => setLit(cell), 500 + idx * speed));
      timers.push(setTimeout(() => setLit(-1), 500 + idx * speed + speed * 0.7));
      i = idx;
    });
    timers.push(setTimeout(() => setPhase('repeat'), 500 + (i + 1) * speed));
    return () => timers.forEach(clearTimeout);
  }, [round, base, size, speed]);

  function nextRound(gain) {
    const total = credit + gain;
    setCredit(total);
    if (round + 1 >= rounds) finish((total / rounds) * 100);
    else setTimeout(() => { setFb(null); setRound((r) => r + 1); }, 700);
  }

  function tap(cell) {
    if (phase !== 'repeat') return;
    const next = [...input, cell];
    setInput(next);
    setLit(cell);
    setTimeout(() => setLit(-1), 180);
    const pos = next.length - 1;
    if (seq[pos] !== cell) {
      setPhase('done');
      setFb({ kind: 'bad', text: 'Not quite. Next one.' });
      nextRound((pos / seq.length) * 0.5);
    } else if (next.length === seq.length) {
      setPhase('done');
      setFb({ kind: 'good', text: 'Spot on!' });
      nextRound(1);
    }
  }

  return (
    <GameFrame
      title={phase === 'watch' ? 'Watch the order…' : 'Now repeat it'}
      hint={`Round ${Math.min(round + 1, rounds)} of ${rounds} · ${seq.length} steps`}
      left={left}
      total={90}
    >
      <div className="seq-grid" style={{ gridTemplateColumns: `repeat(${size}, minmax(0, 1fr))` }}>
        {Array.from({ length: size * size }, (_, i) => (
          <button key={i} type="button" className={lit === i ? 'seq-cell lit' : 'seq-cell'} onClick={() => tap(i)} aria-label={`Tile ${i + 1}`} disabled={phase !== 'repeat'} />
        ))}
      </div>
      <Feedback kind={fb?.kind}>{fb?.text}</Feedback>
    </GameFrame>
  );
}

export function NumberSpan({ level, onDone }) {
  const digits = clamp(4 + Math.floor((level - 1) / 3), 4, 12);
  const rounds = 3;
  const finish = useFinish(onDone);
  const [round, setRound] = useState(0);
  const [num, setNum] = useState('');
  const [phase, setPhase] = useState('show');
  const [value, setValue] = useState('');
  const [credit, setCredit] = useState(0);
  const [fb, setFb] = useState(null);
  const inputRef = useRef(null);
  const left = useCountdown(80, () => finish((credit / rounds) * 100), phase === 'show');

  useEffect(() => {
    if (round >= rounds) return undefined;
    const n = Array.from({ length: digits }, (_, i) => String(i === 0 ? randInt(1, 9) : randInt(0, 9))).join('');
    setNum(n);
    setValue('');
    setPhase('show');
    const t = setTimeout(() => { setPhase('type'); setTimeout(() => inputRef.current?.focus(), 30); }, 1200 + digits * 350);
    return () => clearTimeout(t);
  }, [round, digits]);

  function submit(e) {
    e.preventDefault();
    if (phase !== 'type') return;
    let gain = 0;
    if (value === num) gain = 1;
    else {
      let same = 0;
      while (same < num.length && value[same] === num[same]) same += 1;
      gain = (same / num.length) * 0.5;
    }
    setFb(gain === 1 ? { kind: 'good', text: 'Perfect recall!' } : { kind: 'bad', text: `It was ${num}` });
    const total = credit + gain;
    setCredit(total);
    setPhase('done');
    if (round + 1 >= rounds) setTimeout(() => finish((total / rounds) * 100), 900);
    else setTimeout(() => { setFb(null); setRound((r) => r + 1); }, 1100);
  }

  return (
    <GameFrame title="Remember the number" hint={`Round ${Math.min(round + 1, rounds)} of ${rounds} · ${digits} digits`} left={left} total={80}>
      <div className="big-number" aria-live="polite">
        {phase === 'show' ? num.replace(/(\d{3})(?=\d)/g, '$1 ') : phase === 'type' ? '• • •' : ''}
      </div>
      <form onSubmit={submit} className="answer-row">
        <label htmlFor="span-input" className="sr-only">Type the number</label>
        <input id="span-input" ref={inputRef} className="answer-input" inputMode="numeric" autoComplete="off" value={value} onChange={(e) => setValue(e.target.value.replace(/\D/g, ''))} disabled={phase !== 'type'} placeholder={phase === 'type' ? 'Type it back' : 'Memorise…'} />
        <button type="submit" className="btn btn-primary" disabled={phase !== 'type'}>Check</button>
      </form>
      <Feedback kind={fb?.kind}>{fb?.text}</Feedback>
      <div className="game-foot"><SkipButton onClick={() => finish((credit / rounds) * 100)} /></div>
    </GameFrame>
  );
}
