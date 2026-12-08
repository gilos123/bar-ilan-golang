import { useEffect, useState } from "react";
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
