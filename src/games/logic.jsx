import { useMemo, useState } from 'react';
import { GameFrame, useCountdown, useFinish, shuffle, clamp, Feedback, SkipButton } from './kit.jsx';
import { makePuzzle, eqText } from './matchstick-logic.js';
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

export function Matchsticks({ level, onDone }) {
  const rounds = 3;
  const limit = clamp(100 - level, 60, 100);
  const finish = useFinish(onDone);
  const [round, setRound] = useState(0);
  const [puzzle, setPuzzle] = useState(() => makePuzzle());
  const [right, setRight] = useState(0);
  const [fb, setFb] = useState(null);
  const left = useCountdown(limit, () => finish((right / rounds) * 100));

  function choose(o) {
    if (fb) return;
    const ok = eqText(o) === eqText(puzzle.answer);
    const total = right + (ok ? 1 : 0);
    setRight(total);
    setFb(ok ? { kind: 'good', text: 'Fixed it!' } : { kind: 'bad', text: `One move makes ${eqText(puzzle.answer)}` });
    if (round + 1 >= rounds) setTimeout(() => finish((total / rounds) * 100), 1100);
    else setTimeout(() => { setFb(null); setRound((r) => r + 1); setPuzzle(makePuzzle()); }, 1300);
  }

  return (
    <GameFrame title="Move one matchstick" hint={`Puzzle ${round + 1} of ${rounds} · which true equation can one move make?`} left={left} total={limit}>
      <MatchstickEquation eq={puzzle.eq} />
      <div className="opt-grid">
        {puzzle.options.map((o) => (
          <button key={eqText(o)} type="button" className="opt" onClick={() => choose(o)}>{eqText(o)}</button>
        ))}
      </div>
      <Feedback kind={fb?.kind}>{fb?.text}</Feedback>
    </GameFrame>
  );
}
