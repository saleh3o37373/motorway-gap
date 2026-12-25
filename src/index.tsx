import { Hono } from 'hono';
import { ScoreValidationError, validateRunSubmission } from './domain/scores';
import type { Bindings, ScoreRow } from './types';

const app = new Hono<{ Bindings: Bindings }>();

app.use('*', async (c, next) => {
  await next();
  c.header(
    'Content-Security-Policy',
    "default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'self'; frame-ancestors 'none'"
  );
  c.header('X-Content-Type-Options', 'nosniff');
  c.header('X-Frame-Options', 'DENY');
  c.header('Referrer-Policy', 'strict-origin-when-cross-origin');
});

app.get('/health', (c) => c.json({ ok: true, service: 'motorway-gap' }));

app.get('/api/leaderboard', async (c) => {
  const [topRes, countRow] = await Promise.all([
    c.env.DB.prepare(
      `SELECT id, player_name, score, close_calls, top_speed_mph, distance_tenths, max_combo, car_spec, created_at
       FROM scores
       ORDER BY score DESC, created_at ASC
       LIMIT 15`
    ).all<ScoreRow>(),
    c.env.DB.prepare(`SELECT COUNT(*) AS total FROM scores`).first<{ total: number }>(),
  ]);

  return c.json({
    entries: topRes.results ?? [],
    totalRuns: Number(countRow?.total ?? 0),
  });
});

