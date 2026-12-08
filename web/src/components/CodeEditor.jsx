import { useEffect, useMemo, useRef } from "react";
import { caretAfter, newHistory, record, redo, undo } from "../editHistory.js";

const KEYWORDS = new Set([
  "break", "case", "chan", "const", "continue", "default", "defer", "else", "fallthrough", "for", "func",
  "go", "goto", "if", "import", "interface", "map", "package", "range", "return", "select", "struct",
  "switch", "type", "var",
]);
const TYPES = new Set(["int", "string", "bool", "float64", "error", "byte", "rune", "any", "int64", "uint"]);
const CONSTS = new Set(["true", "false", "nil", "iota"]);

// A tiny Go tokenizer, good enough to colour beginner programs.
const TOKEN_RE = /(\/\/[^\n]*|\/\*[\s\S]*?\*\/)|("(?:[^"\\\n]|\\.)*"?|`[^`]*`?|'(?:[^'\\\n]|\\.)*'?)|(\b\d+(?:\.\d+)?\b)|([A-Za-z_]\w*)(?=\s*\()|([A-Za-z_]\w*)|(:=|[-+*/%=<>!&|]+)/g;

function highlight(code) {
  const out = [];
  let last = 0;
  let m;
  TOKEN_RE.lastIndex = 0;
  while ((m = TOKEN_RE.exec(code))) {
    if (m.index > last) out.push(code.slice(last, m.index));
    const [text, comment, str, num, call, word, op] = m;
    let cls = null;
    if (comment) cls = "tk-comment";
    else if (str) cls = "tk-string";
    else if (num) cls = "tk-number";
    else if (call) cls = KEYWORDS.has(call) ? "tk-keyword" : TYPES.has(call) ? "tk-type" : "tk-call";
    else if (word) cls = KEYWORDS.has(word) ? "tk-keyword" : TYPES.has(word) ? "tk-type" : CONSTS.has(word) ? "tk-const" : null;
    else if (op) cls = "tk-op";
    out.push(cls ? <span key={m.index} className={cls}>{text}</span> : text);
    last = m.index + text.length;
  }
  if (last < code.length) out.push(code.slice(last));
  // A trailing newline needs a character after it or the last line collapses.
  out.push("\n");
  return out;
}

// Sorts a browser edit into "type", "delete" or "other" for the undo history.
function inputKind(ev) {
  const t = ev?.inputType || "";
  if (t === "insertText" && ev.data && !ev.data.includes("\n")) return "type";
  if (t.startsWith("deleteContent")) return "delete";
  return "other";
}

