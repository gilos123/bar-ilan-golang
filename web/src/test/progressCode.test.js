import { describe, expect, it } from "vitest";
import { decodeProgress, encodeProgress } from "../progressCode.js";

describe("progress code", () => {
  it("round-trips stars, code with any letters, and the last level", () => {
    const p = { stars: { 1: 3, 2: 1 }, code: { 1: "package main // שלום 🥕" }, lastSeen: 2 };
    const code = encodeProgress(p);
    expect(code.startsWith("GQ1:")).toBe(true);
    // Line breaks and spaces from copy and paste are ignored.
    expect(decodeProgress(` ${code.slice(0, 10)}\n${code.slice(10)} `, [1, 2, 3])).toEqual(p);
  });

  it("drops unknown levels and impossible star counts", () => {
    const code = encodeProgress({ stars: { 1: 9, 2: 2, 99: 3 }, code: { 99: "x" }, lastSeen: 99 });
    expect(decodeProgress(code, [1, 2])).toEqual({ stars: { 2: 2 }, code: {}, lastSeen: 1 });
  });

  it("explains a broken code kindly", () => {
    expect(() => decodeProgress("hello", [1])).toThrow(/GQ1:/);
    expect(() => decodeProgress("GQ1:%%%", [1])).toThrow(/Copy the whole code/);
  });
});
