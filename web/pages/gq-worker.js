// Web Worker that runs player Go code with the yaegi interpreter compiled to
// WebAssembly. The page kills and restarts this worker if a program runs too long,
// or if the Go runtime itself stops (a deadlock or a stack overflow ends it).
importScripts("wasm_exec.js");

let ready = null;
let exited = false;

// Keep the last lines the Go runtime writes to stderr, so a fatal error such as
// "all goroutines are asleep - deadlock!" can be shown to the player.
let stderrTail = "";
const decoder = new TextDecoder();
const writeSync = globalThis.fs.writeSync;
globalThis.fs.writeSync = function (fd, buf) {
  if (fd === 2) stderrTail = (stderrTail + decoder.decode(buf)).slice(-2000);
  return writeSync.call(this, fd, buf);
};

function load() {
  if (!ready) {
    ready = (async () => {
      const go = new Go();
      go.argv = ["gqwasm"];
      go.env = {};
      const resp = await fetch("gq.wasm");
      let result;
      if (WebAssembly.instantiateStreaming && resp.headers.get("content-type") === "application/wasm") {
        result = await WebAssembly.instantiateStreaming(resp, go.importObject);
      } else {
        result = await WebAssembly.instantiate(await resp.arrayBuffer(), go.importObject);
      }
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

self.onmessage = async (e) => {
  const { id, code } = e.data || {};
  try {
    await load();
    if (code === undefined) {
      self.postMessage({ id, ready: true });
      return;
    }
    stderrTail = "";
    const json = exited ? undefined : self.gopherQuestRun(code);
    if (exited || typeof json !== "string") {
      self.postMessage({ id, crashed: true, detail: stderrTail });
      return;
    }
    self.postMessage({ id, result: JSON.parse(json) });
  } catch (err) {
    // Deep recursion can overflow the browser's own stack before Go's.
    if (exited || /call stack/i.test(String(err && err.message))) {
      if (!exited) stderrTail = "stack overflow";
      self.postMessage({ id, crashed: true, detail: stderrTail });
      return;
    }
    self.postMessage({ id, error: String((err && err.message) || err) });
  }
};
