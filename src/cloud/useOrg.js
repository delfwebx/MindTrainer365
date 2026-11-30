import { useEffect, useState } from 'react';
import { fetchOrgMembers, fetchMoodByDepartment, getAuth, memberSummary } from './sync.js';
import { demoPeople, meInForest } from '../engine/demo.js';

function toPerson(row, myId) {
  return {
    id: row.user_id,
    name: row.display_name || 'A colleague',
    dept: row.department || 'other',
    health: row.health || 'thriving',
    scale: row.tree_scale || 0.3,
    trees: row.trees || 0,
    sessions: row.sessions || 0,
    level: row.level || 1,
    gain: row.score_gain || 0,
    completion: row.completion || 0,
    badges: row.badges || 0,
    certificates: row.certificates || [],
    lastPlayed: row.last_played,
    me: row.user_id === myId,
  };
}

// Real colleagues when the player is in an organisation, sample people otherwise.
export function useOrgPeople(s, { withMood = false } = {}) {
  const orgId = s.org?.id || null;
  const [rows, setRows] = useState(null);
  const [mood, setMood] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    let alive = true;
    if (!orgId) { setRows(null); return undefined; }
    fetchOrgMembers()
      .then((r) => { if (alive) setRows(r); })
      .catch((e) => { if (alive) setError(e.message || 'Could not load your organisation.'); });
    if (withMood) fetchMoodByDepartment().then((m) => { if (alive) setMood(m); }).catch(() => {});
    return () => { alive = false; };
  }, [orgId, withMood]);

  const me = meInForest(s);
  if (!orgId) {
    return { real: false, loading: false, error: '', people: [...demoPeople(s.org?.name || 'Demo'), me], mood: [] };
  }
  const myId = getAuth().userId;
  const mine = { ...toPerson({ user_id: myId, ...memberSummary(s) }, myId), name: s.user?.name || 'You' };
  const people = (rows || []).filter((r) => r.user_id !== myId).map((r) => toPerson(r, myId));
  return { real: true, loading: rows === null && !error, error, people: [...people, mine], mood };
}
