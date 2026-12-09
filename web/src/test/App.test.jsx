import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import App from "../App.jsx";

// Two tiny levels, shaped like GET /api/levels answers.
const LEVELS = [1, 2].map((id) => ({
  id,
  title: `Level title ${id}`,
  concept: "fmt.Println",
  story: `Story ${id}`,
  lesson: "Use fmt.Println(\"hi\").",
  task: "Print hi",
  starter: "package main\n",
  hint: "fmt.Println",
  expectedOutput: "hi",
}));

// A fake server: the level list, and a /api/run that answers `runAnswer`.
let runAnswer;
beforeEach(() => {
  runAnswer = { stage: "ok", output: "hi\n", passed: true, expected: "hi" };
  vi.stubGlobal("fetch", vi.fn(async (url) => {
    const body = String(url).includes("/api/levels") ? LEVELS : String(url).includes("/api/run") ? runAnswer : [];
    return { ok: true, status: 200, json: async () => body };
  }));
});
afterEach(() => vi.unstubAllGlobals());

describe("App", () => {
  it("goes from the title to the map to a level, and wins it", async () => {
    render(<App />);
    fireEvent.click(await screen.findByText("Start the quest"));

    // Every level is open; level 1 is marked as the next one to play.
    expect(screen.getByRole("button", { name: /Level 1: Level title 1, next/ })).toBeTruthy();
    expect(screen.getByRole("button", { name: /Level 2: Level title 2, open/ })).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: /Level 1:/ }));
    expect(screen.getByRole("heading", { name: "Level title 1" })).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "▶ Run" }));
    const dialog = await screen.findByRole("dialog", { name: "Level complete!" }, { timeout: 3000 });
    expect(dialog.textContent).toContain("Next level");
    // The stars are saved in the browser.
    expect(JSON.parse(localStorage.getItem("gopherquest.v2")).stars).toEqual({ 1: 3 });
  });

  it("lets the player start any level without finishing the ones before it", async () => {
    render(<App />);
    fireEvent.click(await screen.findByText("Start the quest"));
    fireEvent.click(screen.getByRole("button", { name: /Level 2:/ }));
    expect(screen.getByRole("heading", { name: "Level title 2" })).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "▶ Run" }));
    // Level 2 is the last one, but level 1 is not done, so the quest is not complete yet.
    const dialog = await screen.findByRole("dialog", { name: "Level complete!" }, { timeout: 3000 });
    expect(dialog.textContent).toContain("1 level still waits for you");
    // Stars for a level played out of order are saved like any other.
    expect(JSON.parse(localStorage.getItem("gopherquest.v2")).stars).toEqual({ 2: 3 });
  });

  it("shows a kind hint when the output is wrong", async () => {
    runAnswer = { stage: "ok", output: "Hi\n", passed: false, expected: "hi" };
    render(<App />);
    fireEvent.click(await screen.findByText("Start the quest"));
    fireEvent.click(screen.getByRole("button", { name: /Level 1:/ }));
    fireEvent.click(screen.getByRole("button", { name: "▶ Run" }));
    expect(await screen.findByText(/only differs in capital letters/)).toBeTruthy();
  });
});
