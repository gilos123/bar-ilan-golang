import { useEffect, useRef, useState } from "react";
import Gopher from "./Gopher.jsx";
import CodeEditor from "./CodeEditor.jsx";
import Confetti from "./Confetti.jsx";
import Modal from "./Modal.jsx";
import { LevelScene } from "./Scenery.jsx";
import { StarRow } from "./WorldMap.jsx";
import { themeFor } from "../themes.js";
import { RUNNER, runCode } from "../api.js";
import { play } from "../sound.js";
import { useCodeSize, useRunnerStatus } from "../hooks.js";
import { RunnerBadge, SoundToggle } from "./HudExtras.jsx";
import { Markdown } from "../markdown.jsx";

// Used to show the right shortcut under the editor: ⌘+Enter on a Mac, Ctrl+Enter elsewhere.
const IS_MAC = typeof navigator !== "undefined" && /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);

// Point the player at the first line that differs from the goal.
function diffHint(got, want) {
  const g = got.replace(/\r\n/g, "\n").replace(/\s+$/, "").split("\n").map((l) => l.replace(/\s+$/, ""));
  const w = want.split("\n");
  if (got.trim() === "") return "Your program ran, but it didn't print anything. Did you call fmt.Println?";
  for (let i = 0; i < Math.max(g.length, w.length); i++) {
    if (g[i] !== w[i]) {
      if (g[i] === undefined) return `Almost! Line ${i + 1} of the output is missing. It should be: ${w[i]}`;
      if (w[i] === undefined) return `So close! There's an extra line ${i + 1}: ${g[i]}`;
      if (g[i].toLowerCase() === w[i].toLowerCase()) return `Line ${i + 1} only differs in capital letters. It should be: ${w[i]}`;
      return `Not quite. Line ${i + 1} should be "${w[i]}", but you printed "${g[i]}".`;
    }
  }
  return "Not quite. Compare your output with the goal.";
}

// Stars for a win: 3, minus one for using the hint, minus one after 3 or more
// failed runs. A finished level always gets at least 1 star.
export function starsFor({ usedHint, fails }) {
  let s = 3;
  if (usedHint) s -= 1;
  if (fails >= 3) s -= 1;
  return Math.max(1, s);
}

