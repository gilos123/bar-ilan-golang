import { Fragment, useEffect, useState } from "react";
import Gopher from "./Gopher.jsx";
import Modal from "./Modal.jsx";
import { fetchLeaderboard, leaveLeaderboard, newPlayerId, sendScore } from "../leaderboard.js";

const NAME_RE = /^[\p{L}\p{N} ._-]{1,20}$/u;

// The leaderboard pop-up. Joining is opt-in: only the nickname, stars and
// number of finished levels are sent.
export default function Leaderboard({ player, onPlayer, stars, levels, onClose }) {
  const [rows, setRows] = useState(null);
  const [error, setError] = useState(null);
  const [name, setName] = useState(player?.name || "");
  const [busy, setBusy] = useState(false);
  const [slow, setSlow] = useState(false);

  // `who` is the player to mark as "me" (passed in, because right after
  // joining the `player` prop is not updated yet).
  const load = (who = player) =>
    fetchLeaderboard(who)
      .then((r) => { setRows(r); setError(null); })
      .catch(() => setError("Gofi can't reach the leaderboard right now. Try again later."));

  useEffect(() => { load(); }, []);

  // The free server can take up to a minute to wake up. Say so, so the
  // pop-up never looks stuck.
  useEffect(() => {
    const t = setTimeout(() => setSlow(true), 3000);
    return () => clearTimeout(t);
  }, []);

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
      await load(p);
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
      await load(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal className="leaderboard" labelledBy="lb-title" onClose={onClose}>
      <Gopher mood="happy" size={80} />
      <h2 id="lb-title">Leaderboard</h2>

      {error && <p className="lb-error" role="alert">{error}</p>}
      {!rows && !error && (
        <p role="status">{slow ? "Gofi is waking up the leaderboard server. This can take up to a minute…" : "Loading…"}</p>
      )}
      {rows && rows.length === 0 && <p>Nobody is here yet. Be the first!</p>}
      {rows && rows.length > 0 && (
        <ol className="lb-list">
          {rows.map((r, i) => (
            <Fragment key={r.place}>
              {/* "⋯" when the player's own row is far below the top 20 */}
              {i > 0 && r.place > rows[i - 1].place + 1 && <li className="lb-gap" aria-hidden="true">⋯</li>}
              <li className={r.me ? "me" : undefined} aria-current={r.me ? "true" : undefined}>
                <span className="lb-rank">{r.place}</span>
                <span className="lb-name">{r.name}{r.me && <small className="lb-you"> (you)</small>}</span>
                <span className="lb-score" aria-label={`${r.stars} stars, ${r.levels} levels`}>
                  ★ {r.stars} <small>· {r.levels} lvl</small>
                </span>
              </li>
            </Fragment>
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
    </Modal>
  );
}
