import { afterEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import Leaderboard from "../components/Leaderboard.jsx";

afterEach(() => vi.unstubAllGlobals());

describe("Leaderboard", () => {
  it("marks only my own row, and shows my place below the top 20", async () => {
    const rows = [
      { place: 1, name: "Dana", stars: 9, levels: 3, me: false },
      { place: 2, name: "Gil", stars: 6, levels: 2, me: false },
      { place: 23, name: "Gil", stars: 1, levels: 1, me: true },
    ];
    vi.stubGlobal("fetch", vi.fn(async () => ({ ok: true, status: 200, json: async () => rows })));
    render(<Leaderboard player={{ id: "abcdefgh-1", name: "Gil" }} onPlayer={() => {}} stars={1} levels={1} onClose={() => {}} />);

    const mine = await screen.findByText("(you)");
    const myRow = mine.closest("li");
    expect(myRow.textContent).toContain("23");
    expect(myRow.getAttribute("aria-current")).toBe("true");
    // The other Gil is not marked.
    expect(document.querySelectorAll("li.me")).toHaveLength(1);
    expect(screen.getByText("⋯")).toBeTruthy();
  });
});
