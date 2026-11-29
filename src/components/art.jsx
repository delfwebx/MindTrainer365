import { CHARACTERS } from '../engine/config.js';

export function Character({ id, size = 48 }) {
  const c = CHARACTERS.find((x) => x.id === id) || CHARACTERS[0];
  return (
    <svg width={size} height={size} viewBox="0 0 56 56" aria-hidden="true">
      <circle cx="15" cy="14" r="8" fill={c.body} />
      <circle cx="41" cy="14" r="8" fill={c.body} />
      <circle cx="28" cy="30" r="22" fill={c.body} />
      <ellipse cx="28" cy="38" rx="11" ry="8" fill={c.belly} />
      <circle cx="20" cy="27" r="3.2" fill="#1C2420" />
      <circle cx="36" cy="27" r="3.2" fill="#1C2420" />
      <circle cx="21" cy="26" r="1" fill="#FFFFFF" />
      <circle cx="37" cy="26" r="1" fill="#FFFFFF" />
      <path d="M24 37q4 4 8 0" stroke="#1C2420" strokeWidth="2" fill="none" strokeLinecap="round" />
    </svg>
  );
}

export function Logo({ size = 36, light = false }) {
  return (
    <svg width={size} height={size} viewBox="0 0 36 36" aria-hidden="true">
      <circle cx="18" cy="18" r="18" fill={light ? '#F6F4EC' : '#1F4D3A'} />
      <path d="M18 27V16" stroke={light ? '#1F4D3A' : '#F6F4EC'} strokeWidth="2.4" strokeLinecap="round" />
      <path d="M18 18c0-5 3-8 8-8 0 5-3 8-8 8z" fill={light ? '#3E8E5E' : '#7BC48F'} />
      <path d="M18 21c0-4-3-6-7-6 0 4 3 6 7 6z" fill="#F2B441" />
    </svg>
  );
}

export function Brand({ light = false }) {
  return (
    <div className="brand">
      <Logo light={light} />
      <span className="brand-name" style={light ? { color: '#FFFFFF' } : undefined}>Mind Trainer 365</span>
    </div>
  );
}

export function OrgLogo({ org, small = false }) {
  if (!org?.logo) return null;
  return <img className={small ? 'org-logo small' : 'org-logo'} src={org.logo} alt={org.name ? `${org.name} logo` : 'Organisation logo'} />;
}

const PALETTES = {
  thriving: { canopy: '#3E8E5E', side: '#4FA56F', fruit: '#F2B441', trunk: '#7A5A3A' },
  revived: { canopy: '#43A066', side: '#6CC08A', fruit: '#F2B441', trunk: '#7A5A3A' },
  wilting: { canopy: '#8DAE6A', side: '#A3B86E', fruit: '#C2A15F', trunk: '#7A5A3A' },
  drooping: { canopy: '#B08A5A', side: '#C2A15F', fruit: null, trunk: '#6E5236' },
};

/**
 * stage: 0 seed, 1 sprout, 2 sapling, 3 young tree, 4 tree
 * scale: 0.45 (10-day) .. 1 (365-day), only affects the full-size tree
 */
export function Tree({ stage = 4, health = 'thriving', scale = 1, width = 200, height = 170, label }) {
  const p = PALETTES[health] || PALETTES.thriving;
  const droop = health === 'drooping';
  const ground = <ellipse cx="100" cy="156" rx="80" ry="12" fill="#C9B99A" />;
  let body;
  if (stage === 0) {
    body = (
      <g>
        <ellipse cx="100" cy="148" rx="12" ry="8" fill="#7A5A3A" />
        <path d="M100 141c2-4 6-6 10-6" stroke="#4FA56F" strokeWidth="3" fill="none" strokeLinecap="round" opacity={health === 'thriving' ? 1 : 0.4} />
      </g>
    );
  } else if (stage === 1) {
    body = (
      <g>
        <path d="M100 152V118" stroke="#5C8A3E" strokeWidth="4" strokeLinecap="round" />
        <path d={droop ? 'M100 124c-14 2-22 10-24 18 10 0 20-6 24-18z' : 'M100 124c-12-10-24-10-30-6 6 8 18 10 30 6z'} fill={p.side} />
        <path d={droop ? 'M100 120c14 2 22 10 24 18-10 0-20-6-24-18z' : 'M100 118c10-12 22-14 30-10-6 8-18 12-30 10z'} fill={p.canopy} />
      </g>
    );
  } else {
    const s = stage === 2 ? 0.45 : stage === 3 ? 0.7 : Math.max(0.75, scale);
    const trunkTop = 152 - 90 * s;
    const r = 46 * s;
    const cy = trunkTop - r * 0.45;
    const tilt = droop ? 10 : 0;
    body = (
      <g transform={`rotate(${tilt} 100 152)`}>
        <path d={`M100 152V${trunkTop}`} stroke={p.trunk} strokeWidth={Math.max(4, 11 * s)} strokeLinecap="round" />
        {stage >= 3 && <path d={`M100 ${152 - 40 * s}l-${26 * s}-${16 * s}M100 ${152 - 56 * s}l${24 * s}-${18 * s}`} stroke={p.trunk} strokeWidth={Math.max(3, 5 * s)} strokeLinecap="round" />}
        <circle cx="100" cy={cy} r={r} fill={p.canopy} />
        <circle cx={100 - r * 0.75} cy={cy + r * 0.5} r={r * 0.6} fill={p.side} />
        <circle cx={100 + r * 0.72} cy={cy + r * 0.38} r={r * 0.64} fill={p.side} />
        {stage === 4 && p.fruit && (
          <g fill={p.fruit}>
            <circle cx={100 - r * 0.35} cy={cy - r * 0.35} r={Math.max(3, 6 * s)} />
            <circle cx={100 + r * 0.4} cy={cy - r * 0.5} r={Math.max(3, 5 * s)} />
            <circle cx={100 + r * 0.8} cy={cy + r * 0.55} r={Math.max(3, 6 * s)} />
            <circle cx={100 - r * 0.85} cy={cy + r * 0.65} r={Math.max(3, 5 * s)} />
          </g>
        )}
        {droop && (
          <g fill={p.side}>
            <circle cx="140" cy="150" r="4" />
            <circle cx="60" cy="146" r="3" />
          </g>
        )}
      </g>
    );
  }
  return (
    <svg width={width} height={height} viewBox="0 0 200 170" role="img" aria-label={label || 'Your tree'}>
      {ground}
      {body}
      {health === 'revived' && (
        <path d="M40 40l6 6M160 34l-6 6M100 10v8" stroke="#F2B441" strokeWidth="3" strokeLinecap="round" />
      )}
    </svg>
  );
}

