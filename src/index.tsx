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
  c.header('X-Robots-Tag', 'noindex, nofollow');
});

app.get('/health', (c) => c.json({ ok: true, service: 'motorway-gap' }));

app.get('/api/leaderboard', async (c) => {
  c.header('Cache-Control', 'no-store');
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
          content="Carve down a sweeping 4-lane twilight UK motorway at up to 245 MPH. Thread razor-thin Close Calls for Slipstream Speed Surges, combo multipliers, and global Cloudflare D1 rankings!"
        />
        <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
        <link rel="stylesheet" href="/styles.css?v=6" />
      </head>
      <body>
        <main id="shell" class="shell" data-mode="boot">
          <div id="stage-mount" class="stage-mount" />
          <div id="speed-vignette" class="speed-vignette" aria-hidden="true" />

          {/* Cinematic Motorsport Ignition Pre-Loader */}
          <div id="boot-screen" class="boot-screen" role="status" aria-label="Loading Motorway Gap">
            <div class="boot-shutter boot-shutter--top" aria-hidden="true" />
            <div class="boot-shutter boot-shutter--bot" aria-hidden="true" />
            <div class="boot-core">
              <svg class="boot-emblem" viewBox="0 0 88 56" aria-hidden="true">
                <polygon
                  points="10,4 84,4 74,52 0,52"
                  fill="#0d0f14"
                  stroke="#ff5a1f"
                  stroke-width="2.5"
                />
                <polygon
                  points="18,12 29,12 31,26 39,12 49,12 45,44 37,44 40,25 32,39 27,39 25,25 22,44 14,44"
                  fill="#f3f5f8"
                />
                <polygon points="55,14 66,14 61,44 52,44 56,22 51,22" fill="#ffb830" />
                <rect x="6" y="48" width="24" height="3" fill="#ff5a1f" />
              </svg>
              <div class="boot-title">
                MOTORWAY <span>GAP</span>
              </div>
              <div class="boot-sub">IGNITING TWILIGHT EXPRESSWAY</div>

              <div class="boot-tach" aria-hidden="true">
                <div class="boot-tach-head">
                  <span id="boot-status" class="boot-status">
                    01 // CALIBRATING SHADERS &amp; PMREM
                  </span>
                  <strong id="boot-rpm" class="boot-rpm">
                    0,850 RPM
                  </strong>
                </div>
                <div class="boot-bar-track">
                  <div id="boot-bar" class="boot-bar-fill" />
                  <div class="boot-bar-ticks" />
                </div>
                <div class="boot-scale">
                  <span>1</span>
                  <span>2</span>
                  <span>3</span>
                  <span>4</span>
                  <span>5</span>
                  <span>6</span>
                  <span>7</span>
                  <span class="is-red">8</span>
                  <span class="is-red">9K</span>
                </div>
              </div>
            </div>
          </div>

          {/* Forza / GT7 Live 3D Rolling Showroom Menu (No Center Modal Blur!) */}
          <section id="showroom-panel" class="showroom" aria-label="Motorway Gap Showroom Menu">
            <div class="showroom-scrim" aria-hidden="true" />

            <div class="showroom-util">
              <button
                type="button"
                id="btn-showroom-mute"
                class="icon-btn"
                aria-pressed="false"
                aria-label="Toggle audio"
              >
                SFX ON
              </button>
            </div>

            <div class="showroom-left">
              <div class="sr-kicker">
                <span class="sr-live-dot" aria-hidden="true" />
                <span>M1 NORTH · LONDON–LEEDS · 4-LANE CUT-UP</span>
              </div>

              <h1 class="sr-title">
                <span class="sr-title-top">MOTORWAY</span>
                <span class="sr-title-accent">GAP</span>
              </h1>
              <div class="sr-rule" aria-hidden="true" />

              <p class="sr-tagline">
                Weave at up to <strong>245 MPH</strong>. Thread razor-thin passes for{' '}
                <strong>SLIPSTREAM SPEED SURGES</strong> &amp; huge combo multipliers.
              </p>

              {/* Live #1 World Record Badge from Cloudflare D1 */}
              <button
                type="button"
                id="wr-pill"
                class="wr-pill"
                aria-label="View Global Top 15 Leaderboard"
              >
                <span class="wr-tag">#1 WR</span>
                <span id="wr-spec-dot" class="spec-dot spec-dot--crimson" aria-hidden="true" />
                <strong id="wr-name" class="wr-name">
                  SYNCING GRID…
                </strong>
                <span id="wr-score" class="wr-score">
                  —
                </span>
                <span id="wr-speed" class="wr-speed" />
              </button>

              {/* Single-Row 4-Column Exterior Paint Garage */}
              <div class="garage-block" role="group" aria-label="Car paint spec">
                <div class="garage-head">
                  <span>EXTERIOR SPEC</span>
                  <span id="garage-active-name" class="garage-active-name">
                    ROSSO CORSA
                  </span>
                </div>
                <div class="garage-grid">
                  <button
                    type="button"
                    class="spec-tile is-active"
                    data-car-spec="crimson"
                    aria-label="Rosso Corsa"
                  >
                    <span class="tile-swatch swatch--crimson" />
                    <span class="tile-code">RC</span>
                  </button>
                  <button
                    type="button"
                    class="spec-tile"
                    data-car-spec="midnight"
                    aria-label="Sapphire GT"
                  >
                    <span class="tile-swatch swatch--midnight" />
                    <span class="tile-code">SG</span>
                  </button>
                  <button
                    type="button"
                    class="spec-tile"
                    data-car-spec="emerald"
                    aria-label="Aston Emerald"
                  >
                    <span class="tile-swatch swatch--emerald" />
                    <span class="tile-code">AE</span>
                  </button>
                  <button
                    type="button"
                    class="spec-tile"
                    data-car-spec="sunset"
                    aria-label="Papaya Gold"
                  >
                    <span class="tile-swatch swatch--sunset" />
                    <span class="tile-code">PG</span>
                  </button>
                </div>
              </div>

              <div class="sr-cta-row">
                <button type="button" id="btn-play" class="cta-start">
                  <span class="cta-label">START RUN</span>
                  <kbd class="cta-key">SPACE</kbd>
                </button>
              </div>
              <p class="sr-meta">
                <span id="sr-total-runs">LIVE CLOUDFLARE D1 GRID</span> · 245 MPH TOP SPEED
              </p>
            </div>

            <div class="showroom-dock">
              <div class="key-hints" aria-label="Controls">
                <span>
                  <kbd>A</kbd>
                  <kbd>D</kbd> STEER
                </span>
                <span>
                  <kbd>SPACE</kbd> NITRO
                </span>
                <span>
                  <kbd>S</kbd> BRAKE
                </span>
              </div>
              <button type="button" id="btn-ov-board" class="dock-board-btn">
                GLOBAL TOP 15 ↗
              </button>
            </div>
          </section>

          {/* In-Game Top Telemetry HUD */}
          <header class="hud-top">
            <div class="hud-left-stack">
              <div class="brand-chip">
                <span class="m-badge">M1</span>
                <span class="brand-mini">
                  MOTORWAY <span>GAP</span>
                </span>
              </div>
              <div id="rival-tracker" class="rival-tracker" hidden>
                <div class="rival-head">
                  <span id="rival-rank" class="rival-rank">
                    NEXT #5
                  </span>
                  <strong id="rival-name" class="rival-name">
                    FAST_LANE
                  </strong>
                  <span id="rival-delta" class="rival-delta">
                    -2,600
                  </span>
                </div>
                <div class="rival-track" aria-hidden="true">
                  <div id="rival-fill" class="rival-fill" />
                </div>
              </div>
            </div>

            <div class="hud-telemetry">
              <div class="telem-cell telem-cell--score">
                <span class="stat-lbl">SCORE</span>
                <strong id="hud-score" class="stat-val">
                  0
                </strong>
              </div>
              <div class="telem-divider" aria-hidden="true" />
              <div class="telem-cell telem-cell--combo">
                <div class="combo-head">
                  <span class="stat-lbl">COMBO</span>
                  <strong id="hud-combo" class="stat-val stat-val--combo">
                    x1
                  </strong>
                </div>
                <div class="combo-track" aria-hidden="true">
                  <div id="hud-combo-fill" class="combo-fill" />
                </div>
              </div>
              <div class="telem-divider" aria-hidden="true" />
              <div class="telem-cell">
                <span class="stat-lbl">CLOSE</span>
                <strong id="hud-close" class="stat-val">
                  0
                </strong>
              </div>
              <div class="telem-divider" aria-hidden="true" />
              <div class="telem-cell">
                <span class="stat-lbl">DIST</span>
                <strong id="hud-dist" class="stat-val">
                  0.0 mi
                </strong>
              </div>
            </div>

            <div class="hud-buttons">
              <button type="button" id="btn-board" class="pill-btn pill-btn--gold">
                Top 15
              </button>
              <button type="button" id="btn-mute" class="pill-btn" aria-pressed="false">
                SFX
              </button>
              <button type="button" id="btn-pause" class="pill-btn" aria-pressed="false">
                Pause
              </button>
            </div>
          </header>

          {/* Skewed Broadcast Callout Slash */}
          <div id="hud-callout" class="hud-callout" aria-live="polite" />

          {/* Bottom-Left Compact Motorsport Tachometer Pod + Speed Surge Pop + Mobile Touch */}
          <footer class="hud-bottom">
            <div class="cluster-anchor">
              <div id="hud-speed-surge" class="speed-surge" aria-live="polite" />
              <div id="cluster-card" class="cluster-card">
                <div class="gauge-dial">
                  <svg class="gauge-svg" viewBox="0 0 120 120" aria-hidden="true">
                    <defs>
                      <linearGradient id="speedGrad" x1="0%" y1="100%" x2="100%" y2="0%">
                        <stop offset="0%" stop-color="#e8ecf2" />
                        <stop offset="55%" stop-color="#ffb830" />
                        <stop offset="82%" stop-color="#ff5a1f" />
                        <stop offset="100%" stop-color="#ff2e4c" />
                      </linearGradient>
                    </defs>
                    <circle class="gauge-ticks" cx="60" cy="60" r="55" />
                    <circle class="gauge-track" cx="60" cy="60" r="48" />
                    <circle id="hud-speed-arc" class="gauge-arc" cx="60" cy="60" r="48" />
                  </svg>
                  <div class="gauge-center">
                    <strong id="hud-mph" class="mph-num">
                      114
                    </strong>
                    <span class="mph-unit">MPH</span>
                    <span id="hud-gear" class="gear-pill">
                      G4
                    </span>
                  </div>
                </div>

                <div class="nitro-wrap">
                  <div id="shift-leds" class="shift-leds" aria-hidden="true">
                    <span class="shift-led" />
                    <span class="shift-led" />
                    <span class="shift-led" />
                    <span class="shift-led" />
                    <span class="shift-led" />
                    <span class="shift-led" />
                    <span class="shift-led" />
                    <span class="shift-led" />
                    <span class="shift-led" />
                    <span class="shift-led" />
                  </div>
                  <div class="nitro-head">
                    <span class="nitro-lbl">NITROUS</span>
                    <strong id="hud-nitro-pct" class="nitro-pct">
                      100%
                    </strong>
                  </div>
                  <div class="nitro-track" aria-hidden="true">
                    <div id="hud-nitro-fill" class="nitro-fill" />
                    <div class="nitro-segs" />
                  </div>
                  <div class="combo-timer-row">
                    <span id="hud-multiplier-note" class="mult-note">
                      1.0× PACE
                    </span>
                    <span class="nitro-key-hint">SPACE / W</span>
                  </div>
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

          {/* Slim Tactical Pause Bar */}
          <section id="pause-overlay" class="pause-overlay" aria-label="Game Paused">
            <div class="pause-strip">
              <div class="pause-info">
                <span class="pause-eyebrow">PAUSED // HARD SHOULDER</span>
                <strong class="pause-title">RUN ON HOLD</strong>
              </div>
              <div class="pause-actions">
                <button type="button" id="btn-resume" class="btn btn-primary">
                  RESUME
                </button>
                <button type="button" id="btn-pause-restart" class="btn btn-ghost">
                  RESTART
                </button>
                <button type="button" id="btn-pause-showroom" class="btn btn-ghost">
                  SHOWROOM
                </button>
              </div>
            </div>
          </section>

          {/* Split Cinematic Game Over Debrief + Live Global Top 15 */}
          <section id="gameover-overlay" class="debrief-overlay" aria-label="Run Debrief">
            <div class="debrief-grid">
              <div class="debrief-card">
                <div class="debrief-stripe" aria-hidden="true" />
                <p class="debrief-eyebrow">RUN TERMINATED // M1 DEBRIEF</p>
                <h2 class="debrief-title">
                  TOTALLED<span> //</span>
                </h2>
                <div id="go-rank-badge" class="rank-badge">
                  CALCULATING RANK…
                </div>

                <div class="hero-score-block">
                  <span class="hero-score-lbl">FINAL SCORE</span>
                  <strong id="go-score" class="hero-score-val">
                    0
                  </strong>
                </div>

                <div class="debrief-stats">
                  <div class="d-stat">
                    <span>CLOSE CALLS</span>
                    <strong id="go-close">0</strong>
                  </div>
                  <div class="d-stat">
                    <span>TOP SPEED</span>
                    <strong id="go-mph">114 MPH</strong>
                  </div>
                  <div class="d-stat">
                    <span>MAX COMBO</span>
                    <strong id="go-combo">x1</strong>
                  </div>
                  <div class="d-stat">
                    <span>DISTANCE</span>
                    <strong id="go-dist">0.0 mi</strong>
                  </div>
                </div>

                <div class="debrief-specs" role="group" aria-label="Change paint spec">
                  <button
                    type="button"
                    class="spec-tile is-active"
                    data-car-spec="crimson"
                    aria-label="Rosso Corsa"
                  >
                    <span class="tile-swatch swatch--crimson" />
                    <span class="tile-code">RC</span>
                  </button>
                  <button
                    type="button"
                    class="spec-tile"
                    data-car-spec="midnight"
                    aria-label="Sapphire GT"
                  >
                    <span class="tile-swatch swatch--midnight" />
                    <span class="tile-code">SG</span>
                  </button>
                  <button
                    type="button"
                    class="spec-tile"
                    data-car-spec="emerald"
                    aria-label="Aston Emerald"
                  >
                    <span class="tile-swatch swatch--emerald" />
                    <span class="tile-code">AE</span>
                  </button>
                  <button
                    type="button"
                    class="spec-tile"
                    data-car-spec="sunset"
                    aria-label="Papaya Gold"
                  >
                    <span class="tile-swatch swatch--sunset" />
                    <span class="tile-code">PG</span>
                  </button>
                </div>

                <form id="score-form" class="score-form">
                  <label for="driver-name" class="score-label">
                    LOCK DRIVER TAG ONTO GLOBAL D1 GRID
                  </label>
                  <div class="score-row">
                    <input
                      id="driver-name"
                      name="playerName"
                      type="text"
                      required
                      minlength={2}
                      maxlength={20}
                      placeholder="M1_DEMON"
                      class="name-input"
                      autocomplete="nickname"
                    />
                    <button type="submit" id="btn-submit" class="btn btn-accent">
                      LOCK SCORE
                    </button>
                  </div>
                  <p id="submit-status" class="submit-status" aria-live="polite" />
                </form>

                <div class="debrief-actions">
                  <button type="button" id="btn-retry" class="btn btn-primary">
                    RUN IT BACK <kbd class="btn-kbd">R</kbd>
                  </button>
                  <button type="button" id="btn-showroom" class="btn btn-ghost">
                    SHOWROOM
                  </button>
                </div>
              </div>

              <div class="debrief-board">
                <div class="board-panel-head">
                  <div>
                    <span class="debrief-eyebrow">CLOUDFLARE D1 LIVE STANDINGS</span>
                    <h3>GLOBAL TOP 15</h3>
                  </div>
                  <span id="go-lb-meta" class="lb-count">
                    SYNCING…
                  </span>
                </div>
                <div class="lb-wrap">
                  <table class="lb-table">
                    <thead>
                      <tr>
                        <th>#</th>
                        <th>SPEC</th>
                        <th>DRIVER</th>
                        <th>SCORE</th>
                        <th>GAP</th>
                        <th>MPH</th>
                        <th>DIST</th>
                      </tr>
                    </thead>
                    <tbody id="go-lb-body">
                      <tr>
                        <td colspan={7}>Loading live rankings...</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </section>

          {/* Standalone Global Leaderboard Modal (From Showroom or In-Game) */}
          <aside id="board-modal" class="modal" hidden aria-label="Global Leaderboard">
            <div class="modal-card">
              <div class="modal-head">
                <div>
                  <p class="debrief-eyebrow">LIVE CLOUDFLARE D1 STANDINGS</p>
                  <h2>GLOBAL TOP 15 DRIVERS</h2>
                </div>
                <button type="button" id="btn-close-board" class="pill-btn">
                  CLOSE ✕
                </button>
              </div>
              <p id="lb-meta" class="lb-meta">
                Loading live rankings...
              </p>
              <div class="lb-wrap">
                <table class="lb-table">
                  <thead>
                    <tr>
                      <th>#</th>
                      <th>SPEC</th>
                      <th>DRIVER</th>
                      <th>SCORE</th>
                      <th>GAP</th>
                      <th>MPH</th>
                      <th>DIST</th>
                    </tr>
                  </thead>
                  <tbody id="lb-body">
                    <tr>
                      <td colspan={7}>Loading...</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </aside>
        </main>

        <script src="/vendor/three.min.js" defer />
        <script src="/game.js?v=6" defer />
      </body>
    </html>
  );
});

export default app;
