// Keeps the player's progress in their Supabase account, and the org forest stats up to date.
import { useSyncExternalStore } from 'react';
import { supabase, siteUrl, friendlyError } from './client.js';
import { getState, setState, subscribe } from '../engine/store.js';
import {
  initialState, activePlan, treeHealth, orchard, planProgress, completedPlans, mindScore, today,
} from '../engine/progress.js';

// ---------- auth status (not saved with progress) ----------

let auth = { status: 'loading', userId: null, email: null, recovery: false, sync: 'idle', syncedAt: null, error: '' };
const authListeners = new Set();
function setAuth(patch) {
  auth = { ...auth, ...patch };
  authListeners.forEach((l) => l());
}
export function useAuth() {
  return useSyncExternalStore((l) => { authListeners.add(l); return () => authListeners.delete(l); }, () => auth, () => auth);
}
export function getAuth() {
  return auth;
}

// ---------- summaries other members can see ----------

function avg(list) {
  return list.length ? list.reduce((a, b) => a + b, 0) / list.length : 0;
}

export function memberSummary(s) {
  const plan = activePlan(s);
  const grown = orchard(s);
  const biggest = grown.reduce((m, t) => Math.max(m, t.scale), 0);
  const growing = plan ? 0.3 + planProgress(s, plan) * 0.5 : 0;
  const first = s.sessions.slice(0, 3).map((x) => x.avg);
  const last = s.sessions.slice(-3).map((x) => x.avg);
  let completion = 0;
  if (plan) {
    const played = s.sessions.filter((x) => x.planId === plan.id).length;
    const health = treeHealth(s, plan);
    const days = played + health.totalMissed;
    completion = days ? Math.round((played / days) * 100) : 100;
  }
  return {
    department: s.user?.department || 'other',
    display_name: s.user?.name || '',
    character: s.user?.character || 'pip',
    health: plan ? treeHealth(s, plan).health : 'thriving',
    tree_scale: Math.max(biggest, growing, 0.3),
    trees: grown.length,
    sessions: s.sessions.length,
    level: s.level,
    score_gain: Math.round(avg(last) - avg(first)),
    completion,
    badges: Object.keys(s.badges || {}).length,
    certificates: completedPlans(s).map((p) => ({ days: p.days, tier: p.tier, completedOn: p.completedOn, id: p.certificateId || null })),
    last_played: s.sessions.length ? s.sessions[s.sessions.length - 1].day : null,
  };
}

function moodAverage(s) {
  const t = today(s);
  const recent = Object.entries(s.moods || {})
    .filter(([day]) => day <= t)
    .sort(([a], [b]) => (a < b ? 1 : -1))
    .slice(0, 14)
    .map(([, v]) => v);
  return recent.length ? Math.round(avg(recent) * 100) / 100 : null;
}

// ---------- pushing changes ----------

let applyingRemote = false;
let pushTimer = null;

async function push() {
  pushTimer = null;
  if (auth.status !== 'signedIn') return;
  const s = getState();
  const uid = auth.userId;
  setAuth({ sync: 'saving' });
  try {
    const { org, ...state } = s;
    const r1 = await supabase.from('progress').upsert({ user_id: uid, state, updated_at: new Date().toISOString() });
    if (r1.error) throw r1.error;
    if (s.user?.department) {
      const u = s.user;
      const r2 = await supabase.from('profiles').upsert({
        id: uid, name: u.name || '', department: u.department, role: u.role || '', character: u.character || 'pip', typing_games: u.typingGames || 'auto',
      });
      if (r2.error) throw r2.error;
      const r3 = await supabase.from('member_stats').upsert({ user_id: uid, ...memberSummary(s) });
      if (r3.error) throw r3.error;
      const r4 = await supabase.from('member_mood').upsert({ user_id: uid, department: u.department, mood_avg: moodAverage(s) });
      if (r4.error) throw r4.error;
    }
    setAuth({ sync: 'saved', syncedAt: new Date(), error: '' });
  } catch (err) {
    setAuth({ sync: 'error', error: friendlyError(err) });
    pushTimer = setTimeout(push, 15000); // try again shortly
  }
}

export function schedulePush(delay = 1200) {
  if (auth.status !== 'signedIn') return;
  clearTimeout(pushTimer);
  pushTimer = setTimeout(push, delay);
}

export async function flushPush() {
  if (pushTimer) {
    clearTimeout(pushTimer);
    await push();
  }
}

subscribe(() => {
  if (!applyingRemote) schedulePush();
});

if (typeof document !== 'undefined') {
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') flushPush();
  });
}

// ---------- loading on sign-in ----------

async function loadOrg(orgId, isAdmin) {
  if (!orgId) return { id: null, name: '', logo: '', joinCode: '', isAdmin: false };
  const { data, error } = await supabase.from('organisations').select('*').eq('id', orgId).maybeSingle();
  if (error || !data) return { id: null, name: '', logo: '', joinCode: '', isAdmin: false };
  return { id: data.id, name: data.name, logo: data.logo || '', joinCode: isAdmin ? data.join_code : '', isAdmin: !!isAdmin };
}

let loadingFor = null;