// A small code editor with no library: a transparent <textarea> where the
// player types, laid exactly on top of a <pre> that shows the same text in
// colour. Line numbers sit in a gutter on the left, and errorLine is marked red.
export default function CodeEditor({ value, onChange, onRun, errorLine }) {
  const taRef = useRef(null);
  const preRef = useRef(null);
  const gutterRef = useRef(null);
  const lines = value.split("\n").length;
  const colored = useMemo(() => highlight(value), [value]);

  // Undo and redo history (see editHistory.js). A ref, because changing it
  // never needs a re-render: the new code arrives through `value`.
  const hist = useRef(null);
  if (hist.current === null) hist.current = newHistory(value);

  // The code also changes from outside, for example the Reset button.
  // Record that too, so Reset can be undone.
  useEffect(() => {
    if (value !== hist.current.current) hist.current = record(hist.current, value, "other");
  }, [value]);

  // Puts the cursor at `pos` once React has shown the new text.
  const placeCaret = (pos) => {
    const ta = taRef.current;
    requestAnimationFrame(() => {
      ta.selectionStart = ta.selectionEnd = pos;
    });
  };

  // Every change the editor makes goes through here, so it lands in the history.
  const emit = (next, kind, caret) => {
    hist.current = record(hist.current, next, kind);
    onChange(next);
    if (caret !== undefined) placeCaret(caret);
  };

  // Ctrl+Z (undo) and Ctrl+Shift+Z or Ctrl+Y (redo).
  const step = (dir) => {
    const before = hist.current.current;
    const h = dir === "undo" ? undo(hist.current) : redo(hist.current);
    if (!h) return;
    hist.current = h;
    onChange(h.current);
    placeCaret(caretAfter(before, h.current));
  };

  // Undo from the browser's Edit menu or right-click menu arrives as a
  // "beforeinput" event instead of a key press. Send it to our history too.
  const stepRef = useRef(step);
  stepRef.current = step;
  useEffect(() => {
    const ta = taRef.current;
    const onBeforeInput = (e) => {
      if (e.inputType === "historyUndo" || e.inputType === "historyRedo") {
        e.preventDefault();
        stepRef.current(e.inputType === "historyUndo" ? "undo" : "redo");
      }
    };
    ta.addEventListener("beforeinput", onBeforeInput);
    return () => ta.removeEventListener("beforeinput", onBeforeInput);
  }, []);

  // Keep the coloured copy and the line numbers lined up with the textarea.
  const syncScroll = () => {
    const ta = taRef.current;
    if (preRef.current) {
      preRef.current.scrollTop = ta.scrollTop;
      preRef.current.scrollLeft = ta.scrollLeft;
    }
    if (gutterRef.current) gutterRef.current.scrollTop = ta.scrollTop;
  };

  // Replaces the selection with text and puts the cursor after it.
  const insert = (text) => {
    const ta = taRef.current;
    const { selectionStart: a, selectionEnd: b } = ta;
    emit(value.slice(0, a) + text + value.slice(b), "other", a + text.length);
  };

  const onKeyDown = (e) => {
    const mod = e.ctrlKey || e.metaKey;
    const key = e.key.toLowerCase();
    if (mod && !e.altKey && (key === "z" || key === "y")) {
      e.preventDefault();
      step(key === "z" && !e.shiftKey ? "undo" : "redo");
    } else if (mod && e.key === "Enter") {
      e.preventDefault();
      onRun();
    } else if (e.key === "Tab" && !e.shiftKey && !e.ctrlKey && !e.metaKey && !e.altKey) {
      e.preventDefault();
      insert("\t");
    } else if (e.key === "Enter" && !e.shiftKey) {
      // Keep indentation, and indent one more level after { or (
      const a = e.currentTarget.selectionStart;
      const lineStart = value.lastIndexOf("\n", a - 1) + 1;
      const line = value.slice(lineStart, a);
      let indent = (line.match(/^[\t ]*/) || [""])[0];
      if (/[{(]\s*$/.test(line)) indent += "\t";
      e.preventDefault();
      insert("\n" + indent);
    } else if (e.key === "}" ) {
      // Outdent a closing brace typed on an otherwise empty line.
      const ta = e.currentTarget;
      const a = ta.selectionStart;
      const lineStart = value.lastIndexOf("\n", a - 1) + 1;
      const before = value.slice(lineStart, a);
      if (/^\t+$/.test(before) && ta.selectionStart === ta.selectionEnd) {
        e.preventDefault();
        emit(value.slice(0, a - 1) + "}" + value.slice(a), "other", a);
      }
    }
  };

  return (
    <div className="code-editor">
      <pre className="code-gutter" ref={gutterRef} aria-hidden="true">
        {Array.from({ length: lines }, (_, i) => (
          <span key={i} className={errorLine === i + 1 ? "gutter-line err" : "gutter-line"}>{i + 1}{"\n"}</span>
        ))}
      </pre>
      <div className="code-area">
        <pre className="code-highlight" ref={preRef} aria-hidden="true">{colored}</pre>
        <textarea
          ref={taRef}
          className="code-input"
          value={value}
          onChange={(e) => emit(e.target.value, inputKind(e.nativeEvent))}
          onKeyDown={onKeyDown}
          onScroll={syncScroll}
          spellCheck={false}
          autoCapitalize="off"
          autoComplete="off"
          autoCorrect="off"
          aria-label="Go code editor"
        />
      </div>
    </div>
  );
}
