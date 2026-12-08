// Web Worker that runs player Go code with the yaegi interpreter compiled to
// WebAssembly. The page kills and restarts this worker if a program runs too long,
// or if the Go runtime itself stops (a deadlock or a stack overflow ends it).
importScripts("wasm_exec.js");

let ready = null;
let exited = false;

// Keep the first and last lines the Go runtime writes to stderr, so a fatal
// error such as "all goroutines are asleep - deadlock!" or "out of memory" can
// be shown to the player. The cause is usually at the start, before a long
// list of goroutines, and the tail catches anything printed last.
let stderrHead = "";
let stderrTail = "";
const decoder = new TextDecoder();
const writeSync = globalThis.fs.writeSync;
globalThis.fs.writeSync = function (fd, buf) {
  if (fd === 2) {
    const text = decoder.decode(buf);
    if (stderrHead.length < 1000) stderrHead = (stderrHead + text).slice(0, 1000);
    stderrTail = (stderrTail + text).slice(-2000);
  }
  return writeSync.call(this, fd, buf);
};

// Size of gq.wasm before compression. build-pages.sh writes the real value into
// the first line of this file; Content-Length can be the gzipped size instead.
const WASM_BYTES = self.GQ_WASM_BYTES || 0;

// Reads the runner while telling the page how far the download has got, so the
// first visit shows a progress bar instead of a frozen Run button.
async function download(resp) {
  const header = Number(resp.headers.get("content-length")) || 0;
  if (!resp.body || !resp.body.getReader) return new Uint8Array(await resp.arrayBuffer());
  const reader = resp.body.getReader();
  const chunks = [];
  let got = 0;
  let lastSent = -1;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    chunks.push(value);
    got += value.length;
    const total = Math.max(WASM_BYTES, header, got);
    const pct = Math.floor((got / total) * 100);
    if (pct !== lastSent) {
      lastSent = pct;
      self.postMessage({ progress: pct });
    }
  }
  const out = new Uint8Array(got);
  let at = 0;
  for (const c of chunks) { out.set(c, at); at += c.length; }
  return out;
}

function load() {
  if (!ready) {
    ready = (async () => {
      const go = new Go();
      go.argv = ["gqwasm"];
      go.env = {};
      const resp = await fetch("gq.wasm");
      if (!resp.ok) throw new Error(`could not download the Go runner (${resp.status})`);
      const bytes = await download(resp);
      const result = await WebAssembly.instantiate(bytes, go.importObject);
      // registers self.gopherQuestRun, then waits forever (unless the runtime dies)
      go.run(result.instance).finally(() => { exited = true; });
      for (let i = 0; i < 200 && typeof self.gopherQuestRun !== "function"; i++) {
        await new Promise((r) => setTimeout(r, 10));
      }
      if (typeof self.gopherQuestRun !== "function") throw new Error("Go runner did not start");
    })();
  }
  return ready;
}

// What the Go runtime said when it stopped: the start of stderr, then its end.
function crashDetail() {
  if (!stderrHead || stderrTail.startsWith(stderrHead)) return stderrTail;
  return `${stderrHead}\n${stderrTail}`;
}

self.onmessage = async (e) => {
  const { id, code } = e.data || {};
  try {
    await load();
    if (code === undefined) {
      self.postMessage({ id, ready: true });
      return;
    }
    stderrHead = "";
    stderrTail = "";
    const json = exited ? undefined : self.gopherQuestRun(code);
    if (exited || typeof json !== "string") {
      self.postMessage({ id, crashed: true, detail: crashDetail() });
      return;
    }
    self.postMessage({ id, result: JSON.parse(json) });
  } catch (err) {
    // Deep recursion can overflow the browser's own stack before Go's.
    if (exited || /call stack/i.test(String(err && err.message))) {
      if (!exited) stderrTail = "stack overflow";
      self.postMessage({ id, crashed: true, detail: crashDetail() });
      return;
    }
    self.postMessage({ id, error: String((err && err.message) || err) });
  }
};
