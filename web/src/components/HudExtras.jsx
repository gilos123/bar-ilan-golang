import { RUNNER } from "../api.js";
import { useMuted, useRunnerStatus } from "../hooks.js";
import { play, setMuted } from "../sound.js";

// Button that turns the sound effects on and off.
export function SoundToggle() {
  const muted = useMuted();
  return (
    <button
      className="hud-pill icon-btn"
      onClick={() => {
        setMuted(!muted);
        if (muted) play("click");
      }}
      aria-pressed={!muted}
      aria-label={muted ? "Sound is off. Turn sound on" : "Sound is on. Turn sound off"}
      title={muted ? "Sound off" : "Sound on"}
    >
      <span aria-hidden="true">{muted ? "🔇" : "🔊"}</span>
    </button>
  );
}

// On the online version, shows how far the Go runner download has got.
// It disappears once Go is ready, so returning players never see it.
export function RunnerBadge() {
  const s = useRunnerStatus();
  if (RUNNER !== "wasm" || s.state === "ready" || s.state === "idle") return null;
  if (s.state === "error") {
    return (
      <span className="hud-pill runner-badge error" role="status">
        Go tools didn't load. Press Run to try again.
      </span>
    );
  }
  return (
    <span
      className="hud-pill runner-badge"
      role="progressbar"
      aria-label="Getting Go ready"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={s.pct}
      title="Gofi is downloading the Go tools. This only happens on your first visit."
    >
      <span className="runner-label">Getting Go ready</span>
      <span className="runner-track"><span className="runner-fill" style={{ width: `${s.pct}%` }} /></span>
      <b>{s.pct}%</b>
    </span>
  );
}
