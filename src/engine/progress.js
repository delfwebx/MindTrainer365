// The rules of Mind Trainer 365. Pure functions: state in, new state out.

import { addDays, diffDays, todayKey } from './dates.js';
import {
  SESSION_SECONDS, GAMES_PER_SESSION, MAX_BANK_SECONDS, DAILY_STEP,
  DEPARTMENTS, ROLE_TILTS, planInfo,
} from './config.js';
import { GAMES, readyGamesForSkill } from './catalog.js';

export const STATE_VERSION = 1;

export function initialState() {
  return {
    v: STATE_VERSION,
    user: null,
    org: { name: '', logo: '' },
    clockOffset: 0,
    level: 1,
    timeBank: 0,
    plans: [],
    sessions: [],
    moods: {},
    badges: {},
    notes: [],
  };
}

export function today(s) {
  return todayKey(s.clockOffset || 0);
}

let idCounter = 0;
function uid(prefix) {
  idCounter += 1;
  return `${prefix}_${Date.now().toString(36)}_${idCounter}`;
}

// ---------- plans ----------

export function activePlan(s) {
  return s.plans.find((p) => !p.completedOn && !p.endedOn) || null;
}

export function completedPlans(s) {
  return s.plans.filter((p) => p.completedOn);
}

export function lastCompletedPlan(s) {
  const done = completedPlans(s);
  return done.length ? done[done.length - 1] : null;
}

export function planSessions(s, plan) {
  return plan ? s.sessions.filter((x) => x.planId === plan.id) : [];
}

export function sessionOn(s, day) {
  return s.sessions.find((x) => x.day === day) || null;
}

export function doneToday(s) {
  return !!sessionOn(s, today(s));
}

export function planProgress(s, plan) {
  if (!plan) return 0;
  return Math.min(1, planSessions(s, plan).length / plan.days);
}

// Day number shown to the player: sessions done, plus today if not yet played.
export function planDayNumber(s, plan) {
  if (!plan) return 0;
  const n = planSessions(s, plan).length;
  return Math.min(plan.days, doneToday(s) ? n : n + 1);
}

export function startPlan(s, days, mode = 'continue') {
  const t = today(s);
  const plans = s.plans.map((p) => (!p.completedOn && !p.endedOn ? { ...p, endedOn: t } : p));
  const hadTree = completedPlans(s).length > 0;
  const level = mode === 'fresh' ? 1 : s.level;
  const plan = { id: uid('plan'), days, tier: planInfo(days).tier, startedOn: t, mode, startLevel: level };
  let badges = s.badges;
  if (hadTree && mode === 'continue' && !badges.steady_climber) badges = { ...badges, steady_climber: t };
  return { ...s, plans: [...plans, plan], level, badges };
}

// ---------- tree health ----------

// Walks the plan day by day. Missed days make the tree wilt (1-2 in a row)
// or droop (3+ in a row). Two sessions in a row after a miss revive it.
export function treeHealth(s, plan) {
  const result = { health: 'thriving', totalMissed: 0, consecutiveMissed: 0, missedDays: [], revivedOn: null };
  if (!plan) return result;
  const t = today(s);
  const end = plan.completedOn || plan.endedOn || t;
  const played = new Set(planSessions(s, plan).map((x) => x.day));
  let health = 'thriving';
  let misses = 0;
  let recover = 0;
  for (let d = plan.startedOn; diffDays(d, end) >= 0; d = addDays(d, 1)) {
    if (played.has(d)) {
      misses = 0;
      if (health === 'wilting' || health === 'drooping') {
        recover += 1;
        if (recover >= 2) {
          health = 'revived';
          result.revivedOn = d;
          recover = 0;
        }
      } else if (health === 'revived' && d !== result.revivedOn) {
        health = 'thriving';
      }
    } else if (d !== t) {
      result.totalMissed += 1;
      result.missedDays.push(d);
      misses += 1;
      recover = 0;
      health = misses >= 3 ? 'drooping' : 'wilting';
    }
  }
  result.health = health;
  result.consecutiveMissed = misses;
  return result;
}

export const HEALTH_LABELS = {
  thriving: { name: 'Thriving', note: 'No missed days lately. Keep it up.' },
  wilting: { name: 'Wilting', note: 'You missed a day, so your tree wilted a little. Two days in a row brings it back.' },
  drooping: { name: 'Drooping', note: 'A few days missed. Growth is paused until you come back. Two days in a row revives it.' },
  revived: { name: 'Revived', note: 'Welcome back! Your tree has its colour again.' },
};

// Seed -> sprout -> sapling -> young tree -> full tree.
export function treeStage(progress) {
  if (progress >= 1) return { index: 4, name: 'Tree' };
  if (progress >= 0.66) return { index: 3, name: 'Young tree' };
  if (progress >= 0.33) return { index: 2, name: 'Sapling' };
  if (progress > 0) return { index: 1, name: 'Sprout' };
  return { index: 0, name: 'Seed' };
}

