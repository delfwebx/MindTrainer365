// Shortcuts for testing the 10 to 365-day logic without waiting real days.

import { pickGames, completeSession, doneToday, activePlan } from './progress.js';
import { gameById } from './catalog.js';

export function nextDay(s, n = 1) {
  return { ...s, clockOffset: (s.clockOffset || 0) + n };
}

export function autoPlayToday(s, quality = 'good') {
  if (!activePlan(s) || doneToday(s)) return s;
  const [lo, hi] = quality === 'poor' ? [15, 45] : quality === 'great' ? [88, 100] : [60, 92];
  const games = pickGames(s).map((id) => ({ id, skill: gameById(id).skill, score: lo + Math.random() * (hi - lo) }));
  const seconds = quality === 'great' ? 430 + Math.random() * 60 : 480 + Math.random() * 115;
  return completeSession(s, { games, seconds, bankUsed: 0 }).state;
}

// Plays every remaining day of the current plan (one per day) until it completes.
export function finishPlan(s) {
  let st = s;
  let guard = 0;
  while (activePlan(st) && guard < 400) {
    guard += 1;
    if (doneToday(st)) st = nextDay(st);
    st = autoPlayToday(st);
  }
  return st;
}
