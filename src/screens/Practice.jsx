import { useState } from 'react';
import { useAppState } from '../engine/store.js';
import { gameById } from '../engine/catalog.js';
import { SKILLS } from '../engine/config.js';
import { GAME_COMPONENTS } from '../games/index.js';
import { TopBar } from '../components/ui.jsx';
import { Icon } from '../components/art.jsx';

export default function Practice({ gameId }) {
  const s = useAppState();
  const g = gameById(gameId);
  const [level, setLevel] = useState(s.level || 1);
  const [run, setRun] = useState(0);
  const [score, setScore] = useState(null);
  const Game = GAME_COMPONENTS[gameId];

  if (!g || !Game) {
    return (
      <div className="page">
        <TopBar back="games" title="Game not found" />
        <a className="btn btn-primary btn-block" href="#/games">Back to the library</a>
      </div>
    );
  }

  return (
    <div className="page session-page">
      <div className="row-between">
        <a className="icon-btn dark" href="#/games" aria-label="Back to library"><Icon name="back" size={18} color="#FFFFFF" /></a>
        <span className="eyebrow">PRACTICE · {SKILLS[g.skill].name.toUpperCase()}</span>
        <label className="soft small level-pick">
          Level
          <select value={level} onChange={(e) => { setLevel(Number(e.target.value)); setScore(null); setRun((r) => r + 1); }}>
            {[...new Set([1, 3, 5, 8, 10, 15, 20, 25, 30, 40, 50, s.level || 1])].sort((a, b) => a - b).map((l) => <option key={l} value={l}>{l}</option>)}
          </select>
        </label>
      </div>
      {score === null ? (
        <div className="game-host">
          <Game key={run} level={level} onDone={(sc) => setScore(sc)} />
        </div>
      ) : (
        <div className="between">
          <p className="h-sub light">You scored {score}</p>
          <p className="soft small">Practice scores are just for you. They don't change your tree or level.</p>
          <button type="button" className="btn btn-sun" onClick={() => { setScore(null); setRun((r) => r + 1); }}>Play again</button>
          <a className="btn btn-outline-light" href="#/games">Pick another game</a>
        </div>
      )}
    </div>
  );
}
