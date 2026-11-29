// Day keys are local calendar dates in YYYY-MM-DD form.

export function keyFromDate(d) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function dateFromKey(key) {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, m - 1, d, 12, 0, 0);
}

export function addDays(key, n) {
  const d = dateFromKey(key);
  d.setDate(d.getDate() + n);
  return keyFromDate(d);
}

// Whole days from a to b (b - a).
export function diffDays(a, b) {
  return Math.round((dateFromKey(b) - dateFromKey(a)) / 86400000);
}

// "Today", shifted by the testing clock offset.
export function todayKey(offsetDays = 0, now = new Date()) {
  return addDays(keyFromDate(now), offsetDays);
}

export function weekdayShort(key) {
  return ['S', 'M', 'T', 'W', 'T', 'F', 'S'][dateFromKey(key).getDay()];
}

export function prettyDate(key) {
  return dateFromKey(key).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
}
