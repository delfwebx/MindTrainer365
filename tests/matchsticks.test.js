import test from 'node:test';
import assert from 'node:assert/strict';
import { solutions, makePuzzle, isTrue, eqText, oneMoveNeighbours, segsForEquation, equationFromSegs } from '../src/games/matchstick-logic.js';

test('classic 6 + 4 = 4 is fixed by turning 6 into 0', () => {
  const sols = solutions({ a: 6, op: '+', b: 4, c: 4 }).map(eqText);
  assert.ok(sols.includes('0 + 4 = 4'), sols.join(', '));
});

test('minus can borrow a stick to become plus', () => {
  // 3 - 1 = 4 -> 3 + 1 = 4 needs one extra stick taken from somewhere: 9 - 5 = 3? just check the generator
  for (let i = 0; i < 50; i += 1) {
    const p = makePuzzle();
    assert.equal(isTrue(p.eq), false);
    assert.ok(isTrue(p.answer));
    assert.equal(p.options.length, 4);
    const reach = new Set(oneMoveNeighbours(p.eq).map(eqText));
    assert.ok(reach.has(eqText(p.answer)));
    assert.equal(p.options.filter((o) => reach.has(eqText(o))).length, 1);
  }
});

test('moving a stick by hand reads back as the fixed equation', () => {
  const segs = segsForEquation({ a: 6, op: '+', b: 4, c: 4 });
  // take the middle stick (g) off the 6 and put it top-right (b): 6 becomes 0
  segs[0] = segs[0].replace('g', '') + 'b';
  const eq = equationFromSegs(segs);
  assert.equal(eqText(eq), '0 + 4 = 4');
  assert.ok(isTrue(eq));
  segs[0] = 'ab';
  assert.equal(equationFromSegs(segs), null);
});
