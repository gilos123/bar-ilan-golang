import { describe, expect, it } from "vitest";
import { render } from "@testing-library/react";
import { LevelScene } from "../components/Scenery.jsx";
import { themes } from "../themes.js";

describe("level scenes", () => {
  it("draws a scene for every level, including the Signal Citadel", () => {
    for (const t of Object.values(themes)) {
      const { container, unmount } = render(<LevelScene theme={t} />);
      expect(container.querySelector("svg.scene-svg")).not.toBeNull();
      unmount();
    }
  });

  it("has a theme for each security level 34-46", () => {
    for (let id = 34; id <= 46; id++) {
      expect(themes[id]?.props).toBeTruthy();
      expect(themes[id].y).toBeGreaterThan(1740);
    }
  });

  it("puts the AI security levels 47-55 in the Robot Workshop", () => {
    for (let id = 47; id <= 55; id++) {
      expect(themes[id]?.props).toBeTruthy();
      expect(themes[id].y).toBeGreaterThan(2440);
      expect(themes[id].dark).toBe(true);
      const { container, unmount } = render(<LevelScene theme={themes[id]} />);
      expect(container.querySelector(".bolt")).not.toBeNull();
      unmount();
    }
  });

  it("draws its own scene for the Track B levels 54 and 55", () => {
    const html = (id) => {
      const { container, unmount } = render(<LevelScene theme={themes[id]} />);
      const out = container.innerHTML;
      unmount();
      return out;
    };
    expect(themes[54].props).toBe("canary");
    expect(themes[55].props).toBe("tenantwall");
    expect(html(54)).not.toBe(html(53));
    expect(html(55)).not.toBe(html(53));
    expect(html(54)).not.toBe(html(55));
  });

  it("puts the Go library levels 56-63 in the Tool Library, each with its own scene", () => {
    const seen = new Set();
    for (let id = 56; id <= 63; id++) {
      expect(themes[id]?.props).toBeTruthy();
      expect(themes[id].y).toBeGreaterThan(2940);
      const { container, unmount } = render(<LevelScene theme={themes[id]} />);
      seen.add(container.innerHTML);
      unmount();
    }
    expect(seen.size).toBe(8);
  });

  it("puts the web and API levels 64-75 in the Web Works, each with its own scene", () => {
    const seen = new Set();
    for (let id = 64; id <= 75; id++) {
      expect(themes[id]?.props).toBeTruthy();
      expect(themes[id].y).toBeGreaterThan(3440);
      const { container, unmount } = render(<LevelScene theme={themes[id]} />);
      seen.add(container.innerHTML);
      unmount();
    }
    expect(seen.size).toBe(12);
  });
});
