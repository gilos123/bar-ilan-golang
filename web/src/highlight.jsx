// A tiny Go syntax colourer, shared by the code editor and the code examples
// in lessons and hints. Good enough for beginner programs.

const KEYWORDS = new Set([
  "break", "case", "chan", "const", "continue", "default", "defer", "else", "fallthrough", "for", "func",
  "go", "goto", "if", "import", "interface", "map", "package", "range", "return", "select", "struct",
  "switch", "type", "var",
]);
const TYPES = new Set(["int", "string", "bool", "float64", "error", "byte", "rune", "any", "int64", "uint"]);
const CONSTS = new Set(["true", "false", "nil", "iota"]);

// A tiny Go tokenizer, good enough to colour beginner programs.
const TOKEN_RE = /(\/\/[^\n]*|\/\*[\s\S]*?\*\/)|("(?:[^"\\\n]|\\.)*"?|`[^`]*`?|'(?:[^'\\\n]|\\.)*'?)|(\b\d+(?:\.\d+)?\b)|([A-Za-z_]\w*)(?=\s*\()|([A-Za-z_]\w*)|(:=|[-+*/%=<>!&|]+)/g;

// highlight returns the code as text and coloured <span>s. With trailingLine
// (the editor needs it) a final newline gets a character after it, or the
// last empty line would collapse.
export function highlight(code, trailingLine = true) {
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
  if (trailingLine) out.push("\n");
  return out;
}
