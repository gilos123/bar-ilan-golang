// Undo and redo for the code editor.
//
// The editor changes the text itself (Tab, auto-indent, Reset), and the
// browser's own undo can't follow those changes, so Ctrl+Z used to stop
// working. This keeps our own list of earlier versions of the code instead.

const MAX_STEPS = 200; // older steps are forgotten
const GROUP_MS = 1000; // typing within a second counts as one step

// A fresh, empty history for the code `text`.
export function newHistory(text) {
  return { undo: [], redo: [], current: text, kind: null, at: 0 };
}

// Records that the code changed to `next`. `kind` is "type" for plain typing
// (letters and spaces), "delete" for Backspace/Delete, or anything else for
// other edits. Typing or deleting in a row joins the step before it, so one
// Ctrl+Z takes back a whole word instead of one letter.
export function record(h, next, kind, now = Date.now()) {
  if (next === h.current) return h;
  const joins = (kind === "type" || kind === "delete") && kind === h.kind && now - h.at < GROUP_MS;
  const undo = joins ? h.undo : [...h.undo, h.current].slice(-MAX_STEPS);
  return { undo, redo: [], current: next, kind, at: now };
}

// Goes one step back. Returns the new history, or null when there is nothing to undo.
export function undo(h) {
  if (h.undo.length === 0) return null;
  const prev = h.undo[h.undo.length - 1];
  return { undo: h.undo.slice(0, -1), redo: [...h.redo, h.current], current: prev, kind: null, at: 0 };
}

// Goes one step forward again. Returns null when there is nothing to redo.
export function redo(h) {
  if (h.redo.length === 0) return null;
  const next = h.redo[h.redo.length - 1];
  return { undo: [...h.undo, h.current], redo: h.redo.slice(0, -1), current: next, kind: null, at: 0 };
}

// Where to put the cursor after undo or redo turned `from` into `to`: at the
// end of the part that changed, so the player sees what came back.
export function caretAfter(from, to) {
  let start = 0;
  while (start < from.length && start < to.length && from[start] === to[start]) start++;
  let end = 0;
  while (
    end < from.length - start && end < to.length - start &&
    from[from.length - 1 - end] === to[to.length - 1 - end]
  ) end++;
  return to.length - end;
}
