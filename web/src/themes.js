// Where each level sits on the world map (in a 1000 x 4040 viewBox) and how its scene looks.
// Levels 1-10 are in the green valley at the top (y < 640). Levels 11-22 continue
// south into the Autumn Lands, levels 23-33 along the Starlight Coast and its islands, and the security
// levels 34-46 in the Signal Citadel across the sea (y > 1740), and the AI security levels 47-55 in the
// Robot Workshop below it (y > 2440), the Go library levels 56-63 in the Tool Library (y > 2940), and
// the web and API levels 64-75 in the Web Works at the bottom (y > 3440). `dark: true` gives a level
// scene a night sky.
export const MAP_W = 1000;
export const MAP_H = 4040;

export const themes = {
  1: { place: "The Burrow", x: 95, y: 548, sky: ["#ffd9a8", "#ffeccf"], ground: "#a8744a", props: "burrow" },
  2: { place: "Packing Hut", x: 235, y: 470, sky: ["#bfe7ff", "#e9f7ff"], ground: "#7cc576", props: "hills" },
  3: { place: "Carrot Market", x: 370, y: 548, sky: ["#ffe9a8", "#fff6d8"], ground: "#8fcf6a", props: "market" },
  4: { place: "Troll Bridge", x: 520, y: 470, sky: ["#cfe8ff", "#eef7ff"], ground: "#6dbb6d", props: "bridge" },
  5: { place: "Stepping Stones", x: 640, y: 372, sky: ["#bde6f5", "#e8f8ff"], ground: "#5fb0d8", props: "river" },
  6: { place: "Owl Tower", x: 470, y: 280, sky: ["#2a2f5a", "#5a5d9c"], ground: "#3d5a48", props: "night" },
  7: { place: "Berry Forest", x: 285, y: 220, sky: ["#cdeccf", "#eef9ee"], ground: "#3f8f4f", props: "forest" },
  8: { place: "Map Maker's Hill", x: 450, y: 120, sky: ["#ffe0c7", "#fff2e6"], ground: "#a3c46b", props: "hills" },
  9: { place: "Gopherville", x: 660, y: 170, sky: ["#d6ecff", "#f1f8ff"], ground: "#88c070", props: "village" },
  10: { place: "Gate of Errors", x: 845, y: 175, sky: ["#ffc7b3", "#ffe8dc"], ground: "#8a7f74", props: "castle" },
  11: { place: "Weather Hill", x: 900, y: 395, sky: ["#a9d4f0", "#e4f3ff"], ground: "#7cbf6a", props: "windy" },
  12: { place: "Carrot Mine", x: 860, y: 600, sky: ["#f4d3a1", "#fff0d6"], ground: "#9c7650", props: "mine" },
  13: { place: "Sign Workshop", x: 700, y: 730, sky: ["#ffe3b0", "#fff6e2"], ground: "#c9b45a", props: "signs" },
  14: { place: "Scroll Library", x: 520, y: 800, sky: ["#e6dcff", "#f7f3ff"], ground: "#b3a56a", props: "library" },
  15: { place: "Harvest Barn", x: 330, y: 740, sky: ["#ffd8a8", "#fff1dc"], ground: "#d2a94f", props: "barn" },
  16: { place: "Pebble Pond", x: 140, y: 820, sky: ["#c4ecf2", "#effcff"], ground: "#9fc46b", props: "pond" },
  17: { place: "Wagon Workshop", x: 130, y: 990, sky: ["#ffe1c2", "#fff4e8"], ground: "#c49a5a", props: "wagon" },
  18: { place: "Critter Choir", x: 300, y: 1070, sky: ["#ffd0a6", "#ffefdf"], ground: "#c98a3e", props: "autumn" },
  19: { place: "Lantern Shop", x: 470, y: 990, sky: ["#2d2350", "#6a4f8f"], ground: "#5a4a3a", props: "lanterns", dark: true },
  20: { place: "Echo Cave", x: 640, y: 1080, sky: ["#1f2a44", "#4d5f80"], ground: "#5e5a55", props: "cave", dark: true },
  21: { place: "Race Track", x: 800, y: 980, sky: ["#bfe7ff", "#eef9ff"], ground: "#d08b4f", props: "podium" },
  22: { place: "Gopher Peak", x: 915, y: 820, sky: ["#9fd0f5", "#e8f5ff"], ground: "#e8eef2", props: "summit" },
  23: { place: "Harbor Gate", x: 950, y: 1250, sky: ["#bfe7ff", "#eef9ff"], ground: "#e9d29a", props: "harbor" },
  24: { place: "Fish Market", x: 780, y: 1295, sky: ["#ffe9a8", "#fff6d8"], ground: "#e9d29a", props: "fishmarket" },
  25: { place: "Shell Beach", x: 600, y: 1250, sky: ["#ffd9c2", "#fff0e6"], ground: "#f0dca6", props: "shells" },
  26: { place: "Tide Pools", x: 420, y: 1300, sky: ["#c4ecf2", "#effcff"], ground: "#d9c48e", props: "tidepools" },
  27: { place: "Lighthouse", x: 230, y: 1260, sky: ["#2a2f5a", "#5a5d9c"], ground: "#c9b37e", props: "lighthouse", dark: true },
  28: { place: "Bottle Bay", x: 95, y: 1400, sky: ["#bfe7ff", "#e9f8ff"], ground: "#f0dca6", props: "bottles" },
  29: { place: "Shipyard", x: 240, y: 1515, sky: ["#d6ecff", "#f1f8ff"], ground: "#b8935f", props: "shipyard" },
  30: { place: "Coral Reef", x: 420, y: 1450, sky: ["#9fe0f0", "#e0fbff"], ground: "#2f8fb8", props: "coral" },
  31: { place: "Treasure Island", x: 600, y: 1565, sky: ["#ffe3b0", "#fff6e2"], ground: "#f0dca6", props: "island" },
  32: { place: "Fishing Fleet", x: 780, y: 1475, sky: ["#bfe7ff", "#eef9ff"], ground: "#3e95c4", props: "fleet" },
  33: { place: "Starlight Port", x: 925, y: 1610, sky: ["#141a3a", "#3d3f7a"], ground: "#2c4a6a", props: "port", dark: true },
  34: { place: "Gate Ledger", x: 820, y: 1820, sky: ["#1b2340", "#3b4a78"], ground: "#4a5670", props: "ledger", dark: true },
  35: { place: "Scope Gate", x: 620, y: 1790, sky: ["#1b2340", "#3b4a78"], ground: "#4a5670", props: "scope", dark: true },
  36: { place: "Practice Range", x: 420, y: 1830, sky: ["#14203a", "#2f4f6f"], ground: "#3d4b63", props: "sweep", dark: true },
  37: { place: "Bell Tower", x: 210, y: 1880, sky: ["#1b2340", "#3b4a78"], ground: "#4a5670", props: "bells", dark: true },
  38: { place: "The Watchtower", x: 110, y: 2030, sky: ["#101830", "#2c3a66"], ground: "#3d4b63", props: "watchtower", dark: true },
  39: { place: "Shield Hall", x: 300, y: 2080, sky: ["#1b2340", "#3b4a78"], ground: "#4a5670", props: "shield", dark: true },
  40: { place: "Echo Square", x: 500, y: 2030, sky: ["#1f1b40", "#4a3b78"], ground: "#4a5670", props: "echo", dark: true },
  41: { place: "Login Hall", x: 700, y: 2070, sky: ["#14203a", "#2f4f6f"], ground: "#3d4b63", props: "login", dark: true },
  42: { place: "Citadel Gate", x: 890, y: 2040, sky: ["#1b2340", "#3b4a78"], ground: "#4a5670", props: "gatefilter", dark: true },
  43: { place: "Hash Vault", x: 880, y: 2230, sky: ["#101830", "#2c3a66"], ground: "#3d4b63", props: "hashes", dark: true },
  44: { place: "Key Forge", x: 680, y: 2280, sky: ["#2a1b30", "#6a3b5a"], ground: "#4a4050", props: "forge", dark: true },
  45: { place: "Byte Archive", x: 470, y: 2240, sky: ["#1b2340", "#3b4a78"], ground: "#4a5670", props: "magic", dark: true },
  46: { place: "Night Watch Keep", x: 250, y: 2300, sky: ["#0c1226", "#28305c"], ground: "#2f3a52", props: "nightwatch", dark: true },
  47: { place: "Reading Room", x: 120, y: 2520, sky: ["#1d1838", "#4a3a7a"], ground: "#4b4166", props: "sneaky", dark: true },
  48: { place: "Guard Desk", x: 330, y: 2580, sky: ["#1d1838", "#4a3a7a"], ground: "#4b4166", props: "promptguard", dark: true },
  49: { place: "Ink Room", x: 550, y: 2530, sky: ["#161433", "#3a3270"], ground: "#433a5c", props: "ink", dark: true },
  50: { place: "Key Locker", x: 770, y: 2580, sky: ["#1d1838", "#4a3a7a"], ground: "#4b4166", props: "scrubber", dark: true },
  51: { place: "Tool Shed", x: 900, y: 2710, sky: ["#1d1838", "#4a3a7a"], ground: "#4b4166", props: "toolgate", dark: true },
  52: { place: "Model Vault", x: 680, y: 2790, sky: ["#161433", "#3a3270"], ground: "#433a5c", props: "modelseal", dark: true },
  53: { place: "Power Meter", x: 430, y: 2810, sky: ["#100e26", "#2e2860"], ground: "#3a3252", props: "tokens", dark: true },
  54: { place: "Bell Loft", x: 240, y: 2790, sky: ["#161433", "#3a3270"], ground: "#433a5c", props: "canary", dark: true },
  55: { place: "Tenant Wall", x: 90, y: 2730, sky: ["#1d1838", "#4a3a7a"], ground: "#4b4166", props: "tenantwall", dark: true },
  56: { place: "Link Desk", x: 150, y: 3020, sky: ["#f3dfc0", "#fff4e2"], ground: "#8a5a3b", props: "links" },
  57: { place: "Byte Shelf", x: 380, y: 3070, sky: ["#f3dfc0", "#fff4e2"], ground: "#8a5a3b", props: "packets" },
  58: { place: "API Counter", x: 610, y: 3010, sky: ["#e6dcff", "#f7f3ff"], ground: "#7a5a43", props: "apiscout" },
  59: { place: "Token Room", x: 850, y: 3060, sky: ["#f3dfc0", "#fff4e2"], ground: "#8a5a3b", props: "jwt" },
  60: { place: "Cookie Pantry", x: 880, y: 3230, sky: ["#ffe3c2", "#fff3e4"], ground: "#9a6a43", props: "cookies" },
  61: { place: "Log Archive", x: 640, y: 3290, sky: ["#2d2350", "#6a4f8f"], ground: "#5a4a3a", props: "loghunt", dark: true },
  62: { place: "Crew Hall", x: 400, y: 3240, sky: ["#e6dcff", "#f7f3ff"], ground: "#7a5a43", props: "crew" },
  63: { place: "Stop Gate", x: 160, y: 3310, sky: ["#2d2350", "#6a4f8f"], ground: "#5a4a3a", props: "stopsign", dark: true },
  64: { place: "Mirror Hall", x: 130, y: 3520, sky: ["#d4f1ee", "#f0fbfa"], ground: "#4f7f86", props: "corsmirror" },
  65: { place: "Bakery Stall", x: 350, y: 3570, sky: ["#d4f1ee", "#f0fbfa"], ground: "#4f7f86", props: "cookieprefix" },
  66: { place: "Spider Bridge", x: 580, y: 3510, sky: ["#d4f1ee", "#f0fbfa"], ground: "#4f7f86", props: "crawler" },
  67: { place: "Blueprint Room", x: 820, y: 3560, sky: ["#d4f1ee", "#f0fbfa"], ground: "#4f7f86", props: "specdiff" },
  68: { place: "Token Gate", x: 880, y: 3720, sky: ["#d4f1ee", "#f0fbfa"], ground: "#4f7f86", props: "strictgate" },
  69: { place: "Signpost Tower", x: 660, y: 3770, sky: ["#123040", "#2f5f6f"], ground: "#2f4f56", props: "discovery", dark: true },
  70: { place: "Role Board", x: 430, y: 3730, sky: ["#d4f1ee", "#f0fbfa"], ground: "#4f7f86", props: "rolematrix" },
  71: { place: "Query Well", x: 190, y: 3780, sky: ["#d4f1ee", "#f0fbfa"], ground: "#4f7f86", props: "querydepth" },
  72: { place: "Wire Loom", x: 130, y: 3930, sky: ["#d4f1ee", "#f0fbfa"], ground: "#4f7f86", props: "wireloom" },
  73: { place: "Chat Tower", x: 370, y: 3970, sky: ["#123040", "#2f5f6f"], ground: "#2f4f56", props: "frames", dark: true },
  74: { place: "Lock Smithy", x: 620, y: 3920, sky: ["#d4f1ee", "#f0fbfa"], ground: "#4f7f86", props: "tlsgrade" },
  75: { place: "Test Track", x: 860, y: 3960, sky: ["#d4f1ee", "#f0fbfa"], ground: "#4f7f86", props: "regression" },
};

export function themeFor(id) {
  return themes[id] || themes[1];
}

// A smooth path through the level nodes (Catmull-Rom turned into cubic Béziers).
export function trailPath(ids) {
  const pts = ids.map((id) => themeFor(id));
  if (pts.length < 2) return "";
  let d = `M ${pts[0].x} ${pts[0].y}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] || pts[i];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[i + 2] || p2;
    const c1x = p1.x + (p2.x - p0.x) / 6;
    const c1y = p1.y + (p2.y - p0.y) / 6;
    const c2x = p2.x - (p3.x - p1.x) / 6;
    const c2y = p2.y - (p3.y - p1.y) / 6;
    d += ` C ${c1x} ${c1y}, ${c2x} ${c2y}, ${p2.x} ${p2.y}`;
  }
  return d;
}
