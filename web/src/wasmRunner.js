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
      if (e.data.error) reject(new Error(e.data.error));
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
    if (!err.timeout) throw err;
    worker.terminate();
    spawn();
    return {
      stage: "run",
      output: "",
      timedOut: true,
      error: "your program ran longer than 5 seconds. Is there a loop that never ends?",
    };
  }
}
