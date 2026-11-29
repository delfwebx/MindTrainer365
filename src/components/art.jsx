import { CHARACTERS } from '../engine/config.js';

// Artwork lives in src/assets/art as SVG files, one per graphic, so it can be swapped by file name.
const ART = import.meta.glob('../assets/art/**/*.svg', { eager: true, query: '?url', import: 'default' });
export function artUrl(path) {
  return ART[`../assets/art/${path}.svg`];
}

const CHALLENGE_ART = { 10: 'tree-30d-sapling', 30: 'tree-30d-sapling', 60: 'tree-60d-grove', 90: 'tree-90d-woodland', 180: 'tree-180d-forest', 365: 'tree-365d-evergreen' };
const STAGE_FILES = ['0-seed', '1-sprout', '2-sapling', '3-young-tree', '4-tree'];

export function Character({ id, size = 48 }) {
  const c = CHARACTERS.find((x) => x.id === id) || CHARACTERS[0];
  return <img className="art-img" src={artUrl(`characters/character-${c.id}`)} width={size} height={size} alt="" />;
}

export function Logo({ size = 36, light = false }) {
  return <img className="art-img" src={artUrl(light ? 'brand/logo-mark-light' : 'brand/logo-mark')} width={size} height={size} alt="" />;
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

/**
 * stage: 0 seed, 1 sprout, 2 sapling, 3 young tree, 4 tree
 * days: when given for a fully grown tree, shows that challenge's tree (bigger for longer challenges)
 * scale: shrinks a fully grown tree for shorter challenges
 */
export function Tree({ stage = 4, health = 'thriving', days, scale = 1, width = 200, height = 170, label }) {
  const file = stage === 4 && days && health === 'thriving'
    ? `trees-by-challenge/${CHALLENGE_ART[days] || CHALLENGE_ART[30]}`
    : `trees/tree-${STAGE_FILES[stage] || STAGE_FILES[4]}-${health}`;
  const size = Math.min(width, height);
  const k = stage === 4 && days === 10 ? 0.75 : 1;
  return (
    <span className={`tree-art tree-${health}`} style={{ width, height }} role="img" aria-label={label || 'Your tree'}>
      <img src={artUrl(file)} width={Math.round(size * k)} height={Math.round(size * k)} alt="" />
    </span>
  );
}

export function MiniTree({ scale = 0.6, health = 'thriving', highlight = false, size = 30 }) {
  const h = Math.round(size * (0.7 + scale * 0.6));
  return (
    <img
      className={`mini-tree mini-${health}${highlight ? ' mini-you' : ''}`}
      src={artUrl(`forest-mini-trees/mini-tree-${highlight ? 'you' : health}`)}
      width={h}
      height={h}
      alt=""
    />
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
