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
});
