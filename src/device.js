// Typing games need a real keyboard. "auto" leaves them out on touch-only devices.
export function deviceHasKeyboard() {
  if (typeof window === 'undefined' || !window.matchMedia) return true;
  return window.matchMedia('(hover: hover) and (pointer: fine)').matches;
}

export function typingEnabled(user) {
  const pref = user?.typingGames || 'auto';
  if (pref === 'on') return true;
  if (pref === 'off') return false;
  return deviceHasKeyboard();
}
