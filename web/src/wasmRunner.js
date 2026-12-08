// Runs player code in the browser for the static (GitHub Pages) build.
// Programs run in a Web Worker so an endless loop can be stopped.
const RUN_TIMEOUT_MS = 5000;
const base = import.meta.env.BASE_URL;

let worker = null;
let warm = null;
let nextId = 1;

// Loading status of the runner, shown as a progress bar on the first visit.
// state: "idle" | "loading" | "ready" | "error"; pct: 0-100 while loading.
let status = { state: "idle", pct: 0 };
const listeners = new Set();
function setStatus(next) {
  // Once the runner has worked, a restart after a timeout stays quiet.
  if (status.state === "ready" && next.state !== "ready") return;
  status = next;
  listeners.forEach((fn) => fn(status));
}

export function runnerStatus() {
  return status;
}

export function onRunnerStatus(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

// Starts a new worker and begins loading the Go runner inside it.
function spawn() {
  worker = new Worker(`${base}gq-worker.js`);
  worker.addEventListener("message", (e) => {
    if (typeof e.data?.progress === "number") setStatus({ state: "loading", pct: e.data.progress });
  });
  setStatus({ state: "loading", pct: 0 });
  warm = call(undefined, 120000); // load the WebAssembly runner now
  warm.then(
    () => setStatus({ state: "ready", pct: 100 }),
    () => setStatus({ state: "error", pct: 0 }),
  );
  return worker;
}

// Sends one program to the worker and waits for its answer, at most timeoutMs.
// code undefined only waits until the runner is ready.
function call(code, timeoutMs) {
  const w = worker;
  const id = nextId++;
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      w.removeEventListener("message", onMsg);
      reject(Object.assign(new Error("timeout"), { timeout: true }));
    }, timeoutMs);
    function onMsg(e) {
      if (e.data?.id !== id) return;
      clearTimeout(timer);
      w.removeEventListener("message", onMsg);
      if (e.data.crashed) reject(Object.assign(new Error("crashed"), { crashed: true, detail: e.data.detail || "" }));
      else if (e.data.error) reject(new Error(e.data.error));
      else resolve(e.data.result);
    }
    w.addEventListener("message", onMsg);
    w.postMessage({ id, code });
  });
}

// Start downloading the runner as soon as the game opens.
export function preloadRunner() {
  if (!worker) spawn();
  return warm;
}

// Runs a program and returns the same shape of result as the Go server.
// A program that runs too long or crashes the Go runtime gets a fresh worker.
export async function runInBrowser(code) {
  if (!worker) spawn();
  try {
    await warm;
  } catch {
    // The download failed (for example the network dropped): try once more.
    worker.terminate();
    spawn();
    await warm;
  }
  try {
    return await call(code, RUN_TIMEOUT_MS);
  } catch (err) {
    if (!err.timeout && !err.crashed) throw err;
    worker.terminate();
    spawn();
    if (err.crashed) return { stage: "run", output: "", error: crashMessage(err.detail) };
    return {
      stage: "run",
      output: "",
      timedOut: true,
      error: "your program ran longer than 5 seconds. Is there a loop that never ends?",
    };
  }
}

// When the Go runtime stops, it only leaves a fatal error on stderr. Turn the
// common ones into the same messages and tips the server gives.
function crashMessage(detail) {
  if (/deadlock/.test(detail)) {
    return "fatal error: all goroutines are asleep - deadlock!\n\nTip: every goroutine is waiting and none can go on (a deadlock). " +
      "Check that each receive (<-ch) has a matching send (ch <- v), and close a channel before you range over it to the end.";
  }
  if (/out of memory/.test(detail)) {
    return "runtime: out of memory\n\nTip: your program asked for more memory than Gopher Quest allows. Is a slice, map or string growing in a loop that never ends?";
  }
  if (/stack overflow|stack exceeds/.test(detail)) {
    return "stack overflow\n\nTip: a function called itself too many times. A recursive function needs a base case that stops it.";
  }
  const line = detail.split("\n").find((l) => l.trim()) || "";
  return `your program stopped the Go runner${line ? `: ${line.trim()}` : ""}. It has been restarted, so you can run again.`;
}
