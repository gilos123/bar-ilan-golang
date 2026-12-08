import { useMemo, useRef } from "react";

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

// A small code editor with no library: a transparent <textarea> where the
// player types, laid exactly on top of a <pre> that shows the same text in
// colour. Line numbers sit in a gutter on the left, and errorLine is marked red.
export default function CodeEditor({ value, onChange, onRun, errorLine }) {
  const taRef = useRef(null);
  const preRef = useRef(null);
  const gutterRef = useRef(null);
  const lines = value.split("\n").length;
  const colored = useMemo(() => highlight(value), [value]);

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
    const next = value.slice(0, a) + text + value.slice(b);
    onChange(next);
    requestAnimationFrame(() => {
      ta.selectionStart = ta.selectionEnd = a + text.length;
    });
  };

  const onKeyDown = (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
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
        const next = value.slice(0, a - 1) + "}" + value.slice(a);
        onChange(next);
        requestAnimationFrame(() => { ta.selectionStart = ta.selectionEnd = a; });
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
          onChange={(e) => onChange(e.target.value)}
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