app.post('/api/scores', async (c) => {
  let body: Record<string, unknown>;
  try {
    body = (await c.req.json()) as Record<string, unknown>;
  } catch {
    return c.json({ error: 'Invalid JSON body.' }, 400);
  }

  let validated;
  try {
    validated = validateRunSubmission(body);
  } catch (err) {
    const message = err instanceof ScoreValidationError ? err.message : 'Invalid score submission.';
    return c.json({ error: message }, 400);
  }

  const id = `run_${crypto.randomUUID()}`;
  await c.env.DB.prepare(
    `INSERT INTO scores (id, player_name, score, close_calls, top_speed_mph, distance_tenths, max_combo, car_spec)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
  )
    .bind(
      id,
      validated.playerName,
      validated.score,
      validated.closeCalls,
      validated.topSpeedMph,
      validated.distanceTenths,
      validated.maxCombo,
      validated.carSpec
    )
    .run();

  const rankRow = await c.env.DB.prepare(
    `SELECT COUNT(*) + 1 AS rank FROM scores WHERE score > ?`
  )
    .bind(validated.score)
    .first<{ rank: number }>();

  const topRes = await c.env.DB.prepare(
    `SELECT id, player_name, score, close_calls, top_speed_mph, distance_tenths, max_combo, car_spec, created_at
     FROM scores
     ORDER BY score DESC, created_at ASC
     LIMIT 15`
  ).all<ScoreRow>();

  return c.json(
    {
      id,
      rank: Number(rankRow?.rank ?? 1),
      entries: topRes.results ?? [],
    },
    201
  );
});

app.get('/', (c) => {
  return c.html(
    <html lang="en">
      <head>
        <meta charset="utf-8" />
        <meta
          name="viewport"
          content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no"
        />
        <title>MOTORWAY GAP — 3D High-Speed Traffic Cut-Up</title>
        <meta
          name="description"
          content="Roar down a packed 4-lane 3D motorway at 200 MPH. Gap traffic, nail razor-thin Close Calls for huge combo multipliers, refill Nitro, and climb the live Global Leaderboard!"
        />
        <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
        <link rel="stylesheet" href="/styles.css?v=4" />
      </head>
      <body>
        <main class="shell">
          <div id="stage-mount" class="stage-mount" />
          <div id="speed-vignette" class="speed-vignette" aria-hidden="true" />

          {/* Top Floating Motorsport Telemetry Bar */}
          <header class="hud-top">
            <div class="brand-lockup">
              <span class="m-badge">M1</span>
              <div class="brand-text">
                <div class="brand-name">MOTORWAY <span>GAP</span></div>
                <div class="brand-sub">TWILIGHT EXPRESSWAY</div>
              </div>
            </div>

            <div class="hud-telemetry">
              <div class="telem-cell telem-cell--score">
                <span class="stat-lbl">SCORE</span>
                <strong id="hud-score" class="stat-val">0</strong>
              </div>
              <div class="telem-divider" aria-hidden="true" />
              <div class="telem-cell telem-cell--combo">
                <div class="combo-head">
                  <span class="stat-lbl">COMBO</span>
                  <strong id="hud-combo" class="stat-val stat-val--combo">x1</strong>
                </div>
                <div class="combo-track" aria-hidden="true">
                  <div id="hud-combo-fill" class="combo-fill" />
                </div>
              </div>
              <div class="telem-divider" aria-hidden="true" />
              <div class="telem-cell">
                <span class="stat-lbl">CLOSE CALLS</span>
                <strong id="hud-close" class="stat-val">0</strong>
              </div>
              <div class="telem-divider" aria-hidden="true" />
              <div class="telem-cell">
                <span class="stat-lbl">DISTANCE</span>
                <strong id="hud-dist" class="stat-val">0.0 mi</strong>
              </div>
            </div>

            <div class="hud-buttons">
              <button type="button" id="btn-board" class="pill-btn pill-btn--gold">
                Top 15
              </button>
              <button type="button" id="btn-mute" class="pill-btn" aria-pressed="false">
                Sound On
              </button>
              <button type="button" id="btn-pause" class="pill-btn" aria-pressed="false">
                Pause
              </button>
            </div>
          </header>

          {/* Near-Miss / Double-Gap Callout Popup */}
          <div id="hud-callout" class="hud-callout" aria-live="polite" />

          {/* Bottom-Left Forza-Style Tachometer + Nitro Cluster & Mobile Touch Dock */}
          <footer class="hud-bottom">
            <div class="cluster-card">
              <div class="gauge-dial">
                <svg class="gauge-svg" viewBox="0 0 120 120" aria-hidden="true">
                  <defs>
                    <linearGradient id="speedGrad" x1="0%" y1="100%" x2="100%" y2="0%">
                      <stop offset="0%" stop-color="#38bdf8" />
                      <stop offset="55%" stop-color="#f59e0b" />
                      <stop offset="100%" stop-color="#f43f5e" />
                    </linearGradient>
                  </defs>
                  <circle class="gauge-track" cx="60" cy="60" r="48" />
                  <circle id="hud-speed-arc" class="gauge-arc" cx="60" cy="60" r="48" />
                </svg>
                <div class="gauge-center">
                  <strong id="hud-mph" class="mph-num">112</strong>
                  <span class="mph-unit">MPH</span>
                  <span id="hud-gear" class="gear-pill">G4</span>
                </div>
              </div>

              <div class="nitro-wrap">
                <div class="nitro-head">
                  <span class="nitro-lbl">NITROUS · SPACE / W</span>
                  <strong id="hud-nitro-pct" class="nitro-pct">100%</strong>
                </div>
                <div class="nitro-track" aria-hidden="true">
                  <div id="hud-nitro-fill" class="nitro-fill" />
                </div>
                <div class="combo-timer-row">
                  <span>Razor gaps stack combo &amp; refill Nitro</span>
                  <span id="hud-multiplier-note" class="mult-note">1.0× Pace</span>
                </div>
              </div>
            </div>

            <div class="touch-dock" aria-label="Touch driving controls">
              <button type="button" id="touch-left" class="touch-btn" aria-label="Steer Left">
                ◀
              </button>
              <button type="button" id="touch-brake" class="touch-btn touch-btn--brake">
                BRAKE
              </button>
              <button type="button" id="touch-nitro" class="touch-btn touch-btn--nitro">
                NITRO
              </button>
              <button type="button" id="touch-right" class="touch-btn" aria-label="Steer Right">
                ▶
              </button>
            </div>
          </footer>

          {/* Title / Pause / Crash Game-Over Overlay */}
          <section id="screen-overlay" class="overlay is-visible" aria-label="Game menu">
            <div class="overlay-card">
              <p id="ov-eyebrow" class="ov-eyebrow">GOLDEN-DUSK MOTORWAY · 4-LANE CUT-UP</p>
              <h1 id="ov-title" class="ov-title">
                MOTORWAY <span>GAP</span>
              </h1>
              <p id="ov-desc" class="ov-desc">
                Carve through 4-lane twilight motorway traffic at up to <strong>220 MPH</strong>.
                Thread razor-thin gaps past cars &amp; lorries for{' '}
                <strong>CLOSE CALL</strong> &amp; <strong>DOUBLE GAP</strong> multipliers that
                supercharge your Nitro!
              </p>

              <div id="ov-spec-wrap" class="spec-wrap">
                <span class="spec-heading">Select Paint &amp; Trim Spec</span>
                <div class="spec-row" role="group" aria-label="Car paint spec">
                  <button type="button" class="spec-chip is-active" data-car-spec="crimson">
                    <span class="swatch swatch--crimson" /> Rosso Corsa
                  </button>
                  <button type="button" class="spec-chip" data-car-spec="midnight">
                    <span class="swatch swatch--midnight" /> Sapphire GT
                  </button>
                  <button type="button" class="spec-chip" data-car-spec="emerald">
                    <span class="swatch swatch--emerald" /> Aston Emerald
                  </button>
                  <button type="button" class="spec-chip" data-car-spec="sunset">
                    <span class="swatch swatch--sunset" /> Papaya Gold
                  </button>
                </div>
              </div>

              <div id="ov-gameover-box" class="gameover-box" hidden>
                <div class="run-grid">
                  <div>
                    <span>SCORE</span>
                    <strong id="go-score">0</strong>
                  </div>
                  <div>
                    <span>CLOSE CALLS</span>
                    <strong id="go-close">0</strong>
                  </div>
                  <div>
                    <span>TOP SPEED</span>
                    <strong id="go-mph">110 MPH</strong>
                  </div>
                  <div>
                    <span>DISTANCE</span>
                    <strong id="go-dist">0.0 mi</strong>
                  </div>
                </div>

                <form id="score-form" class="score-form">
                  <label for="driver-name" class="score-label">
                    Lock your driver tag onto the live Global Leaderboard:
                  </label>
                  <div class="score-row">
                    <input
                      id="driver-name"
                      name="playerName"
                      type="text"
                      required
                      minlength={2}
                      maxlength={20}
                      placeholder="e.g. M1_DEMON"
                      class="name-input"
                      autocomplete="nickname"
                    />
                    <button type="submit" id="btn-submit" class="btn btn-accent">
                      Save Score
                    </button>
                  </div>
                  <p id="submit-status" class="submit-status" aria-live="polite" />
                </form>
              </div>

              <div class="controls-bar">
                <span><strong>A / D</strong> or <strong>← / →</strong> Smooth Steer</span>
                <span><strong>W / ↑ / SPACE</strong> Nitro Boost</span>
                <span><strong>S / ↓</strong> Brake</span>
              </div>

              <div class="ov-actions">
                <button type="button" id="btn-play" class="btn btn-primary">
                  Hit The Motorway →
                </button>
                <button type="button" id="btn-ov-board" class="btn btn-ghost">
                  Global Top 15
                </button>
              </div>
            </div>
          </section>

          {/* Live Cloudflare D1 Global Leaderboard Modal */}
          <aside id="board-modal" class="modal" hidden aria-label="Global Leaderboard">
            <div class="modal-card">
              <div class="modal-head">
                <div>
                  <p class="ov-eyebrow">LIVE CLOUDFLARE D1 LEADERBOARD</p>
                  <h2>Top 15 Motorway Drivers</h2>
                </div>
                <button type="button" id="btn-close-board" class="pill-btn">
                  Close ✕
                </button>
              </div>
              <p id="lb-meta" class="lb-meta">Loading live rankings...</p>
              <div class="lb-wrap">
                <table class="lb-table">
                  <thead>
                    <tr>
                      <th>#</th>
                      <th>Driver</th>
                      <th>Score</th>
                      <th>Close Calls</th>
                      <th>Top MPH</th>
                      <th>Dist</th>
                    </tr>
                  </thead>
                  <tbody id="lb-body">
                    <tr>
                      <td colspan={6}>Loading...</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </aside>
        </main>

        <script src="/vendor/three.min.js" defer />
        <script src="/game.js?v=4" defer />
      </body>
    </html>
  );
});

export default app;
