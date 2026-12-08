// Gopher Quest leaderboard API, a Cloudflare Worker backed by a D1 database.
//
//   GET  /health        -> { ok: true }
//   GET  /leaderboard   -> { players: [{ name, stars, levels }] }  (top 20)
//   POST /scores        <- { player, name, stars, levels }  -> { ok: true, rank }
//   DELETE /scores/:id  -> { ok: true }  (the player leaves the leaderboard)
//
// The game is a static site, so these scores are on trust: a player can send
// any numbers. The limits below only keep the data tidy.

const MAX_LEVELS = 100;
const TOP = 20;
const ID_RE = /^[A-Za-z0-9-]{8,64}$/;
const NAME_RE = /^[\p{L}\p{N} ._-]{1,20}$/u;

export default {
  async fetch(request, env) {
    const cors = corsHeaders(request, env);
    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: cors });
    }
    try {
      const { pathname } = new URL(request.url);
      if (pathname === "/health" && request.method === "GET") {
        return json({ ok: true }, 200, cors);
      }
      if (pathname === "/leaderboard" && request.method === "GET") {
        return json({ players: await topPlayers(env.DB) }, 200, cors);
      }
      if (pathname === "/scores" && request.method === "POST") {
        return await saveScore(request, env.DB, cors);
      }
      const del = pathname.match(/^\/scores\/([A-Za-z0-9-]+)$/);
      if (del && request.method === "DELETE") {
        if (!ID_RE.test(del[1])) return json({ error: "player id is invalid" }, 400, cors);
        await env.DB.prepare("DELETE FROM players WHERE id = ?").bind(del[1]).run();
        return json({ ok: true }, 200, cors);
      }
      return json({ error: "not found" }, 404, cors);
    } catch (err) {
      console.error(err);
      return json({ error: "something went wrong" }, 500, cors);
    }
  },
};

async function topPlayers(db) {
  const { results } = await db
    .prepare(
      "SELECT name, stars, levels FROM players ORDER BY stars DESC, levels DESC, updated_at ASC LIMIT ?",
    )
    .bind(TOP)
    .all();
  return results;
}

async function saveScore(request, db, cors) {
  let body;
  try {
    body = await request.json();
  } catch {
    return json({ error: "send JSON" }, 400, cors);
  }
  const problem = validate(body);
  if (problem) return json({ error: problem }, 400, cors);

  const name = body.name.trim().replace(/\s+/g, " ");
  // Keep the best numbers we have seen, so an old tab can't lower a score.
  await db
    .prepare(
      `INSERT INTO players (id, name, stars, levels) VALUES (?1, ?2, ?3, ?4)
       ON CONFLICT (id) DO UPDATE SET
         name = excluded.name,
         stars = max(players.stars, excluded.stars),
         levels = max(players.levels, excluded.levels),
         updated_at = datetime('now')`,
    )
    .bind(body.player, name, body.stars, body.levels)
    .run();

  const row = await db
    .prepare(
      `SELECT 1 + (SELECT count(*) FROM players o
                   WHERE o.stars > p.stars
                      OR (o.stars = p.stars AND o.levels > p.levels)) AS rank
       FROM players p WHERE p.id = ?`,
    )
    .bind(body.player)
    .first();
  return json({ ok: true, rank: row?.rank ?? null }, 200, cors);
}

export function validate(b) {
  if (!b || typeof b !== "object") return "send a JSON object";
  if (typeof b.player !== "string" || !ID_RE.test(b.player)) return "player id is missing or invalid";
  if (typeof b.name !== "string") return "name is missing";
  const name = b.name.trim().replace(/\s+/g, " ");
  if (!NAME_RE.test(name)) return "name must be 1 to 20 letters, digits, spaces, dots, dashes or underscores";
  if (!Number.isInteger(b.levels) || b.levels < 0 || b.levels > MAX_LEVELS) return "levels is out of range";
  if (!Number.isInteger(b.stars) || b.stars < 0 || b.stars > b.levels * 3) return "stars is out of range";
  return null;
}

function corsHeaders(request, env) {
  const origin = request.headers.get("Origin") || "";
  const allowed = (env.ALLOWED_ORIGINS || "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  const ok = allowed.includes(origin) || /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin);
  const h = {
    "Access-Control-Allow-Methods": "GET, POST, DELETE, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Max-Age": "86400",
    Vary: "Origin",
  };
  if (ok) h["Access-Control-Allow-Origin"] = origin;
  return h;
}

function json(data, status, headers) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { ...headers, "Content-Type": "application/json; charset=utf-8" },
  });
}
