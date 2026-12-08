import { preloadRunner, runInBrowser } from "./wasmRunner.js";

// "server": the Go server compiles code (go run .).
// "wasm":   static build for GitHub Pages, code runs in the browser.
export const RUNNER = import.meta.env.VITE_RUNNER === "wasm" ? "wasm" : "server";
const base = import.meta.env.BASE_URL;

let levelsCache = null;

export async function fetchLevels() {
  if (RUNNER === "wasm") preloadRunner().catch(() => {});
  const res = await fetch(RUNNER === "wasm" ? `${base}levels.json` : "/api/levels");
  if (!res.ok) throw new Error(`server answered ${res.status}`);
  levelsCache = await res.json();
  return levelsCache;
}

function normalize(s) {
  return s
    .replace(/\r\n/g, "\n")
    .split("\n")
    .map((l) => l.replace(/[ \t]+$/, ""))
    .join("\n")
    .replace(/\n+$/, "");
}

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
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || `server answered ${res.status}`);
  return data;
}
