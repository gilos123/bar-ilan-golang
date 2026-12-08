import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it, vi } from "vitest";

// Loads web/pages/sw.js with a fake browser around it and returns its event
// handlers, a fake cache and a switch for the network.
function loadWorker() {
  const src = readFileSync(resolve(__dirname, "../../pages/sw.js"), "utf8")
    .replace("__VERSION__", "v1")
    .replace("__FILES__", '["./", "gq.wasm", "levels.json"]');
  const store = new Map();
  const cache = {
    addAll: vi.fn(async (files) => files.forEach((f) => store.set(f, `cached ${f}`))),
    match: vi.fn(async (req) => store.get(typeof req === "string" ? req : new URL(req.url).pathname.slice(1)) ?? undefined),
    put: vi.fn(async (req, res) => store.set(new URL(req.url).pathname.slice(1), res)),
  };
  const net = { online: true };
  const handlers = {};
  const scope = {
    location: { origin: "https://site.test" },
    addEventListener: (type, fn) => { handlers[type] = fn; },
    skipWaiting: vi.fn(),
    clients: { claim: vi.fn() },
  };
  const cacheStorage = { open: async () => cache, keys: async () => ["gopher-quest-old", "gopher-quest-v1", "other"], delete: vi.fn() };
  const fakeFetch = vi.fn(async (req) => {
    if (!net.online) throw new TypeError("offline");
    return { ok: true, clone() { return `fresh ${req.url}`; }, body: `fresh ${req.url}` };
  });
  new Function("self", "caches", "fetch", src)(scope, cacheStorage, fakeFetch);
  // Sends a fetch event and resolves to what the worker answered (or null if it let the browser handle it).
  const request = async (url, mode = "cors", method = "GET") => {
    let answer = null;
    handlers.fetch({ request: { url, mode, method }, respondWith: (p) => { answer = p; } });
    return answer && (await answer);
  };
  return { handlers, caches: cacheStorage, cache, fetch: fakeFetch, net, request, store };
}

describe("service worker (offline play on GitHub Pages)", () => {
  it("caches every file on install and deletes only old game caches", async () => {
    const w = loadWorker();
    let done;
    w.handlers.install({ waitUntil: (p) => { done = p; } });
    await done;
    expect(w.cache.addAll).toHaveBeenCalledWith(["./", "gq.wasm", "levels.json"]);
    w.handlers.activate({ waitUntil: (p) => { done = p; } });
    await done;
    expect(w.caches.delete).toHaveBeenCalledTimes(1);
    expect(w.caches.delete).toHaveBeenCalledWith("gopher-quest-old");
  });

  it("serves the Go runner from the cache without the network", async () => {
    const w = loadWorker();
    w.store.set("gq.wasm", "cached gq.wasm");
    expect(await w.request("https://site.test/gq.wasm")).toBe("cached gq.wasm");
    expect(w.fetch).not.toHaveBeenCalled();
  });

  it("gets fresh levels when online and cached ones when offline", async () => {
    const w = loadWorker();
    w.store.set("levels.json", "cached levels");
    expect((await w.request("https://site.test/levels.json")).body).toBe("fresh https://site.test/levels.json");
    w.store.set("levels.json", "cached levels");
    w.net.online = false;
    expect(await w.request("https://site.test/levels.json")).toBe("cached levels");
  });

  it("falls back to the cached page for any address when offline", async () => {
    const w = loadWorker();
    w.store.set("./", "cached home");
    w.net.online = false;
    expect(await w.request("https://site.test/somewhere", "navigate")).toBe("cached home");
  });

  it("leaves the leaderboard server and non-GET requests alone", async () => {
    const w = loadWorker();
    expect(await w.request("https://gopher-quest-api.onrender.com/api/health")).toBeNull();
    expect(await w.request("https://site.test/gq.wasm", "cors", "POST")).toBeNull();
  });
});
