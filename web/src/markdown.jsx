import { highlight } from "./highlight.jsx";

// Lessons, tasks and hints are written in a small piece of Markdown (see the
// level files in internal/game/levels/). This file shows that Markdown as
// HTML, with no library. It knows only:
//
//   a line of text          → its own short line
//   - item                  → a bullet list
//   1. step                 → a numbered list of steps
//   ```go … ```             → a code example, coloured like the editor
//   `code` and **bold**     → inside any line
//
// Each line stays its own line, so lessons read as short rows instead of one
// long paragraph.

const INLINE_RE = /`([^`]+)`|\*\*([^*]+)\*\*/g;

function inline(text, keyBase) {
  const parts = [];
  let last = 0;
  let m;
  INLINE_RE.lastIndex = 0;
  while ((m = INLINE_RE.exec(text))) {
    if (m.index > last) parts.push(text.slice(last, m.index));
    const key = `${keyBase}-${m.index}`;
    parts.push(m[1] !== undefined ? <code key={key}>{m[1]}</code> : <strong key={key}>{m[2]}</strong>);
    last = m.index + m[0].length;
  }
  if (last < text.length) parts.push(text.slice(last));
  return parts;
}

// parseBlocks turns the text into a list of blocks:
// { type: "p", text }, { type: "ul" | "ol", items }, { type: "code", lang, code }.
export function parseBlocks(text) {
  const blocks = [];
  const lines = (text || "").replace(/\r\n/g, "\n").split("\n");
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const fence = /^```(\w*)\s*$/.exec(line);
    if (fence) {
      const code = [];
      for (i++; i < lines.length && !lines[i].startsWith("```"); i++) code.push(lines[i]);
      blocks.push({ type: "code", lang: fence[1], code: code.join("\n") });
      continue;
    }
    const bullet = /^- (.*)$/.exec(line);
    const step = /^\d+\. (.*)$/.exec(line);
    if (bullet || step) {
      const type = bullet ? "ul" : "ol";
      const prev = blocks[blocks.length - 1];
      const item = (bullet || step)[1];
      if (prev && prev.type === type && prev.open) prev.items.push(item);
      else blocks.push({ type, items: [item], open: true });
      continue;
    }
    // A blank line ends a list; any other line is a line of its own.
    const prev = blocks[blocks.length - 1];
    if (prev) prev.open = false;
    if (line.trim() !== "") blocks.push({ type: "p", text: line });
  }
  return blocks.map(({ open, ...b }) => b); // eslint-disable-line no-unused-vars
}

// Markdown shows lesson-style text as HTML.
export function Markdown({ text, className = "" }) {
  return (
    <div className={`md ${className}`.trim()}>
      {parseBlocks(text).map((b, i) => {
        if (b.type === "code") {
          return (
            <pre key={i} className="md-code" data-lang={b.lang || undefined}>
              <code>{b.lang === "go" ? highlight(b.code, false) : b.code}</code>
            </pre>
          );
        }
        if (b.type === "ul" || b.type === "ol") {
          const List = b.type;
          return (
            <List key={i} className={b.type === "ol" ? "md-steps" : undefined}>
              {b.items.map((it, j) => <li key={j}>{inline(it, `${i}-${j}`)}</li>)}
            </List>
          );
        }
        return <p key={i}>{inline(b.text, String(i))}</p>;
      })}
    </div>
  );
}
