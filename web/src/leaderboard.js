// Talks to the optional leaderboard API (a Cloudflare Worker with a D1
// database, see cloudflare/). The build sets VITE_API_URL; without it the
// leaderboard is hidden and the game works exactly as before.
export const API_URL = (import.meta.env.VITE_API_URL || "").replace(/\/+$/, "");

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

async function call(path, init) {
  const res = await fetch(`${API_URL}${path}`, init);
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `the leaderboard answered ${res.status}`);
  return data;
}

export const fetchLeaderboard = () => call("/leaderboard").then((d) => d.players);

export const sendScore = (player, stars, levels) =>
  call("/scores", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ player: player.id, name: player.name, stars, levels }),
  });

export const leaveLeaderboard = (player) => call(`/scores/${player.id}`, { method: "DELETE" });
