import { useEffect, useMemo, useRef, useState } from 'react';
import { GameFrame, useCountdown, useFinish, shuffle, clamp, Feedback, SkipButton } from './kit.jsx';
import { SYNONYMS, ANAGRAM_WORDS, TYPING_PASSAGES, TRICKY_WORDS, tierForLevel } from './words.js';

// ---------- Synonym Sprint ----------

function makeSynonymRounds(level, n) {
  const tier = tierForLevel(level);
  const pool = SYNONYMS.filter(([, , t]) => t === tier || (tier > 1 && t === tier - 1 && Math.random() < 0.3));
  const chosen = shuffle(pool).slice(0, n);
  return chosen.map(([word, syn]) => {
    const distract = shuffle(SYNONYMS.filter(([w, s]) => s !== syn && w !== word)).slice(0, 3).map(([, s]) => s);
    return { word, answer: syn, options: shuffle([syn, ...distract]) };
  });
}

export function SynonymSprint({ level, onDone }) {
  const n = 8;
  const limit = clamp(70 - Math.floor(level / 2), 45, 70);
  const finish = useFinish(onDone);
  const rounds = useMemo(() => makeSynonymRounds(level, n), [level]);
  const [i, setI] = useState(0);
  const [right, setRight] = useState(0);
  const [fb, setFb] = useState(null);
  const left = useCountdown(limit, () => finish((right / n) * 100));
  const q = rounds[Math.min(i, rounds.length - 1)];

  function choose(o) {
    if (fb) return;
    const ok = o === q.answer;
    const total = right + (ok ? 1 : 0);
    setRight(total);
    setFb(ok ? { kind: 'good', text: 'Yes!' } : { kind: 'bad', text: `${q.word} ≈ ${q.answer}` });
    if (i + 1 >= rounds.length) setTimeout(() => finish((total / n) * 100), 700);
    else setTimeout(() => { setFb(null); setI((x) => x + 1); }, ok ? 350 : 900);
  }

  return (
    <GameFrame title="Synonym Sprint" hint={`Word ${i + 1} of ${rounds.length} · pick the closest meaning`} left={left} total={limit}>
      <div className="big-word">{q.word}</div>
      <div className="opt-grid">
        {q.options.map((o) => <button key={o} type="button" className="opt" onClick={() => choose(o)}>{o}</button>)}
      </div>
      <Feedback kind={fb?.kind}>{fb?.text}</Feedback>
    </GameFrame>
  );
}

// ---------- Anagram Rush ----------

function scramble(word) {
  let s = word;
  for (let k = 0; k < 10 && s === word; k += 1) s = shuffle(word.split('')).join('');
  return s.toUpperCase();
}

export function AnagramRush({ level, onDone }) {
  const n = 4;
  const len = clamp(4 + Math.floor(level / 6), 4, 8);
  const finish = useFinish(onDone);
  const words = useMemo(() => shuffle(ANAGRAM_WORDS[len]).slice(0, n), [len]);
  const scrambled = useMemo(() => words.map(scramble), [words]);
  const [i, setI] = useState(0);
  const [value, setValue] = useState('');
  const [right, setRight] = useState(0);
  const [fb, setFb] = useState(null);
  const ref = useRef(null);
  const left = useCountdown(80, () => finish((right / n) * 100));
  useEffect(() => { ref.current?.focus(); }, [i]);

  function next(ok) {
    const total = right + (ok ? 1 : 0);
    setRight(total);
    setValue('');
    if (i + 1 >= n) setTimeout(() => finish((total / n) * 100), 800);
    else setTimeout(() => { setFb(null); setI((x) => x + 1); }, ok ? 500 : 1000);
  }

  function onChange(e) {
    const v = e.target.value.toLowerCase().replace(/[^a-z]/g, '');
    setValue(v);
    if (v === words[i]) { setFb({ kind: 'good', text: 'Unscrambled!' }); next(true); }
  }

  return (
    <GameFrame title="Anagram Rush" hint={`Word ${i + 1} of ${n} · ${len} letters`} left={left} total={80}>
      <div className="tiles">
        {scrambled[i].split('').map((ch, k) => <span key={k} className="letter-tile">{ch}</span>)}
      </div>
      <div className="answer-row">
        <label htmlFor="ana-input" className="sr-only">Your word</label>
        <input id="ana-input" ref={ref} className="answer-input" autoComplete="off" autoCapitalize="none" spellCheck="false" value={value} onChange={onChange} placeholder="Type the word" disabled={!!fb} />
        <button type="button" className="btn btn-ghost" disabled={!!fb} onClick={() => { setFb({ kind: 'bad', text: `It was ${words[i]}` }); next(false); }}>Pass</button>
      </div>
      <Feedback kind={fb?.kind}>{fb?.text}</Feedback>
    </GameFrame>
  );
}

