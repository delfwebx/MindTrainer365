// Every game in the library. `ready: true` games are playable in this build;
// the rest are listed in the library as coming soon.

export const GAMES = [
  { id: 'card-match', name: 'Card Match', skill: 'memory', ready: true, blurb: 'Flip cards and find the pairs.' },
  { id: 'sequence-recall', name: 'Sequence Recall', skill: 'memory', ready: true, blurb: 'Watch the tiles light up, then repeat the order.' },
  { id: 'number-span', name: 'Number Span', skill: 'memory', ready: true, blurb: 'Remember a number, then type it back.' },
  { id: 'spot-the-change', name: 'Spot the Change', skill: 'memory', ready: false },

  { id: 'speed-sums', name: 'Speed Sums', skill: 'math', ready: true, blurb: 'Solve as many sums as you can.' },
  { id: 'number-chains', name: 'Number Chains', skill: 'math', ready: true, blurb: 'Follow a chain of steps in your head.' },
  { id: 'estimate-it', name: 'Estimate It', skill: 'math', ready: false },
  { id: 'make-24', name: 'Make 24', skill: 'math', ready: false },

  { id: 'mini-sudoku', name: 'Mini Sudoku', skill: 'logic', ready: true, blurb: 'Fill the grid so every row, column and box has 1 to 4.' },
  { id: 'matchsticks', name: 'Matchstick Puzzles', skill: 'logic', ready: true, blurb: 'Move one matchstick to fix the equation.' },
  { id: 'logic-grid', name: 'Logic Grid', skill: 'logic', ready: false },
  { id: 'tower-shift', name: 'Tower Shift', skill: 'logic', ready: false },

  { id: 'next-in-series', name: 'Next in Series', skill: 'patterns', ready: true, blurb: 'Find the number that comes next.' },
  { id: 'odd-one-out', name: 'Odd One Out', skill: 'patterns', ready: true, blurb: 'Spot the shape that does not belong.' },
  { id: 'pattern-finder', name: 'Pattern Finder', skill: 'patterns', ready: false },
  { id: 'shape-rotation', name: 'Shape Rotation', skill: 'patterns', ready: false },

  { id: 'synonym-sprint', name: 'Synonym Sprint', skill: 'vocabulary', ready: true, blurb: 'Pick the word that means the same.' },
  { id: 'anagram-rush', name: 'Anagram Rush', skill: 'vocabulary', ready: true, blurb: 'Unscramble the letters.' },
  { id: 'word-builder', name: 'Word Builder', skill: 'vocabulary', ready: false },
  { id: 'word-of-the-day', name: 'Word of the Day', skill: 'vocabulary', ready: false },

  { id: 'speed-typing', name: 'Speed Typing', skill: 'typing', ready: true, blurb: 'Type the passage quickly and accurately.' },
  { id: 'accuracy-drill', name: 'Accuracy Drill', skill: 'typing', ready: true, blurb: 'Type tricky words with no mistakes.' },
  { id: 'typing-race', name: 'Typing Race', skill: 'typing', ready: false },
  { id: 'copy-the-line', name: 'Copy the Line', skill: 'typing', ready: false },

  { id: 'reaction-tap', name: 'Reaction Tap', skill: 'focus', ready: true, blurb: 'Tap the moment the circle turns green.' },
  { id: 'colour-words', name: 'Colour Words', skill: 'focus', ready: true, blurb: 'Pick the ink colour, not the word.' },
  { id: 'number-hunt', name: 'Number Hunt', skill: 'focus', ready: true, blurb: 'Tap the numbers in order, as fast as you can.' },
  { id: 'stay-on-target', name: 'Stay on Target', skill: 'focus', ready: false },

  { id: 'box-breathing', name: 'Box Breathing', skill: 'calm', ready: true, blurb: 'Breathe in, hold, out, hold. Four counts each.' },
  { id: 'gratitude-note', name: 'Gratitude Note', skill: 'calm', ready: true, blurb: 'Write one small thing that went well.' },
  { id: 'mood-check', name: 'Mood Check-in', skill: 'calm', ready: false },
  { id: 'one-minute-stretch', name: 'One-minute Stretch', skill: 'calm', ready: false },
];

export function gameById(id) {
  return GAMES.find((g) => g.id === id);
}

export function readyGamesForSkill(skill) {
  return GAMES.filter((g) => g.ready && g.skill === skill);
}
