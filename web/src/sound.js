// Small sound effects made with the Web Audio API, so there are no audio files
// to download or license. The mute choice is saved in localStorage.
const KEY = "gopherquest.muted";

let ctx = null;
let muted = (() => {
  try { return localStorage.getItem(KEY) === "1"; } catch { return false; }
})();
const listeners = new Set();

export function isMuted() {
  return muted;
}

export function setMuted(next) {
  muted = next;
  try { localStorage.setItem(KEY, next ? "1" : "0"); } catch { /* private mode */ }
  listeners.forEach((fn) => fn(muted));
}

export function onMuted(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

function audio() {
  if (muted || typeof window === "undefined") return null;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  if (!ctx) ctx = new AC();
  if (ctx.state === "suspended") ctx.resume();
  return ctx;
}

// One short note: frequency in Hz, start offset and length in seconds.
function note(ac, freq, at, len, { type = "triangle", vol = 0.12, slideTo } = {}) {
  const t = ac.currentTime + at;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + len);
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(vol, t + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + len);
  osc.connect(gain).connect(ac.destination);
  osc.start(t);
  osc.stop(t + len + 0.02);
}

const SOUNDS = {
  click: (ac) => note(ac, 660, 0, 0.07, { type: "sine", vol: 0.08 }),
  run: (ac) => note(ac, 440, 0, 0.12, { type: "sine", vol: 0.08, slideTo: 700 }),
  wrong: (ac) => {
    note(ac, 330, 0, 0.14, { type: "square", vol: 0.05 });
    note(ac, 262, 0.13, 0.22, { type: "square", vol: 0.05 });
  },
  win: (ac) => {
    [523, 659, 784, 1047].forEach((f, i) => note(ac, f, i * 0.1, 0.22));
    note(ac, 1319, 0.42, 0.4, { vol: 0.1 });
  },
};

export function play(name) {
  try {
    const ac = audio();
    if (ac) SOUNDS[name]?.(ac);
  } catch { /* sound is a nice extra, never an error */ }
}
