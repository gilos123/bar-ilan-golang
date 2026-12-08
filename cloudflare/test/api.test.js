// Runs the Worker in Node against a throwaway local D1 database (Miniflare).
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { getPlatformProxy } from "wrangler";
import worker, { validate } from "../src/index.js";

let proxy;
let env;

before(async () => {
  proxy = await getPlatformProxy({ persist: false });
  env = proxy.env;
  for (const f of readdirSync(new URL("../migrations/", import.meta.url)).sort()) {
    const sql = readFileSync(new URL(`../migrations/${f}`, import.meta.url), "utf8");
    const stmts = sql.replace(/--.*$/gm, "").split(";").map((s) => s.trim()).filter(Boolean);
    await env.DB.batch(stmts.map((s) => env.DB.prepare(s)));
  }
});
after(() => proxy?.dispose());

const ORIGIN = "https://gilos123.github.io";
function call(method, path, body, origin = ORIGIN) {
  const init = { method, headers: { Origin: origin } };
  if (body !== undefined) {
    init.body = typeof body === "string" ? body : JSON.stringify(body);
    init.headers["Content-Type"] = "application/json";
  }
  return worker.fetch(new Request(`https://api.test${path}`, init), env);
}

test("health", async () => {
  const res = await call("GET", "/health");
  assert.equal(res.status, 200);
  assert.deepEqual(await res.json(), { ok: true });
  assert.equal(res.headers.get("Access-Control-Allow-Origin"), ORIGIN);
});

test("CORS only for allowed origins", async () => {
  let res = await call("OPTIONS", "/scores", undefined, "https://evil.example");
  assert.equal(res.status, 204);
  assert.equal(res.headers.get("Access-Control-Allow-Origin"), null);
  res = await call("OPTIONS", "/scores", undefined, "http://localhost:5173");
  assert.equal(res.headers.get("Access-Control-Allow-Origin"), "http://localhost:5173");
});

test("save scores, keep the best, rank players", async () => {
  let res = await call("POST", "/scores", { player: "aaaaaaaa-1", name: "  Dana  ", stars: 6, levels: 2 });
  assert.equal(res.status, 200);
  assert.deepEqual(await res.json(), { ok: true, rank: 1 });

  res = await call("POST", "/scores", { player: "bbbbbbbb-2", name: "גיל", stars: 9, levels: 3 });
  assert.deepEqual(await res.json(), { ok: true, rank: 1 });

  // A lower score from an old tab does not lower the saved one, but the name changes.
  res = await call("POST", "/scores", { player: "bbbbbbbb-2", name: "Gil", stars: 3, levels: 1 });
  assert.deepEqual(await res.json(), { ok: true, rank: 1 });

  res = await call("GET", "/leaderboard");
  assert.deepEqual(await res.json(), {
    players: [
      { name: "Gil", stars: 9, levels: 3 },
      { name: "Dana", stars: 6, levels: 2 },
    ],
  });
});

test("a player can leave", async () => {
  await call("POST", "/scores", { player: "cccccccc-3", name: "Temp", stars: 0, levels: 0 });
  let res = await call("DELETE", "/scores/cccccccc-3");
  assert.deepEqual(await res.json(), { ok: true });
  res = await call("GET", "/leaderboard");
  const names = (await res.json()).players.map((p) => p.name);
  assert.equal(names.includes("Temp"), false);
});

test("rejects bad input", async () => {
  let res = await call("POST", "/scores", "not json");
  assert.equal(res.status, 400);
  res = await call("POST", "/scores", { player: "x", name: "A", stars: 0, levels: 0 });
  assert.equal(res.status, 400);
  assert.equal(validate({ player: "aaaaaaaa", name: "<script>", stars: 0, levels: 0 }) !== null, true);
  assert.equal(validate({ player: "aaaaaaaa", name: "A".repeat(21), stars: 0, levels: 0 }) !== null, true);
  assert.equal(validate({ player: "aaaaaaaa", name: "Ok", stars: 7, levels: 2 }) !== null, true);
  assert.equal(validate({ player: "aaaaaaaa", name: "Ok", stars: 1.5, levels: 2 }) !== null, true);
  assert.equal(validate({ player: "aaaaaaaa", name: "Ok", stars: 6, levels: 2 }), null);
});

test("unknown path", async () => {
  const res = await call("GET", "/nope");
  assert.equal(res.status, 404);
});