// ---------- Speed Typing ----------

export function SpeedTyping({ level, onDone }) {
  const finish = useFinish(onDone);
  const passage = useMemo(() => {
    const count = clamp(1 + Math.floor(level / 6), 1, 3);
    return shuffle(TYPING_PASSAGES).slice(0, count).join(' ');
  }, [level]);
  const targetWpm = clamp(25 + level * 0.8, 25, 70);
  const [typed, setTyped] = useState('');
  const [startAt, setStartAt] = useState(null);
  const ref = useRef(null);
  useEffect(() => { ref.current?.focus(); }, []);

  const result = (text) => {
    const secs = startAt ? (Date.now() - startAt) / 1000 : 1;
    let correct = 0;
    for (let k = 0; k < text.length; k += 1) if (text[k] === passage[k]) correct += 1;
    const accuracy = text.length ? correct / Math.max(text.length, 1) : 0;
    const wpm = (correct / 5) / (secs / 60);
    const coverage = Math.min(1, text.length / passage.length);
    return { accuracy, wpm: Math.round(wpm), score: 100 * accuracy * Math.min(1, wpm / targetWpm) * coverage };
  };
  const left = useCountdown(90, () => finish(result(typed).score));

  function onChange(e) {
    const v = e.target.value;
    if (!startAt) setStartAt(Date.now());
    setTyped(v);
    if (v.length >= passage.length) finish(result(v).score);
  }

  const live = result(typed);
  return (
    <GameFrame title="Speed Typing" hint={`Aim for ${Math.round(targetWpm)} words a minute · ${startAt ? live.wpm : 0} wpm · ${Math.round(live.accuracy * 100)}% accurate`} left={left} total={90}>
      <p className="passage" aria-label={passage}>
        {passage.split('').map((ch, k) => {
          let cls = '';
          if (k < typed.length) cls = typed[k] === ch ? 'ok' : 'err';
          else if (k === typed.length) cls = 'cur';
          return <span key={k} className={cls}>{ch}</span>;
        })}
      </p>
      <label htmlFor="type-input" className="sr-only">Type the passage</label>
      <textarea id="type-input" ref={ref} className="type-box" value={typed} onChange={onChange} autoComplete="off" autoCapitalize="off" spellCheck="false" rows={3} placeholder="Start typing…" />
      <div className="game-foot"><SkipButton label="I'm done" onClick={() => finish(result(typed).score)} /></div>
    </GameFrame>
  );
}

// ---------- Accuracy Drill ----------

export function AccuracyDrill({ level, onDone }) {
  const n = 6;
  const tier = tierForLevel(level);
  const finish = useFinish(onDone);
  const words = useMemo(() => shuffle(TRICKY_WORDS[tier]).slice(0, n), [tier]);
  const [i, setI] = useState(0);
  const [value, setValue] = useState('');
  const [right, setRight] = useState(0);
  const [fb, setFb] = useState(null);
  const [peek, setPeek] = useState(true);
  const ref = useRef(null);
  const left = useCountdown(75, () => finish((right / n) * 100));

  useEffect(() => {
    setPeek(true);
    const t = setTimeout(() => { setPeek(false); ref.current?.focus(); }, 1400 + words[i].length * 80);
    return () => clearTimeout(t);
  }, [i, words]);

  function submit(e) {
    e.preventDefault();
    if (peek || fb) return;
    const ok = value.trim() === words[i];
    const total = right + (ok ? 1 : 0);
    setRight(total);
    setFb(ok ? { kind: 'good', text: 'Perfect spelling!' } : { kind: 'bad', text: `Spelt: ${words[i]}` });
    setValue('');
    if (i + 1 >= n) setTimeout(() => finish((total / n) * 100), 900);
    else setTimeout(() => { setFb(null); setI((x) => x + 1); }, ok ? 500 : 1100);
  }

  return (
    <GameFrame title="Accuracy Drill" hint={`Word ${i + 1} of ${n} · look, then type it from memory`} left={left} total={75}>
      <div className="big-word">{peek ? words[i] : '· · ·'}</div>
      <form className="answer-row" onSubmit={submit}>
        <label htmlFor="drill-input" className="sr-only">Type the word</label>
        <input id="drill-input" ref={ref} className="answer-input" autoComplete="off" autoCapitalize="none" spellCheck="false" value={value} onChange={(e) => setValue(e.target.value)} disabled={peek || !!fb} placeholder={peek ? 'Look closely…' : 'Type it exactly'} />
        <button type="submit" className="btn btn-primary" disabled={peek || !!fb}>Check</button>
      </form>
      <Feedback kind={fb?.kind}>{fb?.text}</Feedback>
    </GameFrame>
  );
}

