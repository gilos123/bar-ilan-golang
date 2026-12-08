// Service worker for the GitHub Pages build. It keeps the game, the level
// data and the Go runner (gq.wasm, several megabytes) in the browser's cache,
// so a return visit starts at once and the game works with no internet.
//
// build-pages.sh fills in VERSION (a hash of the build) and FILES (every file
// of the site). A new deploy changes VERSION, so the browser installs the new
// worker, which downloads the new files and deletes the old cache.
const VERSION = "__VERSION__";
const FILES = __FILES__;
const CACHE = `gopher-quest-${VERSION}`;

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE)
      .then((c) => c.addAll(FILES))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith("gopher-quest-") && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

// The page and levels.json: ask the network first so players see new levels
// and fixes, and fall back to the cache when offline. Everything else (the
// built JavaScript and CSS, the Go runner): use the cache first, because a new
// deploy gives them a new cache anyway. Other sites (the leaderboard server)
// are never touched.
self.addEventListener("fetch", (event) => {
  const req = event.request;
  const url = new URL(req.url);
  if (req.method !== "GET" || url.origin !== self.location.origin) return;
  const networkFirst = req.mode === "navigate" || url.pathname.endsWith("/levels.json");
  event.respondWith(networkFirst ? fromNetwork(req) : fromCache(req));
});

async function fromNetwork(req) {
  const cache = await caches.open(CACHE);
  try {
    const res = await fetch(req);
    if (res.ok) cache.put(req, res.clone());
    return res;
  } catch (err) {
    const hit = await cache.match(req, { ignoreSearch: true });
    if (hit) return hit;
    if (req.mode === "navigate") {
      const home = await cache.match("./");
      if (home) return home;
    }
    throw err;
  }
}

async function fromCache(req) {
  const cache = await caches.open(CACHE);
  const hit = await cache.match(req, { ignoreSearch: true });
  if (hit) return hit;
  const res = await fetch(req);
  if (res.ok) cache.put(req, res.clone());
  return res;
}
