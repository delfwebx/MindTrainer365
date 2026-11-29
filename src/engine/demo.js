// Sample colleagues for the forest and organisation views, until real accounts exist.
// Deterministic, so the same organisation always shows the same demo forest.

import { DEPARTMENTS, PLANS } from './config.js';
import { seededRandom, activePlan, treeHealth, orchard, planProgress, mindScore } from './progress.js';

const SIZES = { marketing: 22, finance: 18, hr: 12, it: 26, operations: 30, teaching: 20, sales: 16, other: 10 };

export function demoPeople(orgName = 'Demo') {
  const rand = seededRandom(`org|${orgName}`);
  const people = [];
  let n = 0;
  for (const [dept, size] of Object.entries(SIZES)) {
    for (let i = 0; i < size; i += 1) {
      n += 1;
      const r = rand();
      const health = r < 0.08 ? 'drooping' : r < 0.2 ? 'wilting' : 'thriving';
      const plan = PLANS[Math.min(PLANS.length - 1, Math.floor(rand() * rand() * PLANS.length))];
      const trees = Math.floor(rand() * 3);
      people.push({
        id: `p${n}`,
        name: `Participant ${n}`,
        dept,
        health,
        scale: 0.3 + rand() * 0.7 * plan.treeScale,
        trees,
        sessions: Math.round(5 + rand() * 80),
        gain: Math.round(rand() * 90),
        completion: Math.round(45 + rand() * 50),
        wellbeing: Math.round((3 + rand() * 1.8) * 10) / 10,
      });
    }
  }
  return people;
}

// The player as they appear in the forest: their biggest grown tree, or the one growing now.
export function meInForest(s) {
  const grown = orchard(s);
  const plan = activePlan(s);
  const biggest = grown.reduce((m, t) => Math.max(m, t.scale), 0);
  const growing = plan ? 0.3 + planProgress(s, plan) * 0.5 : 0;
  return {
    id: 'me',
    name: 'You',
    dept: s.user?.department || 'other',
    health: plan ? treeHealth(s, plan).health : 'thriving',
    scale: Math.max(biggest, growing, 0.3),
    trees: grown.length,
    sessions: s.sessions.length,
    gain: Math.max(0, mindScore(s) - 410),
    me: true,
  };
}

export function deptSummary(people) {
  return Object.keys(DEPARTMENTS).map((dept) => {
    const list = people.filter((p) => p.dept === dept);
    if (!list.length) return null;
    const healthy = list.filter((p) => p.health === 'thriving' || p.health === 'revived').length;
    const avg = (k) => Math.round(list.reduce((a, p) => a + (p[k] || 0), 0) / list.length);
    return {
      dept,
      name: DEPARTMENTS[dept].name,
      count: list.length,
      healthyPct: Math.round((healthy / list.length) * 100),
      completion: avg('completion'),
      growth: avg('gain'),
      wellbeing: (list.reduce((a, p) => a + (p.wellbeing || 4), 0) / list.length).toFixed(1),
      people: list,
    };
  }).filter(Boolean);
}
