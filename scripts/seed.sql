-- Repeatable starter rival scores for Motorway Gap Global Leaderboard

INSERT OR IGNORE INTO scores (
  id, player_name, score, close_calls, top_speed_mph, distance_tenths, max_combo, car_spec
) VALUES
  ('seed_m1', 'M1_PHANTOM', 18450, 29, 206, 48, 9, 'crimson'),
  ('seed_m2', 'NO_HESI_MO', 13200, 21, 198, 36, 7, 'midnight'),
  ('seed_m3', 'LEEDS_GT3', 8900, 15, 192, 26, 6, 'emerald'),
  ('seed_m4', 'NIGHT_RUNNER', 5400, 9, 184, 17, 4, 'sunset'),
  ('seed_m5', 'FAST_LANE', 2600, 4, 168, 9, 3, 'crimson');
