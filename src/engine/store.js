// Browser storage for the playable prototype. Phase 2 swaps this for a real backend.

import { useSyncExternalStore } from 'react';
import { initialState, STATE_VERSION } from './progress.js';

const KEY = 'mt365:v1';
let state = load();
const listeners = new Set();

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return initialState();
    const parsed = JSON.parse(raw);
    if (parsed.v !== STATE_VERSION) return initialState();
    return { ...initialState(), ...parsed };
  } catch {
    return initialState();
  }
}

function persist() {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    // Storage full or blocked (private mode). The app keeps working for this visit.
  }
}

export function getState() {
  return state;
}

export function setState(updater) {
  state = typeof updater === 'function' ? updater(state) : updater;
  persist();
  listeners.forEach((l) => l());
}

export function resetAll() {
  setState(initialState());
}

export function subscribe(l) {
  listeners.add(l);
  return () => listeners.delete(l);
}

export function useAppState() {
  return useSyncExternalStore(subscribe, getState, getState);
}
