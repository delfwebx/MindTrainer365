import { CardMatch, SequenceRecall, NumberSpan } from './memory.jsx';
import { SpeedSums, NumberChains } from './math.jsx';
import { MiniSudoku, Matchsticks } from './logic.jsx';
import { NextInSeries, OddOneOut } from './patterns.jsx';
import { SynonymSprint, AnagramRush, SpeedTyping, AccuracyDrill } from './language.jsx';
import { ReactionTap, ColourWords, NumberHunt, BoxBreathing, GratitudeNote } from './focus.jsx';

export const GAME_COMPONENTS = {
  'card-match': CardMatch,
  'sequence-recall': SequenceRecall,
  'number-span': NumberSpan,
  'speed-sums': SpeedSums,
  'number-chains': NumberChains,
  'mini-sudoku': MiniSudoku,
  matchsticks: Matchsticks,
  'next-in-series': NextInSeries,
  'odd-one-out': OddOneOut,
  'synonym-sprint': SynonymSprint,
  'anagram-rush': AnagramRush,
  'speed-typing': SpeedTyping,
  'accuracy-drill': AccuracyDrill,
  'reaction-tap': ReactionTap,
  'colour-words': ColourWords,
  'number-hunt': NumberHunt,
  'box-breathing': BoxBreathing,
  'gratitude-note': GratitudeNote,
};
