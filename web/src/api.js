export async function fetchLevels() {
  const res = await fetch("/api/levels");
  if (!res.ok) throw new Error(`server answered ${res.status}`);
  return res.json();
}

export async function runCode(level, code) {
  const res = await fetch("/api/run", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ level, code }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || `server answered ${res.status}`);
  return data;
}
