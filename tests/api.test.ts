import { describe, expect, it } from 'vitest';
import app from '../src/index';
import { ScoreValidationError, validateRunSubmission } from '../src/domain/scores';
import type { Bindings, ScoreRow } from '../src/types';

function createMockDb(initialRows: ScoreRow[] = []): D1Database {
  const rows: ScoreRow[] = [...initialRows];

  return {
    prepare(sql: string) {
      let params: unknown[] = [];
      const stmt = {
        bind(...args: unknown[]) {
          params = args;
          return stmt;
        },
        async all<T>() {
          if (sql.includes('FROM scores')) {
            const sorted = [...rows]
              .sort((a, b) => b.score - a.score || a.created_at.localeCompare(b.created_at))
              .slice(0, 15);
            return { results: sorted as unknown as T[], success: true, meta: {} };
          }
          return { results: [] as T[], success: true, meta: {} };
        },
        async first<T>() {
          if (sql.includes('COUNT(*) AS total')) {
            return { total: rows.length } as unknown as T;
          }
          if (sql.includes('COUNT(*) + 1 AS rank')) {
            const targetScore = Number(params[0] ?? 0);
            const higher = rows.filter((r) => r.score > targetScore).length;
            return { rank: higher + 1 } as unknown as T;
          }
          return null;
        },
        async run() {
          if (sql.includes('INSERT INTO scores')) {
            rows.push({
              id: String(params[0]),
              player_name: String(params[1]),
              score: Number(params[2]),
              close_calls: Number(params[3]),
              top_speed_mph: Number(params[4]),
              distance_tenths: Number(params[5]),
              max_combo: Number(params[6]),
              car_spec: String(params[7]) as ScoreRow['car_spec'],
              created_at: new Date().toISOString(),
            });
          }
          return { success: true, meta: {} };
        },
      };
      return stmt;
    },
  } as unknown as D1Database;
}

describe('validateRunSubmission', () => {
  it('accepts a valid motorway cut-up run and normalizes driver tag spacing', () => {
    const out = validateRunSubmission({
      playerName: '  M1   DEMON  ',
      score: 48200,
      closeCalls: 14,
      topSpeedMph: 204,
      distanceTenths: 52,
      maxCombo: 9,
      carSpec: 'midnight',
    });

    expect(out).toEqual({
      playerName: 'M1 DEMON',
      score: 48200,
      closeCalls: 14,
      topSpeedMph: 204,
      distanceTenths: 52,
      maxCombo: 9,
      carSpec: 'midnight',
    });
  });

  it('rejects XSS / HTML characters in driver tag', () => {
    expect(() =>
      validateRunSubmission({
        playerName: '<script>alert(1)</script>',
        score: 4200,
        closeCalls: 2,
        topSpeedMph: 140,
        distanceTenths: 10,
        maxCombo: 2,
        carSpec: 'crimson',
      })
    ).toThrow(ScoreValidationError);
  });

  it('rejects short driver tags under 2 characters', () => {
    expect(() =>
      validateRunSubmission({
        playerName: 'A',
        score: 1200,
        closeCalls: 0,
        topSpeedMph: 115,
        distanceTenths: 5,
        maxCombo: 1,
        carSpec: 'crimson',
      })
    ).toThrow(ScoreValidationError);
  });

  it('rejects spoofed high maxCombo with few close calls', () => {
    expect(() =>
      validateRunSubmission({
        playerName: 'SPOOF_COMBO',
        score: 90000,
        closeCalls: 2,
        topSpeedMph: 210,
        distanceTenths: 5,
        maxCombo: 400,
        carSpec: 'crimson',
      })
    ).toThrow(/plausibility/i);
  });

  it('accepts a legitimate high-combo 245 MPH Slipstream Surge run', () => {
    const out = validateRunSubmission({
      playerName: 'APEX_M1',
      score: 420000,
      closeCalls: 34,
      topSpeedMph: 245,
      distanceTenths: 62,
      maxCombo: 22,
      carSpec: 'sunset',
    });
    expect(out.topSpeedMph).toBe(245);
    expect(out.score).toBe(420000);
  });

  it('rejects fabricated impossible scores via server plausibility check', () => {
    expect(() =>
      validateRunSubmission({
        playerName: 'CHEATER',
        score: 999999,
        closeCalls: 1,
        topSpeedMph: 180,
        distanceTenths: 5,
        maxCombo: 2,
        carSpec: 'sunset',
      })
    ).toThrow(/plausibility/i);
  });
});

describe('MOTORWAY GAP HTTP API', () => {
  const seedRows: ScoreRow[] = [
    {
      id: 'seed_1',
      player_name: 'M1_PHANTOM',
      score: 52000,
      close_calls: 19,
      top_speed_mph: 210,
      distance_tenths: 64,
      max_combo: 11,
      car_spec: 'crimson',
      created_at: '2026-01-01T00:00:00Z',
    },
  ];

  it('GET / renders the game shell with strict CSP and self-hosted scripts', async () => {
    const env: Bindings = { DB: createMockDb(seedRows) };
    const res = await app.request('/', {}, env);
    expect(res.status).toBe(200);
    expect(res.headers.get('X-Frame-Options')).toBe('DENY');
    expect(res.headers.get('X-Robots-Tag')).toBe('noindex, nofollow');
    expect(res.headers.get('Content-Security-Policy')).toContain("script-src 'self'");
    const html = await res.text();
    expect(html).toContain('/vendor/three.min.js');
    expect(html).toContain('/game.js?v=9');
    expect(html).toContain('MOTORWAY');
  });

  it('GET /health returns ok status', async () => {
    const env: Bindings = { DB: createMockDb(seedRows) };
    const res = await app.request('/health', {}, env);
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true, service: 'motorway-gap' });
  });

  it('GET /api/leaderboard returns sorted runs and total count', async () => {
    const env: Bindings = { DB: createMockDb(seedRows) };
    const res = await app.request('/api/leaderboard', {}, env);
    expect(res.status).toBe(200);
    const body = (await res.json()) as { entries: ScoreRow[]; totalRuns: number };
    expect(body.totalRuns).toBe(1);
    expect(body.entries[0]?.player_name).toBe('M1_PHANTOM');
  });

  it('POST /api/scores saves a valid top run and returns rank #1', async () => {
    const env: Bindings = { DB: createMockDb(seedRows) };
    const res = await app.request(
      '/api/scores',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          playerName: 'SALEH_GT3',
          score: 88400,
          closeCalls: 26,
          topSpeedMph: 214,
          distanceTenths: 95,
          maxCombo: 15,
          carSpec: 'emerald',
        }),
      },
      env
    );
    expect(res.status).toBe(201);
    const body = (await res.json()) as { id: string; rank: number; entries: ScoreRow[] };
    expect(body.id).toMatch(/^run_/);
    expect(body.rank).toBe(1);
    expect(body.entries[0]?.player_name).toBe('SALEH_GT3');
  });

  it('POST /api/scores rejects a cheated score with HTTP 400', async () => {
    const env: Bindings = { DB: createMockDb(seedRows) };
    const res = await app.request(
      '/api/scores',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          playerName: 'HACKER',
          score: 4000000,
          closeCalls: 0,
          topSpeedMph: 120,
          distanceTenths: 2,
          maxCombo: 1,
          carSpec: 'crimson',
        }),
      },
      env
    );
    expect(res.status).toBe(400);
  });
});