// Last 7 days ending today, for the week strip on Home.
export function weekStrip(s) {
  const t = today(s);
  const plan = activePlan(s);
  const days = [];
  for (let i = 6; i >= 0; i -= 1) {
    const d = addDays(t, -i);
    let status = 'none';
    if (sessionOn(s, d)) status = 'done';
    else if (d === t) status = 'today';
    else if (plan && diffDays(plan.startedOn, d) >= 0) status = 'missed';
    days.push({ day: d, status });
  }
  return days;
}

export function streak(s) {
  const t = today(s);
  let d = sessionOn(s, t) ? t : addDays(t, -1);
  let n = 0;
  while (sessionOn(s, d)) {
    n += 1;
    d = addDays(d, -1);
  }
  return n;
}

// ---------- difficulty and game picking ----------

export function difficulty(level) {
  return Math.pow(1 + DAILY_STEP, Math.max(0, level - 1));
}

export function skillWeights(user) {
  const dept = DEPARTMENTS[user?.department] || DEPARTMENTS.other;
  const w = { ...dept.mix };
  const role = (user?.role || '').toLowerCase();
  for (const tilt of ROLE_TILTS) {
    if (tilt.words.some((word) => role.includes(word))) {
      for (const [k, v] of Object.entries(tilt.skills)) w[k] = (w[k] || 0) + v;
    }
  }
  // Every skill keeps a small chance so nobody gets a one-note diet.
  for (const k of Object.keys(w)) if (w[k] < 3) w[k] = 3;
  return w;
}

export function mixPercentages(user) {
  const w = skillWeights(user);
  const total = Object.values(w).reduce((a, b) => a + b, 0);
  return Object.entries(w)
    .map(([skill, v]) => ({ skill, pct: Math.round((v / total) * 100) }))
    .sort((a, b) => b.pct - a.pct);
}

