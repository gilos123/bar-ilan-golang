import { useMemo, useState } from "react";
import Modal from "./Modal.jsx";
import { decodeProgress, encodeProgress } from "../progressCode.js";

// Sums the stars, which are also the carrots.
const carrotsIn = (p) => Object.values(p.stars).reduce((a, b) => a + b, 0);

// "1 level done" or "5 levels done", and the carrots.
function summary(p) {
  const n = Object.keys(p.stars).length;
  return `${n} ${n === 1 ? "level" : "levels"} done and ${carrotsIn(p)} 🥕`;
}

// The "Move my progress" pop-up. Progress is saved only in this browser, so
// this lets the player copy it to a phone, another computer or another browser:
// copy (or download) a progress code here, and paste (or open) it there.
export default function ProgressTransfer({ progress, levelIds, onLoad, onClose }) {
  const myCode = useMemo(() => encodeProgress(progress), [progress]);
  const [copied, setCopied] = useState(false);
  const [pasted, setPasted] = useState("");
  const [error, setError] = useState(null);
  const [done, setDone] = useState(null);

  // What the pasted code holds, or null while it can't be read.
  let incoming = null;
  if (pasted.trim()) {
    try { incoming = decodeProgress(pasted, levelIds); } catch { /* shown on Load */ }
  }

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(myCode);
      setCopied(true);
    } catch {
      // No clipboard access (for example an older browser): select the text
      // so the player can copy it by hand.
      document.getElementById("pt-mine")?.select();
    }
  };

  const download = () => {
    const url = URL.createObjectURL(new Blob([myCode], { type: "text/plain" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = "gopher-quest-progress.txt";
    a.click();
    URL.revokeObjectURL(url);
  };

  const openFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPasted(file.size > 1024 * 1024 ? "" : await file.text());
    setError(file.size > 1024 * 1024 ? "That file is too big to be a progress code." : null);
  };

  const load = () => {
    try {
      const p = decodeProgress(pasted, levelIds);
      onLoad(p);
      setDone(`Done! You now have ${summary(p)}.`);
      setPasted("");
      setError(null);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <Modal className="transfer" labelledBy="pt-title" onClose={onClose}>
      <h2 id="pt-title">Move your progress</h2>
      <p className="pt-lead">
        Your stars and code are saved only in this browser. To play on another device,
        copy this code there and load it.
      </p>

      <label className="pt-label" htmlFor="pt-mine">Your progress code</label>
      <textarea id="pt-mine" className="pt-code" readOnly value={myCode} rows={3} onFocus={(e) => e.target.select()} />
      <div className="pt-row">
        <button className="btn btn-ghost dark" onClick={copy}>{copied ? "Copied ✓" : "Copy code"}</button>
        <button className="btn btn-ghost dark" onClick={download}>Download as a file</button>
      </div>

      <label className="pt-label" htmlFor="pt-in">Load a progress code</label>
      <textarea
        id="pt-in"
        className="pt-code"
        rows={3}
        value={pasted}
        placeholder="Paste a code that starts with GQ1:"
        onChange={(e) => { setPasted(e.target.value); setError(null); setDone(null); }}
        aria-describedby="pt-note"
      />
      <div className="pt-row">
        <label className="btn btn-ghost dark pt-file">
          Open a file
          <input type="file" accept=".txt,text/plain" onChange={openFile} />
        </label>
        <button className="btn btn-play" disabled={!pasted.trim()} onClick={load}>Load</button>
      </div>
      <p id="pt-note" className="pt-note">
        {incoming
          ? `This code has ${summary(incoming)}. Loading it replaces the progress in this browser.`
          : "Loading a code replaces the progress in this browser."}
      </p>
      {error && <p className="lb-error" role="alert">{error}</p>}
      {done && <p className="pt-done" role="status">{done}</p>}

      <div className="modal-actions">
        <button className="btn btn-play" autoFocus onClick={onClose}>Close</button>
      </div>
    </Modal>
  );
}
