// Turns the player's progress into a "progress code" they can copy to another
// device or browser, and back again. The code is the progress as JSON, in
// base64 so it survives copy and paste, with a "GQ1:" label in front.
// Nothing leaves the device: the player moves the code themselves.

const PREFIX = "GQ1:";
const MAX_CODE_CHARS = 64 * 1024; // the same limit as a program on the server

// encodeProgress makes a progress code from { stars, code, lastSeen }.
export function encodeProgress({ stars, code, lastSeen }) {
  const json = JSON.stringify({ v: 1, stars, code, lastSeen });
  const bytes = new TextEncoder().encode(json);
  let bin = "";
  for (const b of bytes) bin += String.fromCharCode(b);
  return PREFIX + btoa(bin);
}

// decodeProgress reads a progress code back. levelIds lists the levels that
// exist, so stars for unknown levels are dropped. Throws an Error with a
// friendly message when the code is broken.
export function decodeProgress(text, levelIds) {
  const raw = String(text || "").replace(/\s+/g, "");
  if (!raw.startsWith(PREFIX)) throw new Error("That doesn't look like a Gopher Quest progress code. It should start with GQ1:");
  let data;
  try {
    const bin = atob(raw.slice(PREFIX.length));
    const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
    data = JSON.parse(new TextDecoder().decode(bytes));
  } catch {
    throw new Error("Part of the progress code is missing or changed. Copy the whole code again.");
  }
  if (!data || data.v !== 1 || typeof data.stars !== "object" || data.stars === null) {
    throw new Error("Gofi can't read this progress code. Copy the whole code again.");
  }

  const known = new Set(levelIds.map(String));
  const stars = {};
  for (const [id, n] of Object.entries(data.stars)) {
    if (known.has(id) && Number.isInteger(n) && n >= 1 && n <= 3) stars[id] = n;
  }
  const code = {};
  for (const [id, src] of Object.entries(data.code || {})) {
    if (known.has(id) && typeof src === "string" && src.length <= MAX_CODE_CHARS) code[id] = src;
  }
  const lastSeen = known.has(String(data.lastSeen)) ? Number(data.lastSeen) : 1;
  return { stars, code, lastSeen };
}
