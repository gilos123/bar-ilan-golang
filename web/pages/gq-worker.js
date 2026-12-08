// Web Worker that runs player Go code with the yaegi interpreter compiled to
// WebAssembly. The page kills and restarts this worker if a program runs too long.
importScripts("wasm_exec.js");

let ready = null;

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
      go.run(result.instance); // registers self.gopherQuestRun, then waits forever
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
    const json = self.gopherQuestRun(code);
    self.postMessage({ id, result: JSON.parse(json) });
  } catch (err) {
    self.postMessage({ id, error: String((err && err.message) || err) });
  }
};
