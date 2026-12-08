import { useEffect, useState } from "react";
import Gopher from "./Gopher.jsx";
import { fetchLeaderboard, leaveLeaderboard, newPlayerId, sendScore } from "../leaderboard.js";

const NAME_RE = /^[\p{L}\p{N} ._-]{1,20}$/u;

// The leaderboard pop-up. Joining is opt-in: only the nickname, stars and
// number of finished levels are sent.
export default function Leaderboard({ player, onPlayer, stars, levels, onClose }) {
  const [rows, setRows] = useState(null);
  const [error, setError] = useState(null);
  const [name, setName] = useState(player?.name || "");
  const [busy, setBusy] = useState(false);

  const load = () =>
    fetchLeaderboard()
      .then((r) => { setRows(r); setError(null); })
      .catch(() => setError("Gofi can't reach the leaderboard right now. Try again later."));

  useEffect(() => { load(); }, []);

  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const clean = name.trim().replace(/\s+/g, " ");
  const nameOk = NAME_RE.test(clean);

  const join = async (e) => {
    e.preventDefault();
    if (!nameOk || busy) return;
    const p = { id: player?.id || newPlayerId(), name: clean };
    setBusy(true);
    try {
      await sendScore(p, stars, levels);
      onPlayer(p);
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const leave = async () => {
    setBusy(true);
    try {
      await leaveLeaderboard(player);
      onPlayer(null);
      setName("");
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="modal-backdrop" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal leaderboard" role="dialog" aria-modal="true" aria-labelledby="lb-title">
        <Gopher mood="happy" size={80} />
        <h2 id="lb-title">Leaderboard</h2>

        {error && <p className="lb-error" role="alert">{error}</p>}
        {!rows && !error && <p>Loading…</p>}
        {rows && rows.length === 0 && <p>Nobody is here yet. Be the first!</p>}
        {rows && rows.length > 0 && (
          <ol className="lb-list">
            {rows.map((r, i) => (
              <li key={i} className={player && r.name === player.name ? "me" : undefined}>
                <span className="lb-rank">{i + 1}</span>
                <span className="lb-name">{r.name}</span>
                <span className="lb-score" aria-label={`${r.stars} stars, ${r.levels} levels`}>
                  ★ {r.stars} <small>· {r.levels} lvl</small>
                </span>
              </li>
            ))}
          </ol>
        )}

        <form className="lb-form" onSubmit={join}>
          <label htmlFor="lb-name">{player ? "Your nickname" : "Pick a nickname to join"}</label>
          <div className="lb-row">
            <input
              id="lb-name"
              value={name}
              maxLength={20}
              autoComplete="nickname"
              placeholder="e.g. CodeCarrot"
              onChange={(e) => setName(e.target.value)}
              aria-describedby="lb-note"
            />
            <button className="btn btn-play" disabled={!nameOk || busy}>
              {player ? "Save" : "Join"}
            </button>
          </div>
          <p id="lb-note" className="lb-note">
            Only your nickname, stars and levels are shared. Don't use your real name.
          </p>
        </form>

        <div className="modal-actions">
          {player && (
            <button className="btn btn-ghost dark" disabled={busy} onClick={leave}>Leave the board</button>
          )}
          <button className="btn btn-play" autoFocus onClick={onClose}>Close</button>
        </div>
      </div>
    </div>
  );
}
