import { afterEach, describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen } from "@testing-library/react";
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

  it("asks the Go server's API, never the database", async () => {
    const fetchMock = vi.fn(async (url) => ({
      ok: true, status: 200,
      json: async () => (String(url).includes("/api/score") ? { rank: 1 } : []),
    }));
    vi.stubGlobal("fetch", fetchMock);
    render(<Leaderboard player={null} onPlayer={() => {}} stars={3} levels={1} onClose={() => {}} />);
    await screen.findByLabelText(/nickname/i);
    expect(fetchMock.mock.calls[0][0]).toBe("/api/leaderboard");

    fireEvent.change(screen.getByLabelText(/nickname/i), { target: { value: " Gil " } });
    await act(async () => { fireEvent.submit(screen.getByLabelText(/nickname/i).closest("form")); });
    const [url, opts] = fetchMock.mock.calls.find(([u]) => u === "/api/score");
    expect(JSON.parse(opts.body)).toMatchObject({ name: "Gil", stars: 3, levels: 1 });
    expect(url).toBe("/api/score");
    expect(fetchMock.mock.calls.some(([u]) => /supabase|rest\/v1/.test(String(u)))).toBe(false);
  });

  it("says the server is waking up when the board is slow", async () => {
    vi.useFakeTimers();
    vi.stubGlobal("fetch", vi.fn(() => new Promise(() => {})));
    render(<Leaderboard player={null} onPlayer={() => {}} stars={0} levels={0} onClose={() => {}} />);
    expect(screen.getByRole("status").textContent).toBe("Loading…");
    act(() => { vi.advanceTimersByTime(3500); });
    expect(screen.getByRole("status").textContent).toMatch(/waking up/);
    vi.useRealTimers();
  });
});
