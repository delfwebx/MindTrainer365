import { useMemo, useState } from 'react';
import { GameFrame, useCountdown, useFinish, shuffle, clamp, Feedback, SkipButton } from './kit.jsx';
import { makePuzzle, eqText, isTrue, segsForEquation, equationFromSegs } from './matchstick-logic.js';
import { artUrl } from '../components/art.jsx';

// ---------- Mini Sudoku (4x4) ----------

function makeSudoku(blanks) {
  let g = [[1, 2, 3, 4], [3, 4, 1, 2], [2, 1, 4, 3], [4, 3, 2, 1]];
  const perm = shuffle([1, 2, 3, 4]);
  g = g.map((r) => r.map((v) => perm[v - 1]));
  if (Math.random() < 0.5) [g[0], g[1]] = [g[1], g[0]];
  if (Math.random() < 0.5) [g[2], g[3]] = [g[3], g[2]];
  if (Math.random() < 0.5) g = [g[2], g[3], g[0], g[1]];
  if (Math.random() < 0.5) g = g[0].map((_, c) => g.map((r) => r[c]));
  if (Math.random() < 0.5) g = g.map((r) => [r[1], r[0], r[2], r[3]]);
  const cells = shuffle([...Array(16).keys()]).slice(0, blanks);
  const puzzle = g.map((r, ri) => r.map((v, ci) => (cells.includes(ri * 4 + ci) ? 0 : v)));
  return puzzle;
}

function valid(grid) {
  const ok = (vals) => [1, 2, 3, 4].every((n) => vals.includes(n));
  for (let i = 0; i < 4; i += 1) {
    if (!ok(grid[i])) return false;
    if (!ok(grid.map((r) => r[i]))) return false;
  }
  for (const [r0, c0] of [[0, 0], [0, 2], [2, 0], [2, 2]]) {
    if (!ok([grid[r0][c0], grid[r0][c0 + 1], grid[r0 + 1][c0], grid[r0 + 1][c0 + 1]])) return false;
  }
  return true;
}

function conflicts(grid, r, c) {
  const v = grid[r][c];
  if (!v) return false;
  for (let i = 0; i < 4; i += 1) {
    if (i !== c && grid[r][i] === v) return true;
    if (i !== r && grid[i][c] === v) return true;
  }
  const r0 = r - (r % 2), c0 = c - (c % 2);
  for (let i = r0; i < r0 + 2; i += 1) for (let j = c0; j < c0 + 2; j += 1) if ((i !== r || j !== c) && grid[i][j] === v) return true;
  return false;
}

export function MiniSudoku({ level, onDone }) {
  const blanks = clamp(5 + Math.floor(level / 2), 5, 12);
  const limit = 120;
  const finish = useFinish(onDone);
  const start = useMemo(() => makeSudoku(blanks), [blanks]);
  const [grid, setGrid] = useState(start.map((r) => [...r]));
  const [sel, setSel] = useState(() => {
    for (let r = 0; r < 4; r += 1) for (let c = 0; c < 4; c += 1) if (!start[r][c]) return [r, c];
    return [0, 0];
  });
  const [fb, setFb] = useState(null);

  const filledCorrectly = () => {
    let good = 0;
    for (let r = 0; r < 4; r += 1) for (let c = 0; c < 4; c += 1) if (!start[r][c] && grid[r][c] && !conflicts(grid, r, c)) good += 1;
    return good / blanks;
  };
  const left = useCountdown(limit, () => finish(filledCorrectly() * 60));

  function put(n) {
    const [r, c] = sel;
    if (start[r][c]) return;
    const g = grid.map((row) => [...row]);
    g[r][c] = n;
    setGrid(g);
    const full = g.every((row) => row.every((v) => v));
    if (full && valid(g)) {
      setFb({ kind: 'good', text: 'Solved!' });
      setTimeout(() => finish(60 + 40 * (left / limit) + 10), 600);
    } else if (full) {
      setFb({ kind: 'bad', text: 'Something clashes. Red cells repeat a number.' });
    }
  }

  return (
    <GameFrame title="Mini Sudoku" hint="Each row, column and 2×2 box needs 1, 2, 3 and 4" left={left} total={limit}>
      <div className="sudoku" role="grid" aria-label="Sudoku grid">
        {grid.map((row, r) => row.map((v, c) => {
          const given = !!start[r][c];
          const isSel = sel[0] === r && sel[1] === c;
          const bad = !given && conflicts(grid, r, c);
          const cls = ['sd-cell', given && 'given', isSel && 'sel', bad && 'bad', c === 1 && 'br', r === 1 && 'bb'].filter(Boolean).join(' ');
          return (
            <button key={`${r}${c}`} type="button" className={cls} onClick={() => setSel([r, c])} aria-label={`Row ${r + 1} column ${c + 1}, ${v || 'empty'}`}>
              {v || ''}
            </button>
          );
        }))}
      </div>
      <div className="numpad">
        {[1, 2, 3, 4].map((n) => <button key={n} type="button" className="btn btn-soft" onClick={() => put(n)}>{n}</button>)}
        <button type="button" className="btn btn-ghost" onClick={() => put(0)}>Clear</button>
      </div>
      <Feedback kind={fb?.kind}>{fb?.text}</Feedback>
      <div className="game-foot"><SkipButton onClick={() => finish(filledCorrectly() * 60)} /></div>
    </GameFrame>
  );
}

