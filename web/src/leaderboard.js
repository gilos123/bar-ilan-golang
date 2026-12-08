// Talks to the optional leaderboard database on Supabase (see supabase/).
// web/.env sets VITE_SUPABASE_URL and VITE_SUPABASE_KEY (the public
// "publishable" key). Without them the leaderboard is hidden and the game
// works exactly as before.
const URL_ = (import.meta.env.VITE_SUPABASE_URL || "").replace(/\/+$/, "");
const KEY = import.meta.env.VITE_SUPABASE_KEY || "";
export const LEADERBOARD_ON = Boolean(URL_ && KEY);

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

// Calls a database function through Supabase's REST API.
async function rpc(fn, args = {}) {
  const res = await fetch(`${URL_}/rest/v1/rpc/${fn}`, {
    method: "POST",
    headers: { apikey: KEY, "Content-Type": "application/json" },
    body: JSON.stringify(args),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || `the leaderboard answered ${res.status}`);
  return data;
}

// The top 20 as [{ place, name, stars, levels, me }], plus the player's own row
// when they are lower down. `me` marks the player's row.
export async function fetchLeaderboard(player) {
  try {
    return await rpc("get_board", { player: player?.id ?? null });
  } catch {
    // The database may not have get_board yet (schema.sql not re-run).
    // Fall back to the older function and match the row by nickname.
    const rows = await rpc("get_leaderboard");
    return rows.map((r, i) => ({ ...r, place: i + 1, me: !!player && r.name === player.name }));
  }
}

export const sendScore = (player, stars, levels) =>
  rpc("submit_score", { player: player.id, player_name: player.name, stars, levels });

export const leaveLeaderboard = (player) => rpc("leave_leaderboard", { player: player.id });
