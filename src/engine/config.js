// Static configuration: skills, departments, plan tiers, characters, badges.

export const SESSION_SECONDS = 600; // 10 minutes
export const GAMES_PER_SESSION = 5;
export const MAX_BANK_SECONDS = 300; // time bank cap
export const BANK_DRAW_SECONDS = 60; // seconds drawn from the bank when the clock runs out
export const DAILY_STEP = 0.07; // each level is about 7% harder than the one before

export const SKILLS = {
  memory: { name: 'Memory', glyph: '◆◇', color: '#DCDDF5', trains: 'Recall and working memory' },
  math: { name: 'Math', glyph: '+×', color: '#F8D4C7', trains: 'Mental arithmetic and number sense' },
  logic: { name: 'Logic & puzzles', glyph: '?!', color: '#CFE7F5', trains: 'Reasoning and problem solving' },
  patterns: { name: 'Patterns', glyph: '▲■', color: '#E2D9F3', trains: 'Abstract and visual reasoning' },
  vocabulary: { name: 'Vocabulary', glyph: 'Ww', color: '#C9E8D2', trains: 'Words, meaning and spelling' },
  typing: { name: 'Typing', glyph: 'Aa', color: '#FBE3AE', trains: 'Speed and accuracy on the keyboard' },
  focus: { name: 'Focus & speed', glyph: '◎', color: '#F3E1C2', trains: 'Attention and reaction time' },
  calm: { name: 'Calm & well-being', glyph: '~', color: '#D8EBE4', trains: 'A breather between games' },
};

// Departments group people in the forest and the organisation dashboard.
export const DEPARTMENTS = {
  marketing: { name: 'Marketing & Communications' },
  finance: { name: 'Finance' },
  hr: { name: 'Human Resources' },
  it: { name: 'IT & Technology' },
  operations: { name: 'Operations' },
  teaching: { name: 'Teaching & Academics' },
  sales: { name: 'Sales' },
  other: { name: 'Other / General' },
};

// Longer plans earn a bigger tree and a higher certificate tier.
export const PLANS = [
  { days: 5, tier: 'Sprout', treeScale: 0.35 },
  { days: 10, tier: 'Seedling', treeScale: 0.45 },
  { days: 30, tier: 'Sapling', treeScale: 0.6 },
  { days: 60, tier: 'Grove', treeScale: 0.72 },
  { days: 90, tier: 'Woodland', treeScale: 0.84 },
  { days: 180, tier: 'Forest', treeScale: 0.93 },
  { days: 365, tier: 'Evergreen', treeScale: 1 },
];

export function planInfo(days) {
  return PLANS.find((p) => p.days === days) || PLANS[1];
}

export const CHARACTERS = [
  { id: 'pip', name: 'Pip', body: '#F2B441', belly: '#FBE3AE' },
  { id: 'moss', name: 'Moss', body: '#4FA56F', belly: '#C9E8D2' },
  { id: 'coco', name: 'Coco', body: '#B07A52', belly: '#EBD3BF' },
  { id: 'luna', name: 'Luna', body: '#8C8FD6', belly: '#DCDDF5' },
  { id: 'rio', name: 'Rio', body: '#E57B5A', belly: '#F8D4C7' },
  { id: 'sky', name: 'Sky', body: '#5AA9D6', belly: '#CFE7F5' },
];

export const BADGES = {
  first_session: { name: 'First Steps', rule: 'Finish your first session' },
  week_streak: { name: 'Seven Sunrises', rule: '7 days in a row' },
  speedster: { name: 'Speedster', rule: 'Under 8 minutes with a 70+ average' },
  perfect: { name: 'Full Bloom', rule: 'Score 90+ in all five games' },
  word_wizard: { name: 'Word Wizard', rule: 'Score 90+ in a vocabulary game' },
  number_ninja: { name: 'Number Ninja', rule: 'Score 90+ in a math game' },
  comeback: { name: 'Comeback Kid', rule: 'Revive a wilted tree' },
  first_tree: { name: 'First Tree', rule: 'Finish a challenge' },
  steady_climber: { name: 'Steady Climber', rule: 'Continue at your level into a new challenge' },
  orchard_keeper: { name: 'Orchard Keeper', rule: 'Grow 3 trees' },
  long_haul: { name: 'Long Haul', rule: 'Finish a 90-day challenge or longer' },
  evergreen: { name: 'Evergreen', rule: 'Finish the 365-day challenge' },
};