// ---------- Matchstick puzzles ----------

// Matchstick art lives in assets/art/game-matchsticks (one SVG per digit and sign).
export function Digit({ d }) {
  return <img src={artUrl(`game-matchsticks/digit-${d}`)} width="62" height="74" alt="" />;
}

export function Op({ op }) {
  return <img src={artUrl(op === '+' ? 'game-matchsticks/op-plus' : 'game-matchsticks/op-minus')} width="38" height="54" alt="" />;
}

export function Equals() {
  return <img src={artUrl('game-matchsticks/equals')} width="38" height="54" alt="" />;
}

export function MatchstickEquation({ eq }) {
  return (
    <div className="matchsticks" role="img" aria-label={`Matchstick equation: ${eqText(eq)}`}>
      <Digit d={eq.a} /><Op op={eq.op} /><Digit d={eq.b} /><Equals /><Digit d={eq.c} />
    </div>
  );
}

// Stick shapes match the matchstick art (assets/art/game-matchsticks). Digits use a 71 x 84 box,
// signs a 51 x 84 box; positions are laid side by side in one SVG so every stick can be tapped.
const DIGIT_POLYS = {
  a: '20,18 26,12 49,12 55,18 49,24 26,24', g: '20,48 26,42 49,42 55,48 49,54 26,54', d: '20,78 26,72 49,72 55,78 49,84 26,84',
  f: '14,22 20,28 20,42 14,48 8,42 8,28', b: '61,22 67,28 67,42 61,48 55,42 55,28',
  e: '14,52 20,58 20,72 14,78 8,72 8,58', c: '61,52 67,58 67,72 61,78 55,72 55,58',
};
const OP_POLYS = { h: '20,48 26,42 49,42 55,48 49,54 26,54', v: '37.5,30 43.5,36 43.5,60 37.5,66 31.5,60 31.5,36' };
const EQ_POLYS = ['20,38 26,32 49,32 55,38 49,44 26,44', '20,58 26,52 49,52 55,58 49,64 26,64'];
const LIT = { fill: '#E39A51', stroke: '#A85F2D' };
const GHOST = { fill: '#E9E5DB', stroke: '#CFC8B9' };
const NAMES = { a: 'top', b: 'upper right', c: 'lower right', d: 'bottom', e: 'lower left', f: 'upper left', g: 'middle', h: 'across', v: 'upright' };
// x offset of each position: digit, sign, digit, equals, digit
const SLOTS = [{ x: -2, digit: true }, { x: 59, digit: false }, { x: 108, digit: true }, { x: 169, digit: false, fixed: true }, { x: 218, digit: true }];

function StickBoard({ segs, held, flash, onTap }) {
  const positions = [segs[0], segs[1], segs[2], null, segs[3]];
  const posIndex = [0, 1, 2, null, 3];
  return (
    <svg className="stick-board" viewBox="0 6 290 84" role="group" aria-label="Matchstick equation. Tap a stick to pick it up, then tap an empty spot to place it.">
      {SLOTS.map((slot, k) => {
        if (slot.fixed) {
          return (
            <g key={k} transform={`translate(${slot.x - 12} 0)`}>
              {EQ_POLYS.map((pts) => <polygon key={pts} points={pts} fill="#B9B2A3" stroke="#8C8577" strokeWidth="1.2" />)}
            </g>
          );
        }
        const i = posIndex[k];
        const polys = slot.digit ? DIGIT_POLYS : OP_POLYS;
        const lit = positions[k];
        return (
          <g key={k} transform={`translate(${slot.x - (slot.digit ? 2 : 12)} 0)`}>
            {Object.entries(polys).map(([seg, pts]) => {
              const on = lit.includes(seg);
              const isHeldSpot = held && held.i === i && held.seg === seg;
              const style = on ? LIT : GHOST;
              const label = `${on ? 'Stick' : 'Empty spot'}: ${NAMES[seg]} of ${i === 1 ? 'the sign' : `number ${i < 1 ? 1 : i === 2 ? 2 : 3}`}`;
              return (
                <g
                  key={seg}
                  className={`stick ${on ? 'on' : 'off'}${isHeldSpot ? ' held-from' : ''}${held && !on ? ' can-drop' : ''}${flash ? ` flash-${flash}` : ''}`}
                  role="button"
                  tabIndex={0}
                  aria-label={label}
                  onClick={() => onTap(i, seg, on)}
                  onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onTap(i, seg, on); } }}
                >
                  <polygon points={pts} fill={style.fill} stroke={isHeldSpot ? '#E39A51' : style.stroke} strokeWidth={isHeldSpot ? 2 : 1.2} strokeDasharray={isHeldSpot ? '3 2' : undefined} />
                  <polygon points={pts} fill="transparent" stroke="transparent" strokeWidth="14" className="stick-hit" />
                </g>
              );
            })}
          </g>
        );
      })}
    </svg>
  );
}

