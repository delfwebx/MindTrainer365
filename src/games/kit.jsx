// Shared helpers for games.
import { useEffect, useRef, useState, useCallback } from 'react';

export const randInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
export const pick = (list) => list[Math.floor(Math.random() * list.length)];
export const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

export function shuffle(list) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// Calls onDone exactly once, however many paths try to finish the game.
export function useFinish(onDone) {
  const done = useRef(false);
  return useCallback((score, meta) => {
    if (done.current) return;
    done.current = true;
    onDone(clamp(Math.round(score), 0, 100), meta);
  }, [onDone]);
}

// A per-game countdown. Calls onExpire when it hits zero. Pauses with `paused`.
export function useCountdown(seconds, onExpire, paused = false) {
  const [left, setLeft] = useState(seconds);
  const expire = useRef(onExpire);
  expire.current = onExpire;
  useEffect(() => {
    if (paused) return undefined;
    if (left <= 0) {
      expire.current();
      return undefined;
    }
    const t = setTimeout(() => setLeft((x) => x - 1), 1000);
    return () => clearTimeout(t);
  }, [left, paused]);
  return left;
}

export function GameFrame({ title, hint, left, total, children, footer }) {
  const pct = total ? Math.max(0, (left / total) * 100) : 0;
  return (
    <div className="game">
      <div className="game-head">
        <div>
          <h2 className="game-title">{title}</h2>
          {hint && <p className="game-hint">{hint}</p>}
        </div>
        {total ? <span className="game-clock" aria-label={`${left} seconds left in this game`}>{left}s</span> : null}
      </div>
      {total ? (
        <div className="game-bar" aria-hidden="true"><div style={{ width: `${pct}%` }} /></div>
      ) : null}
      <div className="game-body">{children}</div>
      {footer}
    </div>
  );
}

export function Feedback({ kind, children }) {
  if (!kind) return <div className="feedback" aria-live="polite" />;
  return <div className={`feedback feedback-${kind}`} aria-live="polite">{children}</div>;
}

export function SkipButton({ onClick, label = 'Skip this game' }) {
  return <button type="button" className="btn btn-ghost btn-small" onClick={onClick}>{label}</button>;
}
