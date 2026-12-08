// Show Go snippets inside lesson text in a code font.
const CODE_RE =
  /(\bfunc\b[^.]*?\{[^}]*\}|\b[\w.]+\([^()]*(?:\([^()]*\))?[^()]*\)|\b\w+ := [^,.]+|\[\]\w+\{[^}]*\}|map\[[^\]]+\]\w+\{[^}]*\}|%[sd]|"[^"]*"|\b(?:package main|if|else|for|range|return|nil|true|false|%)\b|[!=<>]=|(?<= )[<>%](?= ))/g;

// RichText shows lesson text with the Go bits (like fmt.Println("hi") or x := 3)
// wrapped in <code>, so beginners can tell code from words.
export function RichText({ text }) {
  const parts = [];
  let last = 0;
  let m;
  CODE_RE.lastIndex = 0;
  while ((m = CODE_RE.exec(text))) {
    if (m.index > last) parts.push(text.slice(last, m.index));
    parts.push(<code key={m.index}>{m[0]}</code>);
    last = m.index + m[0].length;
  }
  if (last < text.length) parts.push(text.slice(last));
  return <>{parts}</>;
}