export function seededRandom(seedText) {
  let h = 2166136261;
  for (let i = 0; i < seedText.length; i += 1) {
    h ^= seedText.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return function rand() {
    h += 0x6d2b79f5;
    let x = h;
    x = Math.imul(x ^ (x >>> 15), x | 1);
    x ^= x + Math.imul(x ^ (x >>> 7), x | 61);
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
}

// Picks five games from five different skills, weighted by department.
// The same day always gives the same five, and yesterday's games are avoided where possible.
export function pickGames(s, day = today(s)) {
  const rand = seededRandom(`${s.user?.email || 'guest'}|${day}`);
  const weights = skillWeights(s.user);
  const available = Object.keys(weights).filter((k) => readyGamesForSkill(k).length > 0);
  const chosenSkills = [];
  const pool = available.map((k) => ({ k, w: weights[k] }));
  while (chosenSkills.length < GAMES_PER_SESSION && pool.length) {
    const total = pool.reduce((a, b) => a + b.w, 0);
    let r = rand() * total;
    let idx = 0;
    for (; idx < pool.length; idx += 1) {
      r -= pool[idx].w;
      if (r <= 0) break;
    }
    idx = Math.min(idx, pool.length - 1);
    chosenSkills.push(pool[idx].k);
    pool.splice(idx, 1);
  }
  const yesterday = sessionOn(s, addDays(day, -1));
  const recent = new Set(yesterday ? yesterday.games.map((g) => g.id) : []);
  const games = chosenSkills.map((skill) => {
    const options = readyGamesForSkill(skill);
    const fresh = options.filter((g) => !recent.has(g.id));
    const list = fresh.length ? fresh : options;
    return list[Math.floor(rand() * list.length)].id;
  });
  // Calm games work best as a breather in the middle, never first.
  const calmIdx = games.findIndex((id) => GAMES.find((g) => g.id === id).skill === 'calm');
  if (calmIdx === 0 && games.length > 2) {
    const [calm] = games.splice(0, 1);
    games.splice(2, 0, calm);
  }
  return games;
}

// ---------- finishing a session ----------

// Finishing early only pays off when the games were actually played well:
// no bonus or banked time below an average of 50, and the bonus scales with the score.
export const BONUS_MIN_AVG = 50;

export function speedBonus(seconds, avg = 100) {
  if (avg < BONUS_MIN_AVG) return 0;
  const saved = Math.max(0, SESSION_SECONDS - seconds);
  return Math.min(200, Math.round(saved * 0.8 * (avg / 100)));
}

export function savedSeconds(seconds, avg = 100) {
  if (avg < BONUS_MIN_AVG) return 0;
  return Math.max(0, SESSION_SECONDS - seconds);
}

export function levelChange(avg) {
  if (avg >= 55) return 1; // on track: about 7% harder tomorrow
  if (avg < 35) return -1; // struggling: ease off a step
  return 0;
}

export function mindScore(s) {
  const recent = s.sessions.slice(-7);
  const avg = recent.length ? recent.reduce((a, b) => a + b.avg, 0) / recent.length : 0;
  return Math.round(400 + s.level * 10 + avg * 3);
}

/**
 * Records a finished session.
 * input: { games: [{id, skill, score}], seconds, bankUsed }
 * returns { state, summary }
 */
export function completeSession(s, input) {
  const t = today(s);
  const plan = activePlan(s);
  if (!plan) throw new Error('No active plan');
  if (sessionOn(s, t)) throw new Error('Already played today');

  const healthBefore = treeHealth(s, plan).health;
  const scores = input.games.map((g) => Math.max(0, Math.min(100, Math.round(g.score))));
  const avg = scores.length ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : 0;
  const seconds = Math.max(1, Math.round(input.seconds));
  const saved = savedSeconds(seconds, avg);
  const bonus = speedBonus(seconds, avg);
  const points = avg * 5 + bonus;
  const delta = levelChange(avg);
  const newLevel = Math.max(1, s.level + delta);
  const timeBank = Math.min(MAX_BANK_SECONDS, Math.max(0, s.timeBank - (input.bankUsed || 0)) + saved);

  const session = {
    id: uid('sess'),
    day: t,
    planId: plan.id,
    dayNumber: planSessions(s, plan).length + 1,
    level: s.level,
    games: input.games.map((g, i) => ({ id: g.id, skill: g.skill, score: scores[i] })),
    seconds,
    avg,
    bonus,
    points,
    banked: saved,
    bankUsed: input.bankUsed || 0,
  };

  let next = { ...s, sessions: [...s.sessions, session], level: newLevel, timeBank };
  const newBadges = [];
  const award = (id) => {
    if (!next.badges[id]) {
      next = { ...next, badges: { ...next.badges, [id]: t } };
      newBadges.push(id);
    }
  };

  award('first_session');
  if (seconds < 480 && avg >= 70) award('speedster');
  if (scores.length === 5 && scores.every((x) => x >= 90)) award('perfect');
  session.games.forEach((g) => {
    if (g.skill === 'vocabulary' && g.score >= 90) award('word_wizard');
    if (g.skill === 'math' && g.score >= 90) award('number_ninja');
  });
  if (streak(next) >= 7) award('week_streak');
  const healthAfter = treeHealth(next, plan).health;
  if (healthAfter === 'revived' && healthBefore !== 'revived') award('comeback');

  let planCompleted = null;
  if (planSessions(next, plan).length >= plan.days) {
    planCompleted = { ...plan, completedOn: t, certificateId: certificateId(plan, next) };
    next = { ...next, plans: next.plans.map((p) => (p.id === plan.id ? planCompleted : p)) };
    award('first_tree');
    if (plan.days >= 90) award('long_haul');
    if (plan.days >= 365) award('evergreen');
    if (completedPlans(next).length >= 3) award('orchard_keeper');
  }

  return {
    state: next,
    summary: { session, levelBefore: s.level, levelAfter: newLevel, delta, newBadges, planCompleted, timeBank, healthAfter },
  };
}

export function certificateId(plan, s) {
  const seed = `${s.user?.email || 'guest'}|${plan.id}`;
  const r = seededRandom(seed);
  const part = () => Math.floor(r() * 10000).toString().padStart(4, '0');
  return `MT-${part()}-${part()}`;
}

// ---------- orchard ----------

export function orchard(s) {
  return completedPlans(s).map((p, i) => {
    const sessions = planSessions(s, p);
    const avg = sessions.length ? Math.round(sessions.reduce((a, b) => a + b.avg, 0) / sessions.length) : 0;
    return { ...p, number: i + 1, scale: planInfo(p.days).treeScale, avg, sessions: sessions.length, missed: treeHealth(s, p).totalMissed };
  });
}

export function totalDaysTrained(s) {
  return s.sessions.length;
}

// Growth per skill: average of the first 3 vs the last 3 scores for that skill.
export function skillGrowth(s) {
  const bySkill = {};
  s.sessions.forEach((x) => x.games.forEach((g) => {
    (bySkill[g.skill] = bySkill[g.skill] || []).push(g.score);
  }));
  return Object.entries(bySkill).map(([skill, list]) => {
    const first = list.slice(0, 3);
    const last = list.slice(-3);
    const a = first.reduce((p, c) => p + c, 0) / first.length;
    const b = last.reduce((p, c) => p + c, 0) / last.length;
    return { skill, plays: list.length, latest: Math.round(b), change: Math.round(b - a) };
  });
}
