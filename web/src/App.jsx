import { useCallback, useEffect, useState } from "react";
import WorldMap from "./components/WorldMap.jsx";
import LevelScreen from "./components/LevelScreen.jsx";
import Gopher from "./components/Gopher.jsx";
import Leaderboard from "./components/Leaderboard.jsx";
import ProgressTransfer from "./components/ProgressTransfer.jsx";
import { RunnerBadge, SoundToggle } from "./components/HudExtras.jsx";
import { fetchLevels, RUNNER } from "./api.js";
import { LEADERBOARD_ON, loadPlayer, savePlayer, sendScore, wakeServer } from "./leaderboard.js";

// The player's progress lives in the browser's localStorage under this key:
// { stars: { levelId: 1-3 }, code: { levelId: "their code" }, lastSeen: levelId }.
// There are no accounts, so clearing the browser data starts the game over.
const STORE_KEY = "gopherquest.v2";

function loadProgress() {
  try {
    const s = JSON.parse(localStorage.getItem(STORE_KEY));
    if (s && typeof s === "object") {
      return { stars: s.stars || {}, code: s.code || {}, lastSeen: s.lastSeen || 1 };
    }
  } catch { /* ignore broken storage */ }
  return { stars: {}, code: {}, lastSeen: 1 };
}

// App is the whole game. It loads the levels, keeps the progress, and shows one
// of three screens: the title, the world map, or a level. There is no router:
// `screen` says which one is on show.
export default function App() {
  const [levels, setLevels] = useState(null);
  const [error, setError] = useState(null);
  const [progress, setProgress] = useState(loadProgress);
  const [screen, setScreen] = useState({ name: "title" });
  const [player, setPlayer] = useState(loadPlayer);
  const [showBoard, setShowBoard] = useState(false);
  const [showTransfer, setShowTransfer] = useState(false);

  useEffect(() => {
    fetchLevels().then(setLevels).catch((e) => setError(e.message));
  }, []);

  useEffect(() => {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(progress)); } catch { /* private mode */ }
  }, [progress]);

  const totalStars = Object.values(progress.stars).reduce((a, b) => a + b, 0);
  const levelsDone = Object.keys(progress.stars).length;

  useEffect(() => { savePlayer(player); }, [player]);

  // Wake the hosted leaderboard server early (it sleeps when nobody plays).
  useEffect(() => { if (LEADERBOARD_ON) wakeServer(); }, []);

  // Keep the leaderboard up to date once the player has joined it.
  useEffect(() => {
    if (!LEADERBOARD_ON || !player) return;
    sendScore(player, totalStars, levelsDone).catch(() => { /* offline: try next time */ });
  }, [player, totalStars, levelsDone]);

  const closeBoard = useCallback(() => setShowBoard(false), []);

  // A level opens once the level before it has at least one star.
  const isUnlocked = useCallback(
    (id) => {
      if (!levels) return false;
      const i = levels.findIndex((l) => l.id === id);
      return i <= 0 || !!progress.stars[levels[i - 1].id];
    },
    [levels, progress.stars],
  );

  if (error) {
    return (
      <div className="center-screen">
        <Gopher mood="sad" size={120} />
        <h1>Gofi can't load the levels</h1>
        {RUNNER === "server" ? (
          <p>Start the server with <code>go run .</code> and reload this page. ({error})</p>
        ) : (
          <p>Check your internet connection and reload this page. ({error})</p>
        )}
      </div>
    );
  }
  if (!levels) {
    return (
      <div className="center-screen">
        <Gopher mood="thinking" size={120} />
        <p>Loading the world…</p>
      </div>
    );
  }

  // The first level without stars is where Gofi heads next (the last level once all are done).
  const frontier = levels.find((l) => !progress.stars[l.id])?.id ?? levels[levels.length - 1].id;
  // Every star earned is also a carrot 🥕 in Gofi's basket.
  const carrots = totalStars;
  const done = levelsDone;

  const play = (id) => setScreen({ name: "level", id });
  const toMap = () => setScreen({ name: "map" });
  // Once Gofi has walked to the newest level, remember where it stands.
  const arrived = (id) => setProgress((p) => (p.lastSeen === id ? p : { ...p, lastSeen: id }));

  if (screen.name === "title") {
    return (
      <div className="title-screen">
        <div className="title-corner"><SoundToggle /></div>
        <main className="title-card">
          <Gopher size={150} mood="happy" className="bounce title-gopher" />
          <h1>Gopher <span>Quest</span></h1>
          <p className="title-lead">
            Help Gofi the gopher cross the land by writing real Go code. {levels.length} short levels,
            from your very first line to goroutines and channels.
          </p>
          <ol className="title-steps" aria-label="How it works">
            <li><span aria-hidden="true">📖</span> Read a tiny lesson</li>
            <li><span aria-hidden="true">⌨️</span> Write a few lines of Go</li>
            <li><span aria-hidden="true">⭐</span> Press Run and earn stars</li>
          </ol>
          <button className="btn btn-play big" autoFocus onClick={() => setScreen({ name: "map" })}>
            {done ? `Continue (${done}/${levels.length})` : "Start the quest"}
          </button>
          {done > 0 && (
            <p className="title-progress">
              You have {carrots} 🥕 and {done} of {levels.length} levels done.
            </p>
          )}
          <details className="title-learn">
            <summary>What will I learn?</summary>
            <ul>
              {levels.map((l) => (
                <li key={l.id}>
                  <span className="chip">{l.concept}</span> {l.title}
                </li>
              ))}
            </ul>
          </details>
          <p className="title-note">
            {RUNNER === "wasm"
              ? "Free, no sign-up, nothing to install. Your code runs right here in your browser."
              : "Free, no sign-up. Your code runs on this computer."}
          </p>
          {done > 0 && (
            <button
              className="link-btn"
              onClick={() => {
                if (window.confirm("Start over? This clears your stars and saved code.")) {
                  setProgress({ stars: {}, code: {}, lastSeen: 1 });
                }
              }}
            >
              Start over
            </button>
          )}
          <button className="link-btn" onClick={() => setShowTransfer(true)} aria-haspopup="dialog">
            Move my progress to another device
          </button>
        </main>
        {showTransfer && (
          <ProgressTransfer
            progress={progress}
            levelIds={levels.map((l) => l.id)}
            onLoad={setProgress}
            onClose={() => setShowTransfer(false)}
          />
        )}
      </div>
    );
  }

  if (screen.name === "level") {
    const level = levels.find((l) => l.id === screen.id);
    const idx = levels.indexOf(level);
    const next = levels[idx + 1];
    return (
      <LevelScreen
        key={level.id}
        level={level}
        total={levels.length}
        savedCode={progress.code[level.id]}
        bestStars={progress.stars[level.id] || 0}
        carrots={carrots}
        hasNext={!!next}
        onCode={(id, code) => setProgress((p) => ({ ...p, code: { ...p.code, [id]: code } }))}
        onWin={(id, stars) =>
          setProgress((p) => ({ ...p, stars: { ...p.stars, [id]: Math.max(stars, p.stars[id] || 0) } }))
        }
        onBack={toMap}
        onNext={() => next && play(next.id)}
      />
    );
  }

  return (
    <main className="map-page">
      <header className="map-header">
        <button className="brand" onClick={() => setScreen({ name: "title" })}>
          <img src={`${import.meta.env.BASE_URL}gopher.svg`} alt="" /> Gopher <span>Quest</span>
        </button>
        <div className="map-stats">
          <div className="progress-track" aria-label={`${done} of ${levels.length} levels done`}>
            <div className="progress-fill" style={{ width: `${(done / levels.length) * 100}%` }} />
          </div>
          <span>{done}/{levels.length} levels</span>
          <RunnerBadge />
          <span className="hud-pill carrots" aria-label={`${carrots} carrots`}>🥕 <b>{carrots}</b></span>
          {LEADERBOARD_ON && (
            <button className="hud-pill board-btn" onClick={() => setShowBoard(true)} aria-haspopup="dialog" aria-label="Leaderboard">
              🏆 <span>Leaderboard</span>
            </button>
          )}
          <SoundToggle />
        </div>
      </header>
      {showBoard && (
        <Leaderboard
          player={player}
          onPlayer={setPlayer}
          stars={totalStars}
          levels={levelsDone}
          onClose={closeBoard}
        />
      )}
      <WorldMap
        levels={levels}
        progress={progress}
        isUnlocked={isUnlocked}
        gopherAt={{ from: Math.min(progress.lastSeen, frontier), to: frontier }}
        onPlay={play}
        onArrived={arrived}
      />
    </main>
  );
}
