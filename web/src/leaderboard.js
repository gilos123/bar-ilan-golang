// Talks to the leaderboard API of the Go server (main.go, internal/leaderboard).
// The Go server keeps the scores in Supabase; the browser never talks to the
// database itself.
//
// Local server (`go run .`): the API is on the same site, at /api/.
// GitHub Pages: web/.env sets VITE_API_URL to the hosted Go server on Render.
// Without it the leaderboard is hidden and the game works exactly as before.
const SAME_SITE = import.meta.env.VITE_RUNNER !== "wasm";
export const API_URL = SAME_SITE ? "" : (import.meta.env.VITE_API_URL || "").replace(/\/+$/, "");
export const LEADERBOARD_ON = SAME_SITE || Boolean(API_URL);

const PLAYER_KEY = "gopherquest.player";

// { id, name } once the player joined the leaderboard, otherwise null.
export function loadPlayer() {
  try {
    const p = JSON.parse(localStorage.getItem(PLAYER_KEY));
    if (p && typeof p.id === "string" && typeof p.name === "string") return p;
  } catch { /* ignore broken storage */ }
  return null;
}

export function savePlayer(p) {
  try {
    if (p) localStorage.setItem(PLAYER_KEY, JSON.stringify(p));
    else localStorage.removeItem(PLAYER_KEY);
  } catch { /* private mode */ }
}

export function newPlayerId() {
  if (crypto.randomUUID) return crypto.randomUUID();
  return Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => b.toString(16).padStart(2, "0")).join("");
}

// Calls the Go server's API and returns its JSON answer.
async function api(path, body) {
  const res = await fetch(`${API_URL}/api/${path}`, body === undefined ? undefined : {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `the leaderboard answered ${res.status}`);
  return data;
}

// The free server sleeps when nobody plays and takes up to a minute to wake.
// The game pings it when it opens, so it is usually awake by the time the
// player looks at the leaderboard.
export function wakeServer() {
  if (API_URL) fetch(`${API_URL}/api/health`).catch(() => {});
}

// The top 20 as [{ place, name, stars, levels, me }], plus the player's own row
// when they are lower down. `me` marks the player's row.
export const fetchLeaderboard = (player) =>
  api(`leaderboard${player ? `?player=${encodeURIComponent(player.id)}` : ""}`);

export const sendScore = (player, stars, levels) =>
  api("score", { player: player.id, name: player.name, stars, levels });

export const leaveLeaderboard = (player) => api("leave", { player: player.id });
