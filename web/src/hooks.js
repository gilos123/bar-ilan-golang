import { useCallback, useEffect, useState } from "react";
import { isMuted, onMuted } from "./sound.js";
import { onRunnerStatus, runnerStatus } from "./wasmRunner.js";

// React hooks that re-render a component when a shared setting changes.

// useMuted returns true while the sound effects are off.
export function useMuted() {
  const [m, setM] = useState(isMuted);
  useEffect(() => onMuted(setM), []);
  return m;
}

// useRunnerStatus returns the in-browser Go runner's loading state (see wasmRunner.js).
export function useRunnerStatus() {
  const [s, setS] = useState(runnerStatus);
  useEffect(() => onRunnerStatus(setS), []);
  return s;
}

// The sizes the A− and A+ buttons step through, in pixels.
export const CODE_SIZES = [12, 13.5, 14.5, 16, 18, 20, 22];
const DEFAULT_CODE_SIZE = 14.5;
const SIZE_KEY = "gq-code-size";

// null means "never changed": the style sheet's size is used (smaller on phones).
function savedCodeSize() {
  try {
    const n = Number(localStorage.getItem(SIZE_KEY));
    return CODE_SIZES.includes(n) ? n : null;
  } catch {
    return null;
  }
}

// useCodeSize returns [size, bigger, smaller]: the editor's text size in
// pixels (null until the player changes it) and two functions that step it up
// or down. A function is null at the end of the range. The choice is
// remembered in this browser.
export function useCodeSize() {
  const [size, setSize] = useState(savedCodeSize);
  const i = CODE_SIZES.indexOf(size ?? DEFAULT_CODE_SIZE);
  const step = useCallback((d) => {
    setSize((s) => {
      const at = CODE_SIZES.indexOf(s ?? DEFAULT_CODE_SIZE);
      const next = CODE_SIZES[Math.min(CODE_SIZES.length - 1, Math.max(0, at + d))];
      try { localStorage.setItem(SIZE_KEY, String(next)); } catch { /* private mode: keep it for this visit */ }
      return next;
    });
  }, []);
  return [size, i < CODE_SIZES.length - 1 ? () => step(1) : null, i > 0 ? () => step(-1) : null];
}
