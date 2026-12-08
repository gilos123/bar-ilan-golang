-- One row per player who joined the leaderboard.
-- id is a random id the browser makes once and keeps in localStorage.
CREATE TABLE players (
  id         TEXT PRIMARY KEY,
  name       TEXT NOT NULL,
  stars      INTEGER NOT NULL DEFAULT 0,
  levels     INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX players_rank ON players (stars DESC, levels DESC, updated_at ASC);
