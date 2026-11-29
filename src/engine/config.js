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

// Weights per skill for each department. Higher = shows up more often.
export const DEPARTMENTS = {
  marketing: { name: 'Marketing & Communications', mix: { vocabulary: 30, typing: 20, memory: 15, focus: 10, logic: 10, math: 5, patterns: 5, calm: 5 } },
  finance: { name: 'Finance', mix: { math: 30, logic: 20, patterns: 15, memory: 15, focus: 10, vocabulary: 5, typing: 0, calm: 5 } },
  hr: { name: 'Human Resources', mix: { vocabulary: 20, memory: 20, focus: 15, calm: 15, logic: 10, typing: 10, math: 5, patterns: 5 } },
  it: { name: 'IT & Technology', mix: { logic: 25, patterns: 20, typing: 15, math: 15, memory: 10, focus: 10, vocabulary: 0, calm: 5 } },
  operations: { name: 'Operations', mix: { focus: 20, logic: 20, math: 15, memory: 15, patterns: 10, typing: 5, vocabulary: 5, calm: 10 } },
  teaching: { name: 'Teaching & Academics', mix: { vocabulary: 25, memory: 15, logic: 15, math: 15, patterns: 10, focus: 10, typing: 0, calm: 10 } },
  sales: { name: 'Sales', mix: { vocabulary: 20, memory: 20, focus: 20, math: 15, typing: 10, logic: 5, patterns: 5, calm: 5 } },
  other: { name: 'Other / General', mix: { memory: 15, math: 15, logic: 15, patterns: 15, vocabulary: 15, typing: 10, focus: 10, calm: 5 } },
};

// Words in the "what do you do" answer that tilt the mix a little.
export const ROLE_TILTS = [
  { words: ['write', 'writ', 'content', 'email', 'copy', 'edit', 'communicat', 'social'], skills: { vocabulary: 8, typing: 6 } },
  { words: ['data', 'analy', 'number', 'account', 'budget', 'report', 'excel', 'audit'], skills: { math: 8, logic: 6 } },
  { words: ['code', 'develop', 'engineer', 'program', 'software', 'system'], skills: { logic: 8, patterns: 6, typing: 4 } },
  { words: ['design', 'creative', 'visual', 'art'], skills: { patterns: 8, focus: 4 } },
  { words: ['teach', 'train', 'coach', 'student'], skills: { vocabulary: 5, memory: 5 } },
  { words: ['customer', 'client', 'call', 'support', 'sales'], skills: { memory: 6, focus: 6 } },
];

// Longer plans earn a bigger tree and a higher certificate tier.
export const PLANS = [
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
