import { describe, expect, it } from "vitest";
import { caretAfter, newHistory, record, redo, undo } from "../editHistory.js";

describe("editHistory", () => {
  it("joins quick typing into one step and keeps other edits apart", () => {
    let h = newHistory("a");
    h = record(h, "ab", "type", 0);
    h = record(h, "abc", "type", 500); // same word
    h = record(h, "abc\n\t", "other", 600); // auto-indent
    h = record(h, "abc\n\tx", "type", 5000); // a pause starts a new step
    const steps = [];
    for (let u = undo(h); u; u = undo(u)) steps.push(u.current);
    expect(steps).toEqual(["abc\n\t", "abc", "a"]);
  });

  it("redoes what was undone, and new typing clears redo", () => {
    let h = record(newHistory(""), "hi", "other");
    h = undo(h);
    expect(h.current).toBe("");
    h = redo(h);
    expect(h.current).toBe("hi");
    expect(redo(h)).toBeNull();
    h = record(undo(h), "yo", "other");
    expect(h.redo).toEqual([]);
  });

  it("puts the cursor at the end of the change", () => {
    expect(caretAfter("a", "abc")).toBe(3);
    expect(caretAfter("abcd", "ad")).toBe(1);
  });
});
