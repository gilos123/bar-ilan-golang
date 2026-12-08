import { describe, expect, it } from "vitest";
import { MAP_H, MAP_W, themes, trailPath } from "../themes.js";

describe("themes", () => {
  it("places every level inside the map", () => {
    const ids = Object.keys(themes).map(Number);
    expect(ids).toEqual(Array.from({ length: ids.length }, (_, i) => i + 1));
    for (const t of Object.values(themes)) {
      expect(t.x).toBeGreaterThan(0);
      expect(t.x).toBeLessThan(MAP_W);
      expect(t.y).toBeGreaterThan(0);
      expect(t.y).toBeLessThan(MAP_H);
      expect(t.place).toBeTruthy();
    }
  });

  it("draws a trail through the levels", () => {
    expect(trailPath([1])).toBe("");
    expect(trailPath([1, 2, 3]).match(/C /g)).toHaveLength(2);
  });
});
