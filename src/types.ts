export type CarSpec = 'crimson' | 'midnight' | 'emerald' | 'sunset';

export interface ScoreRow {
  id: string;
  player_name: string;
  score: number;
  close_calls: number;
  top_speed_mph: number;
  distance_tenths: number;
  max_combo: number;
  car_spec: CarSpec;
  created_at: string;
}

export interface Bindings {
  DB: D1Database;
  ASSETS?: Fetcher;
}
