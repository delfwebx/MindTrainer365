import { useEffect, useRef, useState } from 'react';
import { GameFrame, useCountdown, useFinish, randInt, pick, clamp, Feedback, SkipButton } from './kit.jsx';
import { difficulty } from '../engine/progress.js';

function makeSum(level) {
  const f = difficulty(level);
  const max = Math.round(10 * f + level);
  const ops = ['+', '-'];
  if (level >= 4) ops.push('×');
  if (level >= 8) ops.push('÷');
  const op = pick(ops);
  if (op === '+') { const a = randInt(2, max), b = randInt(2, max); return { text: `${a} + ${b}`, answer: a + b }; }
  if (op === '-') { const a = randInt(3, max), b = randInt(1, a); return { text: `${a} − ${b}`, answer: a - b }; }
  const tmax = clamp(Math.round(5 + level / 2), 5, 20);
  const a = randInt(2, tmax), b = randInt(2, clamp(Math.round(9 + level / 4), 9, 15));
  if (op === '×') return { text: `${a} × ${b}`, answer: a * b };
  return { text: `${a * b} ÷ ${a}`, answer: b };
}

export function SpeedSums({ level, onDone }) {
  const target = clamp(8 + Math.floor(level / 3), 8, 20);
  const finish = useFinish(onDone);
  const [q, setQ] = useState(() => makeSum(level));
  const [value, setValue] = useState('');
  const [right, setRight] = useState(0);
  const [wrong, setWrong] = useState(0);
  const [flash, setFlash] = useState(null);
  const ref = useRef(null);
  const score = () => (right / target) * 100 - wrong * 3;
  const left = useCountdown(45, () => finish(score()));

  useEffect(() => { ref.current?.focus(); }, [q]);

  function check(v) {
    const n = Number(v);
    if (v === '' || Number.isNaN(n)) return;
    if (n === q.answer) {
      setRight((r) => r + 1);
      setFlash('good');
    } else {
      setWrong((w) => w + 1);
      setFlash('bad');
    }
    setValue('');
    setQ(makeSum(level));
    setTimeout(() => setFlash(null), 250);
  }

  function onChange(e) {
    const v = e.target.value.replace(/[^\d-]/g, '');
    setValue(v);
    if (v.length >= String(q.answer).length && Number(v) === q.answer) check(v);
  }

  return (
    <GameFrame title="Speed Sums" hint={`${right} right · aim for ${target}`} left={left} total={45}>
      <div className={`big-number ${flash ? `flash-${flash}` : ''}`}>{q.text} = ?</div>
      <form className="answer-row" onSubmit={(e) => { e.preventDefault(); check(value); }}>
        <label htmlFor="sum-input" className="sr-only">Your answer</label>
        <input id="sum-input" ref={ref} className="answer-input" inputMode="numeric" autoComplete="off" value={value} onChange={onChange} placeholder="Answer" />
        <button type="submit" className="btn btn-primary">Enter</button>
      </form>
      <p className="small muted center">Correct answers go through on their own. Press Enter to submit a guess.</p>
    </GameFrame>
  );
}

function makeChain(level) {
  const steps = clamp(3 + Math.floor(level / 5), 3, 9);
  let value = randInt(2, 12 + level);
  const start = value;
  const list = [];
  for (let i = 0; i < steps; i += 1) {
    const choices = ['+', '-', '×2'];
    if (level >= 6) choices.push('×3');
    if (value % 2 === 0) choices.push('÷2');
    const op = pick(choices);
    if (op === '+') { const n = randInt(2, 9 + Math.floor(level / 2)); value += n; list.push(`+ ${n}`); }
    else if (op === '-') { const n = randInt(1, Math.max(1, Math.min(value - 1, 9 + Math.floor(level / 2)))); value -= n; list.push(`− ${n}`); }
    else if (op === '×2') { value *= 2; list.push('× 2'); }
    else if (op === '×3') { value *= 3; list.push('× 3'); }
    else { value /= 2; list.push('÷ 2'); }
  }
  return { start, list, answer: value };
}

export function NumberChains({ level, onDone }) {
  const rounds = 3;
  const finish = useFinish(onDone);
  const [round, setRound] = useState(0);
  const [chain, setChain] = useState(() => makeChain(level));
  const [shown, setShown] = useState(-1);
  const [value, setValue] = useState('');
  const [right, setRight] = useState(0);
  const [fb, setFb] = useState(null);
  const ref = useRef(null);
  const stepMs = Math.max(900, 1700 - level * 20);
  const typing = shown >= chain.list.length;
  const left = useCountdown(90, () => finish((right / rounds) * 100), !typing);

  useEffect(() => {
    setShown(-1);
    const timers = chain.list.map((_, i) => setTimeout(() => setShown(i), 900 + i * stepMs));
    timers.push(setTimeout(() => { setShown(chain.list.length); setTimeout(() => ref.current?.focus(), 30); }, 900 + chain.list.length * stepMs));
    return () => timers.forEach(clearTimeout);
  }, [chain, stepMs]);

  function submit(e) {
    e.preventDefault();
    if (!typing || value === '') return;
    const ok = Number(value) === chain.answer;
    const total = right + (ok ? 1 : 0);
    setRight(total);
    setFb(ok ? { kind: 'good', text: 'Correct!' } : { kind: 'bad', text: `The answer was ${chain.answer}` });
    setValue('');
    if (round + 1 >= rounds) setTimeout(() => finish((total / rounds) * 100), 900);
    else setTimeout(() => { setFb(null); setRound((r) => r + 1); setChain(makeChain(level)); }, 1100);
  }

  return (
    <GameFrame title="Follow the chain" hint={`Round ${round + 1} of ${rounds} · keep a running total in your head`} left={left} total={90}>
      <div className="big-number">
        {shown < 0 ? `Start with ${chain.start}` : typing ? 'What do you have?' : chain.list[shown]}
      </div>
      <div className="chain-dots" aria-hidden="true">
        {chain.list.map((_, i) => <span key={i} className={i <= shown ? 'on' : ''} />)}
      </div>
      <form className="answer-row" onSubmit={submit}>
        <label htmlFor="chain-input" className="sr-only">Your answer</label>
        <input id="chain-input" ref={ref} className="answer-input" inputMode="numeric" autoComplete="off" value={value} onChange={(e) => setValue(e.target.value.replace(/[^\d-]/g, ''))} disabled={!typing} placeholder="Answer" />
        <button type="submit" className="btn btn-primary" disabled={!typing}>Check</button>
      </form>
      <Feedback kind={fb?.kind}>{fb?.text}</Feedback>
      <div className="game-foot"><SkipButton onClick={() => finish((right / rounds) * 100)} /></div>
    </GameFrame>
  );
}
