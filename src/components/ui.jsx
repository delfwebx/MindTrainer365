import { Icon } from './art.jsx';

export function TopBar({ back, title, sub, right }) {
  return (
    <div className="topbar">
      {back && (
        <a className="icon-btn" href={`#/${back}`} aria-label="Back"><Icon name="back" size={18} /></a>
      )}
      <div className="topbar-text">
        {title && <h1 className="h-title">{title}</h1>}
        {sub && <span className="muted small">{sub}</span>}
      </div>
      {right}
    </div>
  );
}

export function Stat({ label, value, note, tone }) {
  return (
    <div className={`stat ${tone ? `stat-${tone}` : ''}`}>
      <span className="stat-label">{label}</span>
      <span className="stat-value">{value}</span>
      {note && <span className="stat-note">{note}</span>}
    </div>
  );
}

export function Bar({ pct, color = '#3E8E5E', height = 10 }) {
  return (
    <div className="bar" style={{ height }}>
      <div style={{ width: `${Math.max(0, Math.min(100, pct))}%`, background: color, height }} />
    </div>
  );
}

export function formatTime(secs) {
  const s = Math.max(0, Math.round(secs));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}
