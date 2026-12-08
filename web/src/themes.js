// Where each level sits on the world map (in a 1000 x 640 viewBox) and how its scene looks.
export const MAP_W = 1000;
export const MAP_H = 640;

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
