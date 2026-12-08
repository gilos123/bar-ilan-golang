import { preloadRunner, runInBrowser } from "./wasmRunner.js";

// "server": the Go server compiles code (go run .).
// "wasm":   static build for GitHub Pages, code runs in the browser.
export const RUNNER = import.meta.env.VITE_RUNNER === "wasm" ? "wasm" : "server";
const base = import.meta.env.BASE_URL;

let levelsCache = null;

// Loads every level (without solutions). On GitHub Pages this also starts
// downloading the Go runner, so it is ready by the time the player presses Run.
export async function fetchLevels() {
  if (RUNNER === "wasm") preloadRunner().catch(() => {});
  const res = await fetch(RUNNER === "wasm" ? `${base}levels.json` : "/api/levels");
  if (!res.ok) throw new Error(`server answered ${res.status}`);
  levelsCache = await res.json();
  return levelsCache;
}

// Same rule as NormalizeOutput in internal/game: ignore trailing spaces,
// trailing blank lines and Windows line endings when comparing output.
function normalize(s) {
  return s
    .replace(/\r\n/g, "\n")
    .split("\n")
    .map((l) => l.replace(/[ \t]+$/, ""))
    .join("\n")
    .replace(/\n+$/, "");
}

// Runs the player's code for a level. Resolves to
// { stage, output, error, passed, expected } in both modes.
export async function runCode(level, code) {
  if (RUNNER === "wasm") {
    const lvl = levelsCache?.find((l) => l.id === level);
    if (!lvl) throw new Error("unknown level");
    const res = await runInBrowser(code);
    const expected = normalize(lvl.expectedOutput);
    return { ...res, expected, passed: res.stage === "ok" && normalize(res.output) === expected };
  }
  const res = await fetch("/api/run", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ level, code }),
  });
  // A proxy or a crashed server can answer with an HTML error page, so don't
  // assume the body is JSON.
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `server answered ${res.status}`);
  if (typeof data.stage !== "string") throw new Error("the server sent an answer Gofi doesn't understand");
  return data;
}
