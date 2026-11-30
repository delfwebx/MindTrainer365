import { CHARACTERS } from '../engine/config.js';

// Artwork lives in src/assets/art as SVG files, one per graphic, so it can be swapped by file name.
const ART = import.meta.glob('../assets/art/**/*.svg', { eager: true, query: '?url', import: 'default' });
export function artUrl(path) {
  return ART[`../assets/art/${path}.svg`];
}

const CHALLENGE_ART = { 5: 'tree-10d-seedling', 10: 'tree-10d-seedling', 30: 'tree-30d-sapling', 60: 'tree-60d-grove', 90: 'tree-90d-woodland', 180: 'tree-180d-forest', 365: 'tree-365d-evergreen' };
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
  const k = stage === 4 && days === 5 ? 0.78 : 1; // the 5-day tree is a smaller copy of the 10-day one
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

// Icons come from assets/art/icons. Single-colour icons are drawn as a mask so they take the
// text colour (green when active, grey when not); the flame keeps its own colour.
export function Icon({ name, size = 22, color }) {
  const url = artUrl(`icons/icon-${name}`);
  if (!url) return null;
  if (name === 'flame') return <img className="art-img" src={url} width={size} height={size} alt="" />;
  return (
    <span
      className="icon-mask"
      aria-hidden="true"
      style={{ width: size, height: size, backgroundColor: color || 'currentColor', WebkitMaskImage: `url("${url}")`, maskImage: `url("${url}")` }}
    />
  );
}
