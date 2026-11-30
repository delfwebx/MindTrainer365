import test from 'node:test';
import assert from 'node:assert/strict';
import {
  initialState, startPlan, completeSession, treeHealth, activePlan, pickGames,
  planDayNumber, streak, orchard, speedBonus, today,
} from '../src/engine/progress.js';
import { gameById } from '../src/engine/catalog.js';

const user = { name: 'Test', email: 't@example.com', department: 'marketing', role: 'I write email campaigns', character: 'pip' };

function play(s, avg = 80, seconds = 552) {
  const ids = pickGames(s);
  const games = ids.map((id) => ({ id, skill: gameById(id).skill, score: avg }));
  return completeSession(s, { games, seconds, bankUsed: 0 });
}
const nextDay = (s, n = 1) => ({ ...s, clockOffset: s.clockOffset + n });

test('picks five distinct playable games from different skills, stable per day', () => {
  let s = startPlan({ ...initialState(), user }, 30);
  const a = pickGames(s);
  const b = pickGames(s);
  assert.equal(a.length, 5);
  assert.deepEqual(a, b);
  const skills = a.map((id) => gameById(id).skill);
  assert.equal(new Set(skills).size, 5);
  assert.ok(a.every((id) => gameById(id).ready));
  assert.notEqual(gameById(a[0]).skill, 'calm');
});

test('no typing games without a keyboard, and picks vary across skills', () => {
  let s = startPlan({ ...initialState(), user }, 30);
  const seen = new Set();
  for (let d = 0; d < 40; d += 1) {
    const st = { ...s, clockOffset: d };
    const touch = pickGames(st, undefined, { keyboard: false });
    assert.ok(touch.every((id) => gameById(id).skill !== 'typing'));
    assert.equal(touch.length, 5);
    pickGames(st).forEach((id) => seen.add(gameById(id).skill));
  }
  assert.equal(seen.size, 8); // every skill area turns up over time
});

test('a good session levels up, banks time and gives a speed bonus', () => {
  let s = startPlan({ ...initialState(), user }, 30);
  const { state, summary } = play(s, 80, 552);
  assert.equal(state.level, 2);
  assert.equal(state.timeBank, 48);
  assert.equal(summary.session.bonus, speedBonus(552, 80));
  assert.ok(state.badges.first_session);
  assert.throws(() => play(state));
});

test('a poor session eases difficulty off and earns no speed bonus or banked time', () => {
  let s = startPlan({ ...initialState(), user, level: 5 }, 30);
  const { state, summary } = play(s, 20, 100);
  assert.equal(state.level, 4);
  assert.equal(summary.session.bonus, 0);
  assert.equal(state.timeBank, 0);
});

test('missed days wilt, three droop, two sessions in a row revive', () => {
  let s = startPlan({ ...initialState(), user }, 30);
  s = play(s).state;
  s = nextDay(s, 2); // missed one day
  assert.equal(treeHealth(s, activePlan(s)).health, 'wilting');
  s = nextDay(s, 3); // three more missed in a row
  assert.equal(treeHealth(s, activePlan(s)).health, 'drooping');
  assert.equal(treeHealth(s, activePlan(s)).totalMissed, 4);
  s = play(s).state;
  assert.equal(treeHealth(s, activePlan(s)).health, 'drooping');
  s = nextDay(s);
  const r = play(s);
  assert.equal(treeHealth(r.state, activePlan(r.state)).health, 'revived');
  assert.ok(r.summary.newBadges.includes('comeback'));
  s = nextDay(r.state);
  s = play(s).state;
  assert.equal(treeHealth(s, activePlan(s)).health, 'thriving');
});

test('finishing a 10-day plan plants a tree, then continue keeps the level', () => {
  let s = startPlan({ ...initialState(), user }, 10);
  let summary;
  for (let i = 0; i < 10; i += 1) {
    ({ state: s, summary } = play(s));
    if (i < 9) s = nextDay(s);
  }
  assert.ok(summary.planCompleted);
  assert.equal(activePlan(s), null);
  assert.equal(orchard(s).length, 1);
  assert.ok(s.badges.first_tree);
  assert.equal(streak(s), 10);
  const level = s.level;
  s = nextDay(s);
  const cont = startPlan(s, 30, 'continue');
  assert.equal(cont.level, level);
  assert.ok(cont.badges.steady_climber);
  const fresh = startPlan(s, 30, 'fresh');
  assert.equal(fresh.level, 1);
  assert.equal(planDayNumber(cont, activePlan(cont)), 1);
});

test('today honours the testing clock offset', () => {
  const s = initialState();
  assert.notEqual(today(s), today({ ...s, clockOffset: 1 }));
});

test('a 5-day challenge is the shortest and completes after 5 sessions', () => {
  let s = startPlan({ ...initialState(), user }, 5);
  let summary;
  for (let i = 0; i < 5; i += 1) {
    ({ state: s, summary } = play(s));
    if (i < 4) s = nextDay(s);
  }
  assert.ok(summary.planCompleted);
  assert.equal(summary.planCompleted.tier, 'Sprout');
});
