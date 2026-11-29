// Word banks. Tier 1 = everyday, 2 = workplace, 3 = advanced.

export const SYNONYMS = [
  ['happy', 'cheerful', 1], ['quick', 'fast', 1], ['begin', 'start', 1], ['large', 'big', 1], ['tired', 'sleepy', 1],
  ['angry', 'cross', 1], ['shut', 'close', 1], ['simple', 'easy', 1], ['brave', 'bold', 1], ['quiet', 'silent', 1],
  ['finish', 'complete', 1], ['help', 'assist', 1], ['choose', 'select', 1], ['buy', 'purchase', 1], ['tiny', 'small', 1],
  ['clever', 'smart', 1], ['rich', 'wealthy', 1], ['error', 'mistake', 1], ['answer', 'reply', 1], ['gift', 'present', 1],
  ['improve', 'enhance', 2], ['accurate', 'precise', 2], ['brief', 'concise', 2], ['goal', 'objective', 2], ['delay', 'postpone', 2],
  ['clarify', 'explain', 2], ['confirm', 'verify', 2], ['flexible', 'adaptable', 2], ['urgent', 'pressing', 2], ['reliable', 'dependable', 2],
  ['estimate', 'approximate', 2], ['inform', 'notify', 2], ['obvious', 'evident', 2], ['regular', 'routine', 2], ['support', 'back', 2],
  ['benefit', 'advantage', 2], ['assemble', 'gather', 2], ['examine', 'inspect', 2], ['vital', 'essential', 2], ['revise', 'amend', 2],
  ['candid', 'frank', 3], ['meticulous', 'thorough', 3], ['ambiguous', 'unclear', 3], ['diligent', 'hardworking', 3], ['pragmatic', 'practical', 3],
  ['succinct', 'terse', 3], ['tenacious', 'persistent', 3], ['ubiquitous', 'everywhere', 3], ['mitigate', 'lessen', 3], ['scrutinise', 'examine', 3],
  ['eloquent', 'articulate', 3], ['affable', 'friendly', 3], ['ephemeral', 'fleeting', 3], ['prudent', 'wise', 3], ['lucid', 'clear', 3],
  ['benevolent', 'kind', 3], ['cogent', 'convincing', 3], ['frugal', 'thrifty', 3], ['impartial', 'neutral', 3], ['resilient', 'tough', 3],
];

export const ANAGRAM_WORDS = {
  4: ['tree', 'seed', 'leaf', 'root', 'mind', 'time', 'goal', 'plan', 'team', 'idea', 'calm', 'grow'],
  5: ['brain', 'focus', 'logic', 'smart', 'grove', 'plant', 'bloom', 'think', 'learn', 'skill', 'river', 'light'],
  6: ['forest', 'memory', 'growth', 'puzzle', 'branch', 'garden', 'number', 'reason', 'spirit', 'steady', 'travel', 'wonder'],
  7: ['balance', 'thought', 'harvest', 'journey', 'mindful', 'pattern', 'sunrise', 'improve', 'climate', 'blossom', 'compass', 'capture'],
  8: ['practice', 'strength', 'progress', 'creative', 'treetops', 'woodland', 'discover', 'positive', 'learning', 'sunlight', 'mountain', 'patience'],
};

export const TYPING_PASSAGES = [
  'Small steps every day add up to big changes over time.',
  'A calm mind makes better choices than a busy one.',
  'Plant the seed today and give it a little water tomorrow.',
  'Good work is often just patience mixed with practice.',
  'Read the brief twice, write the draft once, then check it again.',
  'The quick brown fox jumps over the lazy dog near the riverbank.',
  'Clear notes save time, and saved time is worth more than money.',
  'Every forest began as a handful of seeds and one patient gardener.',
  'Focus on the next right step instead of the whole staircase.',
  'Ask good questions, listen to the answers, and write down what you learn.',
  'Rest is part of training; a tired brain learns slowly and forgets quickly.',
  'Strong teams share the load, celebrate small wins, and fix problems early.',
];

export const TRICKY_WORDS = {
  1: ['because', 'friend', 'weird', 'believe', 'tomorrow', 'library', 'February', 'Wednesday', 'beginning', 'different'],
  2: ['accommodate', 'necessary', 'separate', 'definitely', 'occurrence', 'recommend', 'committee', 'environment', 'privilege', 'questionnaire'],
  3: ['conscientious', 'entrepreneur', 'miscellaneous', 'onomatopoeia', 'acquiesce', 'bureaucracy', 'idiosyncrasy', 'millennium', 'surveillance', 'unnecessary'],
};

export function tierForLevel(level) {
  if (level >= 25) return 3;
  if (level >= 10) return 2;
  return 1;
}