// One level: Gofi's scene, the lesson and task on the left, the code editor
// and the output on the right. Winning opens the "Level complete!" window.
export default function LevelScreen({ level, total, savedCode, bestStars, carrots, onCode, onWin, onBack, onNext, hasNext, othersLeft = 0 }) {
  const theme = themeFor(level.id);
  const [code, setCode] = useState(savedCode ?? level.starter);
  const [mood, setMood] = useState("idle");
  const [speech, setSpeech] = useState(level.story);
  const [result, setResult] = useState(null); // { kind, text }
  const [running, setRunning] = useState(false);
  const [usedHint, setUsedHint] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [fails, setFails] = useState(0);
  const [win, setWin] = useState(null); // { stars, first }
  // The quest is complete when the last level is won and every other level has stars too.
  const questDone = !hasNext && othersLeft === 0;
  const [errorLine, setErrorLine] = useState(null);
  const [shake, setShake] = useState(false);
  // The level on screen right now. A run that finishes after the player moved
  // on to another level is ignored.
  const levelRef = useRef(level.id);
  const runner = useRunnerStatus();
  const [codeSize, sizeUp, sizeDown] = useCodeSize();
  const goLoading = RUNNER === "wasm" && runner.state === "loading";

  useEffect(() => {
    levelRef.current = level.id;
    setCode(savedCode ?? level.starter);
    setMood("idle");
    setSpeech(level.story);
    setResult(null);
    setUsedHint(false);
    setShowHint(false);
    setFails(0);
    setWin(null);
    setErrorLine(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [level.id]);

  const change = (v) => {
    setCode(v);
    setErrorLine(null);
    onCode(level.id, v);
  };

  // Shows a failed run: Gofi looks sad and says `say`, the output box shows `text`.
  const fail = (say, kind, text) => {
    setMood("sad");
    setSpeech(say);
    setResult({ kind, text });
    setFails((f) => f + 1);
    play("wrong");
    setShake(true);
    setTimeout(() => setShake(false), 500);
  };

  // Sends the code to the runner (the Go server, or the browser on GitHub Pages)
  // and reacts to the result: check or compile error, crash, wrong output, or a win.
  const run = async () => {
    if (running) return;
    const id = level.id;
    setRunning(true);
    play("run");
    setMood("thinking");
    setSpeech("Compiling your code… let's see what happens!");
    setResult({ kind: "info", text: "Running…" });
    setErrorLine(null);
    try {
      const data = await runCode(id, code);
      if (levelRef.current !== id) return;
      if (data.stage === "check" || data.stage === "compile") {
        const m = /Line (\d+)/.exec(data.error || "");
        if (m) setErrorLine(Number(m[1]));
        fail(
          data.stage === "compile"
            ? m ? `Go got confused on line ${m[1]}. Let's look at it together.` : "Go couldn't understand the program."
            : "I can't run that program here.",
          "error",
          data.error,
        );
        return;
      }
      let text = data.output;
      if (data.error) text += (text ? "\n" : "") + "⚠ " + data.error;
      if (data.passed) {
        const stars = starsFor({ usedHint, fails });
        setMood("happy");
        setSpeech("We did it! On to the next adventure!");
        setResult({ kind: "pass", text });
        const first = !bestStars;
        play("win");
        onWin(id, stars);
        setTimeout(() => { if (levelRef.current === id) setWin({ stars, first }); }, 600);
      } else if (data.stage === "run") {
        fail("Oops, the program crashed or never stopped.", "error", text || data.error);
      } else {
        fail(diffHint(data.output, data.expected), "wrong", text || "(nothing was printed)");
      }
    } catch (err) {
      fail(
        RUNNER === "wasm"
          ? "I couldn't load the Go tools. Check your internet and press Run again."
          : "I can't reach the Gopher Quest server. Is it still running?",
        "error",
        String(err.message || err),
      );
    } finally {
      setRunning(false);
    }
  };

  const revealHint = () => {
    setShowHint(true);
    if (!usedHint) setUsedHint(true);
    setMood("idle");
    setSpeech("Here's a clue. Hints cost one star, but that's fine!");
  };

  const reset = () => change(level.starter);
  const potential = starsFor({ usedHint, fails });

  return (
    <div className="level-screen">
      <div className="hud">
        <button className="btn btn-map" onClick={onBack}>← Map</button>
        <div className="hud-title">
          <span className="hud-place">{theme.place} · Level {level.id} of {total}</span>
          <h1>{level.title}</h1>
        </div>
        <div className="hud-stats">
          <span className="hud-pill" title="Stars you can still earn on this level">
            <StarRow n={potential} size={18} />
          </span>
          <RunnerBadge />
          <span className="hud-pill carrots" title="Carrots collected" aria-label={`${carrots} carrots`}>🥕 <b>{carrots}</b></span>
          <SoundToggle />
        </div>
      </div>

      <div className="level-grid">
        <section className="left-col">
          <div className={`scene theme-${theme.props}`}>
            <LevelScene theme={theme} />
            <div className={`scene-gopher ${shake ? "shake" : ""}`}>
              <Gopher mood={mood} size={110} />
            </div>
            <div className={`speech speech-${mood}`} role="status" aria-live="polite">
              {speech}
            </div>
          </div>

          <div className="card lesson-card">
            <div className="card-label"><span className="chip">{level.concept}</span> Learn</div>
            <Markdown text={level.lesson} />
          </div>

          <div className="card quest-card">
            <div className="card-label">🎯 Your quest</div>
            <Markdown text={level.task} className="md-task" />
            {!showHint ? (
              <button className="btn btn-hint" onClick={revealHint}>💡 Show a hint <small>(costs 1 star)</small></button>
            ) : (
              <div className="hint-box" role="note" aria-label="Hint"><Markdown text={level.hint} /></div>
            )}
          </div>
        </section>

        <section className="right-col">
          <div className="editor-card">
            <div className="editor-bar">
              <span className="file-tab">main.go</span>
              <div className="editor-actions">
                <div className="text-size" role="group" aria-label="Code text size">
                  <button className="btn btn-ghost btn-size" onClick={sizeDown} disabled={!sizeDown} aria-label="Smaller code text" title="Smaller code text">A−</button>
                  <button className="btn btn-ghost btn-size" onClick={sizeUp} disabled={!sizeUp} aria-label="Bigger code text" title="Bigger code text">A+</button>
                </div>
                <button className="btn btn-ghost" onClick={reset} disabled={running}>Reset</button>
                <button className={`btn btn-run ${running ? "running" : ""}`} onClick={run} disabled={running}>
                  {running ? "Running…" : "▶ Run"}
                </button>
              </div>
            </div>
            <CodeEditor value={code} onChange={change} onRun={run} errorLine={errorLine} fontSize={codeSize} />
            <div className="editor-foot">Tab indents · {IS_MAC ? "⌘" : "Ctrl"}+Z undoes · {IS_MAC ? "⌘" : "Ctrl"}+Enter runs</div>
          </div>

          <div className="console-grid">
            <div className={`console ${result ? `console-${result.kind}` : ""}`}>
              <div className="console-title">Your output</div>
              <pre aria-live="polite">
                {running && goLoading
                  ? `Gofi is unpacking the Go tools (${runner.pct}%). This only happens on your first visit…`
                  : result ? result.text : "Press ▶ Run to try your code."}
              </pre>
            </div>
            <div className="console console-goal">
              <div className="console-title">Goal</div>
              <pre>{level.expectedOutput}</pre>
            </div>
          </div>
        </section>
      </div>

      {win && (
        <Modal labelledBy="win-title" onClose={() => setWin(null)} extra={<Confetti />}>
          <Gopher mood="happy" size={110} className="bounce" />
          <h2 id="win-title">{questDone ? "Quest complete!" : "Level complete!"}</h2>
          <div className="win-stars">
            {[1, 2, 3].map((i) => (
              <span key={i} className={i <= win.stars ? "big-star on" : "big-star"} style={{ animationDelay: `${i * 0.18}s` }}>★</span>
            ))}
          </div>
          <p>
            {!questDone
              ? `You learned ${level.concept} and collected ${win.stars} 🥕.`
              : `Gofi made it all the way to ${theme.place}! You finished every level: you know the basics of Go and how security tools work.`}
            {win.stars < 3 && " Replay it any time to earn all 3 stars."}
            {!hasNext && !questDone && ` ${othersLeft} ${othersLeft === 1 ? "level still waits" : "levels still wait"} for you on the map.`}
          </p>
          <div className="modal-actions">
            <button className="btn btn-ghost dark" onClick={() => setWin(null)}>Stay here</button>
            {hasNext ? (
              <button className="btn btn-play" autoFocus onClick={onNext}>Next level →</button>
            ) : (
              <button className="btn btn-play" autoFocus onClick={onBack}>Back to the map</button>
            )}
          </div>
        </Modal>
      )}
    </div>
  );
}