export function MiniTree({ scale = 0.6, health = 'thriving', highlight = false, size = 30 }) {
  const p = PALETTES[health] || PALETTES.thriving;
  const r = 4 + scale * 7;
  const top = 40 - (12 + scale * 16);
  return (
    <svg width={size} height={size * 1.33} viewBox="0 0 30 40" aria-hidden="true">
      <rect x="13.8" y={top} width="2.4" height={40 - top} fill={p.trunk} />
      <circle cx="15" cy={top} r={r} fill={p.canopy} stroke={highlight ? '#F2B441' : 'none'} strokeWidth="2.5" />
    </svg>
  );
}

export function Icon({ name, size = 22, color = 'currentColor' }) {
  const common = { width: size, height: size, viewBox: '0 0 22 22', fill: 'none', stroke: color, strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true };
  switch (name) {
    case 'home': return <svg {...common}><path d="M3 10l8-6 8 6v9H3z" /></svg>;
    case 'progress': return <svg {...common}><path d="M4 18V11M9 18V6M14 18v-9M19 18V4" /></svg>;
    case 'games': return <svg {...common}><rect x="3" y="3" width="7" height="7" rx="2" /><rect x="12" y="3" width="7" height="7" rx="2" /><rect x="3" y="12" width="7" height="7" rx="2" /><rect x="12" y="12" width="7" height="7" rx="2" /></svg>;
    case 'forest': return <svg {...common}><path d="M7 19v-4M15 19v-6" /><circle cx="7" cy="10" r="5" /><circle cx="15" cy="8" r="5" /></svg>;
    case 'me': return <svg {...common}><circle cx="11" cy="8" r="4" /><path d="M3 19c1-4 4-6 8-6s7 2 8 6" /></svg>;
    case 'back': return <svg {...common}><path d="M13 4l-7 7 7 7" /></svg>;
    case 'flame': return <svg width={size} height={size} viewBox="0 0 16 16" aria-hidden="true"><path d="M8 1c1 3 4 4 4 8a4 4 0 0 1-8 0c0-2 1-3 2-4 0 2 1 3 2 3 0-3-1-5 0-7z" fill="#E57B5A" /></svg>;
    case 'clock': return <svg {...common}><circle cx="11" cy="12" r="7" /><path d="M11 8v4l2.5 1.5M8 2h6" /></svg>;
    case 'pause': return <svg width={size} height={size} viewBox="0 0 16 16" aria-hidden="true"><rect x="3" y="2" width="3.5" height="12" rx="1" fill={color} /><rect x="9.5" y="2" width="3.5" height="12" rx="1" fill={color} /></svg>;
    case 'close': return <svg {...common}><path d="M5 5l12 12M17 5L5 17" /></svg>;
    case 'print': return <svg {...common}><path d="M6 8V3h10v5M6 16H4V9h14v7h-2" /><rect x="6" y="13" width="10" height="6" /></svg>;
    case 'chart': return <svg {...common}><path d="M3 18l5-6 4 3 7-9" /><path d="M14 6h5v5" /></svg>;
    case 'google': return <svg {...common}><circle cx="11" cy="11" r="8" /><path d="M11 11h7" /></svg>;
    case 'facebook': return <svg {...common}><rect x="3" y="3" width="16" height="16" rx="4" /><path d="M13 7h-1.5A1.5 1.5 0 0 0 10 8.5V19M8 12h5" /></svg>;
    default: return null;
  }
}