async function onSignedIn(session) {
  const uid = session.user.id;
  if (loadingFor === uid || (auth.status === 'signedIn' && auth.userId === uid)) return;
  loadingFor = uid;
  const email = (session.user.email || '').toLowerCase();
  setAuth({ status: 'syncing', userId: uid, email });
  try {
    const [{ data: profile }, { data: prog }] = await Promise.all([
      supabase.from('profiles').select('*').eq('id', uid).maybeSingle(),
      supabase.from('progress').select('state').eq('user_id', uid).maybeSingle(),
    ]);
    const local = getState();
    let st;
    if (prog?.state) {
      const cloud = prog.state;
      const localIsSame = local.user?.cloudId === uid || local.user?.email === email;
      st = localIsSame && (local.sessions?.length || 0) > (cloud.sessions?.length || 0) ? local : cloud;
    } else {
      // First sign-in on this account: bring along whatever was played on this device.
      st = local.user || local.sessions.length ? local : initialState();
    }
    st = { ...initialState(), ...st };
    const meta = session.user.user_metadata || {};
    st.user = {
      ...(st.user || {}),
      name: profile?.name || st.user?.name || meta.name || meta.full_name || email.split('@')[0],
      department: profile?.department || st.user?.department || '',
      role: profile?.role ?? st.user?.role ?? '',
      character: profile?.character || st.user?.character || 'pip',
      typingGames: profile?.typing_games || st.user?.typingGames || 'auto',
      email,
      cloudId: uid,
      signedOut: false,
    };
    delete st.user.passHash;
    st.org = await loadOrg(profile?.org_id, profile?.is_admin);
    applyingRemote = true;
    setState(st);
    applyingRemote = false;
    setAuth({ status: 'signedIn', sync: 'idle', error: '' });
    schedulePush(300);
  } catch (err) {
    setAuth({ status: 'signedIn', sync: 'error', error: friendlyError(err) });
  } finally {
    loadingFor = null;
  }
}

export function initCloud() {
  supabase.auth.getSession().then(({ data }) => {
    if (data.session) onSignedIn(data.session);
    else setAuth({ status: 'signedOut' });
    // Tidy the address bar after an email link or social sign-in.
    const url = new URL(window.location.href);
    if (url.searchParams.has('code') || url.searchParams.has('error_description')) {
      if (url.searchParams.get('error_description')) setAuth({ error: url.searchParams.get('error_description') });
      window.history.replaceState(null, '', `${url.pathname}${url.hash || '#/'}`);
    }
  });
  supabase.auth.onAuthStateChange((event, session) => {
    if (event === 'PASSWORD_RECOVERY') setAuth({ recovery: true });
    if (session && (event === 'SIGNED_IN' || event === 'INITIAL_SESSION' || event === 'TOKEN_REFRESHED')) {
      setTimeout(() => onSignedIn(session), 0);
    }
    if (event === 'SIGNED_OUT') setAuth({ status: 'signedOut', userId: null, email: null, sync: 'idle' });
  });
}

// ---------- account actions ----------

export async function signUp({ name, email, password }) {
  const { data, error } = await supabase.auth.signUp({ email, password, options: { data: { name }, emailRedirectTo: siteUrl() } });
  if (error) throw error;
  if (data.user && Array.isArray(data.user.identities) && data.user.identities.length === 0) {
    throw new Error('User already registered');
  }
  // Keep the name for onboarding until the profile is saved.
  setState((s) => ({ ...s, user: { ...(s.user || {}), name, email } }));
  return { needsConfirm: !data.session };
}

export async function logIn({ email, password }) {
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) throw error;
}

export async function socialSignIn(provider) {
  const { error } = await supabase.auth.signInWithOAuth({ provider, options: { redirectTo: siteUrl() } });
  if (error) throw error;
}

export async function sendReset(email) {
  const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: siteUrl() });
  if (error) throw error;
}

export async function setNewPassword(password) {
  const { error } = await supabase.auth.updateUser({ password });
  if (error) throw error;
  setAuth({ recovery: false });
}

export async function signOut() {
  await flushPush();
  await supabase.auth.signOut();
  // Clear this device so the next person starts clean.
  applyingRemote = true;
  setState(initialState());
  applyingRemote = false;
}

// ---------- organisations ----------

async function refreshOrg() {
  const { data: profile } = await supabase.from('profiles').select('org_id,is_admin').eq('id', auth.userId).maybeSingle();
  const org = await loadOrg(profile?.org_id, profile?.is_admin);
  applyingRemote = true;
  setState((s) => ({ ...s, org }));
  applyingRemote = false;
  schedulePush(100);
  return org;
}

async function ensureProfile() {
  await flushPush();
  const s = getState();
  const u = s.user || {};
  const { error } = await supabase.from('profiles').upsert({
    id: auth.userId, name: u.name || '', department: u.department || 'other', role: u.role || '', character: u.character || 'pip', typing_games: u.typingGames || 'auto',
  });
  if (error) throw error;
}

export async function createOrg(name) {
  await ensureProfile();
  const { error } = await supabase.rpc('create_org', { p_name: name });
  if (error) throw error;
  return refreshOrg();
}

export async function joinOrg(code) {
  await ensureProfile();
  const { error } = await supabase.rpc('join_org', { p_code: code });
  if (error) throw error;
  return refreshOrg();
}

export async function leaveOrg() {
  const { error } = await supabase.rpc('leave_org');
  if (error) throw error;
  return refreshOrg();
}

export async function newJoinCode() {
  const { error } = await supabase.rpc('new_join_code');
  if (error) throw error;
  return refreshOrg();
}

export async function updateOrg(patch) {
  const orgId = getState().org?.id;
  if (!orgId) return null;
  const { error } = await supabase.from('organisations').update(patch).eq('id', orgId);
  if (error) throw error;
  return refreshOrg();
}

export async function fetchOrgMembers() {
  const orgId = getState().org?.id;
  if (!orgId) return [];
  const { data, error } = await supabase.from('member_stats').select('*').eq('org_id', orgId);
  if (error) throw error;
  return data || [];
}

export async function fetchMoodByDepartment() {
  const { data, error } = await supabase.rpc('org_mood_by_department');
  if (error) throw error;
  return data || [];
}

export { siteUrl };
