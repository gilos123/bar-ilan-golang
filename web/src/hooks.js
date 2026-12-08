import { useEffect, useState } from "react";
import { isMuted, onMuted } from "./sound.js";
import { onRunnerStatus, runnerStatus } from "./wasmRunner.js";

export function useMuted() {
  const [m, setM] = useState(isMuted);
  useEffect(() => onMuted(setM), []);
  return m;
}

export function useRunnerStatus() {
  const [s, setS] = useState(runnerStatus);
  useEffect(() => onRunnerStatus(setS), []);
  return s;
}
