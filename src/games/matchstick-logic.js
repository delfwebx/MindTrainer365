// Matchstick equations: "a op b = c" with single digits.
// Digits use seven segments (a top, b top-right, c bottom-right, d bottom, e bottom-left, f top-left, g middle).
// The operator has a horizontal stick (h) and, for "+", a vertical one (v).

export const DIGIT_SEGS = {
  0: 'abcdef', 1: 'bc', 2: 'abdeg', 3: 'abcdg', 4: 'bcfg',
  5: 'acdfg', 6: 'acdefg', 7: 'abc', 8: 'abcdefg', 9: 'abcdfg',
};
const OP_SEGS = { '+': 'hv', '-': 'h' };

const sortSegs = (s) => s.split('').sort().join('');
const DIGIT_BY_SEGS = Object.fromEntries(Object.entries(DIGIT_SEGS).map(([d, s]) => [sortSegs(s), Number(d)]));
const OP_BY_SEGS = { hv: '+', h: '-' };

function symbolsOf(eq) {
  return [String(eq.a), eq.op, String(eq.b), String(eq.c)];
}
function segsOf(sym, isOp) {
  return isOp ? OP_SEGS[sym] : DIGIT_SEGS[sym];
}
export function symFromSegs(segs, isOp) {
  const key = sortSegs(segs);
  if (isOp) return OP_BY_SEGS[key] ?? null;
  const d = DIGIT_BY_SEGS[key];
  return d === undefined ? null : String(d);
}
const ALL = { digit: 'abcdefg', op: 'hv' };

export function isTrue(eq) {
  return eq.op === '+' ? eq.a + eq.b === eq.c : eq.a - eq.b === eq.c;
}

export function eqText(eq) {
  return `${eq.a} ${eq.op === '-' ? '−' : '+'} ${eq.b} = ${eq.c}`;
}

// Every equation reachable by moving exactly one matchstick.
export function oneMoveNeighbours(eq) {
  const syms = symbolsOf(eq);
  const isOp = (i) => i === 1;
  const out = new Map();
  for (let i = 0; i < 4; i += 1) {
    const from = segsOf(syms[i], isOp(i));
    for (const seg of from) {
      const removed = from.replace(seg, '');
      for (let j = 0; j < 4; j += 1) {
        const base = i === j ? removed : segsOf(syms[j], isOp(j));
        const pool = isOp(j) ? ALL.op : ALL.digit;
        for (const add of pool) {
          if (base.includes(add)) continue;
          if (i === j && add === seg) continue;
          const nextSyms = [...syms];
          if (i !== j) {
            const s1 = symFromSegs(removed, isOp(i));
            if (s1 === null) continue;
            nextSyms[i] = s1;
          }
          const s2 = symFromSegs(base + add, isOp(j));
          if (s2 === null) continue;
          nextSyms[j] = s2;
          const n = { a: Number(nextSyms[0]), op: nextSyms[1], b: Number(nextSyms[2]), c: Number(nextSyms[3]) };
          out.set(eqText(n), n);
        }
      }
    }
  }
  return [...out.values()];
}

export function solutions(eq) {
  return oneMoveNeighbours(eq).filter(isTrue);
}

function randomTrue(rand) {
  for (;;) {
    const op = rand() < 0.5 ? '+' : '-';
    const a = Math.floor(rand() * 10);
    const b = Math.floor(rand() * 10);
    const c = op === '+' ? a + b : a - b;
    if (c >= 0 && c <= 9) return { a, op, b, c };
  }
}

// A false equation with at least one one-move fix, plus answer options.
export function makePuzzle(rand = Math.random) {
  for (let tries = 0; tries < 500; tries += 1) {
    const op = rand() < 0.5 ? '+' : '-';
    const eq = { a: Math.floor(rand() * 10), op, b: Math.floor(rand() * 10), c: Math.floor(rand() * 10) };
    if (isTrue(eq)) continue;
    const sols = solutions(eq);
    if (!sols.length) continue;
    const answer = sols[Math.floor(rand() * sols.length)];
    const reachable = new Set(oneMoveNeighbours(eq).map(eqText));
    const distractors = [];
    let guard = 0;
    while (distractors.length < 3 && guard < 200) {
      guard += 1;
      const d = randomTrue(rand);
      const t = eqText(d);
      if (reachable.has(t) || distractors.some((x) => eqText(x) === t) || t === eqText(answer)) continue;
      distractors.push(d);
    }
    if (distractors.length < 3) continue;
    const options = [answer, ...distractors].sort(() => rand() - 0.5);
    return { eq, answer, options };
  }
  return { eq: { a: 6, op: '+', b: 4, c: 4 }, answer: { a: 0, op: '+', b: 4, c: 4 }, options: [] };
}

// For the hands-on version: the sticks lit in each position of "a op b = c".
export function segsForEquation(eq) {
  return [DIGIT_SEGS[eq.a], OP_SEGS[eq.op], DIGIT_SEGS[eq.b], DIGIT_SEGS[eq.c]];
}

// Reads the sticks back as an equation, or null if any position isn't a real digit or sign.
export function equationFromSegs(list) {
  const syms = list.map((segs, i) => symFromSegs(segs, i === 1));
  if (syms.some((x) => x === null)) return null;
  return { a: Number(syms[0]), op: syms[1], b: Number(syms[2]), c: Number(syms[3]) };
}
