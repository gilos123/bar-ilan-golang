// Runs player code in the browser for the static (GitHub Pages) build.
// Programs run in a Web Worker so an endless loop can be stopped.
const RUN_TIMEOUT_MS = 5000;
const base = import.meta.env.BASE_URL;

let worker = null;
let warm = null;
let nextId = 1;

function spawn() {
  worker = new Worker(`${base}gq-worker.js`);
  warm = call(undefined, 120000); // load the WebAssembly runner now
  return worker;
}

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

export async function runInBrowser(code) {
  if (!worker) spawn();
  await warm;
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
  if (/stack overflow|stack exceeds/.test(detail)) {
    return "stack overflow\n\nTip: a function called itself too many times. A recursive function needs a base case that stops it.";
  }
  const line = detail.split("\n").find((l) => l.trim()) || "";
  return `your program stopped the Go runner${line ? `: ${line.trim()}` : ""}. It has been restarted, so you can run again.`;
}