export function Matchsticks({ level, onDone }) {
  const rounds = 3;
  const tries = 3;
  const limit = clamp(120 - level, 75, 120);
  const finish = useFinish(onDone);
  const [round, setRound] = useState(0);
  const [puzzle, setPuzzle] = useState(() => makePuzzle());
  const [segs, setSegs] = useState(() => segsForEquation(puzzle.eq));
  const [held, setHeld] = useState(null);
  const [attempt, setAttempt] = useState(1);
  const [credit, setCredit] = useState(0);
  const [fb, setFb] = useState(null);
  const [flash, setFlash] = useState(null);
  const left = useCountdown(limit, () => finish((credit / rounds) * 100));

  function nextPuzzle(total) {
    if (round + 1 >= rounds) { setTimeout(() => finish((total / rounds) * 100), 1100); return; }
    setTimeout(() => {
      const p = makePuzzle();
      setPuzzle(p); setSegs(segsForEquation(p.eq)); setHeld(null); setAttempt(1); setFb(null); setFlash(null); setRound((r) => r + 1);
    }, 1300);
  }

  function reset() {
    setSegs(segsForEquation(puzzle.eq)); setHeld(null); setFlash(null);
  }

  function onTap(i, seg, on) {
    if (fb?.kind === 'good' || fb?.lock) return;
    if (!held) {
      if (!on) { setFb({ kind: 'hint', text: 'Pick up a lit stick first.' }); return; }
      const next = [...segs];
      next[i] = next[i].replace(seg, '');
      setSegs(next); setHeld({ i, seg }); setFb(null);
      return;
    }
    if (held.i === i && held.seg === seg) { reset(); return; } // put it back
    if (on) { setFb({ kind: 'hint', text: 'Tap an empty spot to place the stick.' }); return; }
    const next = [...segs];
    next[i] = next[i] + seg;
    setSegs(next); setHeld(null);
    const eq = equationFromSegs(next);
    if (eq && isTrue(eq)) {
      const gain = attempt === 1 ? 1 : attempt === 2 ? 0.6 : 0.3;
      const total = credit + gain;
      setCredit(total); setFlash('good');
      setFb({ kind: 'good', text: `${eqText(eq)} is true!` });
      nextPuzzle(total);
    } else if (attempt >= tries) {
      setFlash('bad');
      setFb({ kind: 'bad', text: `Out of tries. One answer: ${eqText(puzzle.answer)}`, lock: true });
      nextPuzzle(credit);
    } else {
      setFlash('bad');
      setFb({ kind: 'bad', text: eq ? `${eqText(eq)} isn't true. Try again.` : 'That doesn\u2019t make a real number. Try again.', lock: true });
      setTimeout(() => { reset(); setAttempt((a) => a + 1); setFb(null); }, 1100);
    }
  }

  return (
    <GameFrame title="Move one matchstick" hint={`Puzzle ${round + 1} of ${rounds} · try ${attempt} of ${tries} · make the equation true`} left={left} total={limit}>
      <div className="matchsticks">
        <StickBoard segs={segs} held={held} flash={flash} onTap={onTap} />
      </div>
      <p className="small center muted">{held ? 'Now tap an empty spot to place it (or tap where it came from to put it back).' : 'Tap a lit stick to pick it up.'}</p>
      <Feedback kind={fb?.kind === 'hint' ? 'bad' : fb?.kind}>{fb?.text}</Feedback>
      <div className="game-foot"><button type="button" className="btn btn-ghost btn-small" onClick={reset} disabled={!held}>Put it back</button></div>
    </GameFrame>
  );
}
