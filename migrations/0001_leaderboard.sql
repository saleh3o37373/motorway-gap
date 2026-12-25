-- Motorway Gap 3D — Global Leaderboard Schema (Cloudflare D1)

CREATE TABLE IF NOT EXISTS scores (
  id TEXT PRIMARY KEY,
  player_name TEXT NOT NULL CHECK (length(player_name) >= 2 AND length(player_name) <= 20),
  score INTEGER NOT NULL CHECK (score >= 1 AND score <= 5000000),
  close_calls INTEGER NOT NULL DEFAULT 0 CHECK (close_calls >= 0 AND close_calls <= 5000),
  top_speed_mph INTEGER NOT NULL DEFAULT 100 CHECK (top_speed_mph >= 60 AND top_speed_mph <= 260),
  distance_tenths INTEGER NOT NULL DEFAULT 1 CHECK (distance_tenths >= 0 AND distance_tenths <= 50000),
  max_combo INTEGER NOT NULL DEFAULT 1 CHECK (max_combo >= 1 AND max_combo <= 500),
  car_spec TEXT NOT NULL DEFAULT 'crimson' CHECK (car_spec IN ('crimson', 'midnight', 'emerald', 'sunset')),
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_scores_rank ON scores(score DESC, created_at ASC);
