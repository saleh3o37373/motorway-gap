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
          content="Carve down a sweeping 4-lane twilight UK motorway at up to 245 MPH. Enter your driver name, thread Close Calls for Slipstream Speed Surges, and claim #1 on the live leaderboard!"
        />
        <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
        <link rel="stylesheet" href="/styles.css?v=9" />
      </head>
      <body>
        <main id="shell" class="shell" data-mode="boot">
          <div id="stage-mount" class="stage-mount" />
          <div id="speed-vignette" class="speed-vignette" aria-hidden="true" />
          <div id="world-pop-layer" class="world-pop-layer" aria-hidden="true">
            <div class="world-pop">
              <span class="world-pop-tag" />
              <strong class="world-pop-main" />
            </div>
            <div class="world-pop">
              <span class="world-pop-tag" />
              <strong class="world-pop-main" />
            </div>
            <div class="world-pop">
              <span class="world-pop-tag" />
              <strong class="world-pop-main" />
            </div>
            <div class="world-pop">
              <span class="world-pop-tag" />
              <strong class="world-pop-main" />
            </div>
          </div>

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

          {/* AAA Live 3D Showroom Menu — Broadcast Bar + 4-Car Spec Card + Bottom Cockpit Bar */}
          <section id="showroom-panel" class="showroom" aria-label="Motorway Gap Main Menu">
            <div class="showroom-vignette" aria-hidden="true" />

            {/* Top Broadcast Bar */}
            <div class="sr-topbar">
              <div class="sr-top-left">
                <div class="sr-loc-pill">
                  <span class="sr-live-dot" aria-hidden="true" />
                  <span class="sr-loc-badge">M1</span>
                  <span class="sr-loc-txt">EXPRESSWAY</span>
                  <span class="sr-loc-sep" aria-hidden="true" />
                  <span id="sr-total-runs" class="sr-loc-runs">
                    LIVE GRID
                  </span>
                </div>

                {/* 3-Mode Live 3D Weather / Atmosphere Switcher */}
                <div
                  id="weather-toggle"
                  class="sr-weather-seg"
                  role="radiogroup"
                  aria-label="Atmosphere and weather mode"
                >
                  <button
                    type="button"
                    class="sr-weather-btn is-active"
                    data-weather="dusk"
                    role="radio"
                    aria-checked="true"
                  >
                    <span class="wx-dot wx-dot--dusk" aria-hidden="true" />
                    <span>DUSK</span>
                  </button>
                  <button
                    type="button"
                    class="sr-weather-btn"
                    data-weather="rain"
                    role="radio"
                    aria-checked="false"
                  >
                    <span class="wx-dot wx-dot--rain" aria-hidden="true" />
                    <span>RAIN</span>
                  </button>
                  <button
                    type="button"
                    class="sr-weather-btn"
                    data-weather="neon"
                    role="radio"
                    aria-checked="false"
                  >
                    <span class="wx-dot wx-dot--neon" aria-hidden="true" />
                    <span>NEON</span>
                  </button>
                </div>
              </div>

              <div class="sr-top-actions">
                <div id="sr-pb-pill" class="sr-pb-pill" hidden>
                  <span class="pb-tag">PB</span>
                  <strong id="sr-pb-score" class="pb-score">
                    0
                  </strong>
                </div>

                <button
                  type="button"
                  id="wr-pill"
                  class="sr-wr-btn"
                  aria-label="Open Live Leaderboard"
                >
                  <span class="wr-crown">#1</span>
                  <span id="wr-spec-dot" class="spec-dot spec-dot--crimson" aria-hidden="true" />
                  <strong id="wr-name" class="wr-name">
                    SYNCING…
                  </strong>
                  <span id="wr-score" class="wr-score">
                    —
                  </span>
                  <span class="wr-arrow">TOP 15 ↗</span>
                </button>
                <button
                  type="button"
                  id="btn-showroom-mute"
                  class="sr-sfx-btn"
                  aria-pressed="false"
                  aria-label="Toggle audio"
                >
                  SFX ON
                </button>
              </div>
            </div>

            {/* Upper-Left Signature + Floating 4-Car Selector & Animated Telemetry Card */}
            <div class="sr-hero-col">
              <div class="sr-hero">
                <div class="sr-eyebrow">UK 4-LANE HIGH-SPEED CUT-UP</div>
                <h1 class="sr-title">
                  <span class="sr-title-main">MOTORWAY</span>
                  <span class="sr-title-accent">GAP</span>
                </h1>
                <div class="sr-accent-bar" aria-hidden="true" />
              </div>

              <div
                id="car-selector-card"
                class="car-spec-card"
                data-car="m4"
                role="region"
                aria-label="Vehicle selection and specs"
              >
                <div class="car-tabs" role="tablist" aria-label="Choose supercar">
                  <button
                    type="button"
                    class="car-tab is-active"
                    data-car-model="m4"
                    role="tab"
                    aria-selected="true"
                  >
                    M4 GT-R
                  </button>
                  <button
                    type="button"
                    class="car-tab"
                    data-car-model="gt3"
                    role="tab"
                    aria-selected="false"
                  >
                    911 GT3
                  </button>
                  <button
                    type="button"
                    class="car-tab"
                    data-car-model="svj"
                    role="tab"
                    aria-selected="false"
                  >
                    SVJ V10
                  </button>
                  <button
                    type="button"
                    class="car-tab"
                    data-car-model="rs6"
                    role="tab"
                    aria-selected="false"
                  >
                    RS6 CS
                  </button>
                </div>

                <div class="car-meta-row">
                  <span id="car-spec-class" class="car-meta-class">
                    TWIN-TURBO I6 · RWD
                  </span>
                  <strong id="car-spec-vmax" class="car-meta-vmax">
                    245 MPH
                  </strong>
                </div>

                <div class="car-bars">
                  <div class="car-bar-row">
                    <span class="car-bar-lbl">SPEED</span>
                    <div class="car-bar-track" aria-hidden="true">
                      <div class="car-bar-fill car-bar-fill--speed" />
                      <div class="car-bar-segs" />
                    </div>
                    <span id="car-stat-speed" class="car-bar-val">
                      92
                    </span>
                  </div>
                  <div class="car-bar-row">
                    <span class="car-bar-lbl">GRIP</span>
                    <div class="car-bar-track" aria-hidden="true">
                      <div class="car-bar-fill car-bar-fill--grip" />
                      <div class="car-bar-segs" />
                    </div>
                    <span id="car-stat-grip" class="car-bar-val">
                      92
                    </span>
                  </div>
                  <div class="car-bar-row">
                    <span class="car-bar-lbl">NITRO</span>
                    <div class="car-bar-track" aria-hidden="true">
                      <div class="car-bar-fill car-bar-fill--nitro" />
                      <div class="car-bar-segs" />
                    </div>
                    <span id="car-stat-nitro" class="car-bar-val">
                      88
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Sleek Bottom Smoked-Glass Cockpit Launch Bar (Name Entry BEFORE Playing!) */}
            <div class="sr-dock-wrap">
              <form id="launch-form" class="sr-dock" novalidate>
                {/* Zone 1: Pre-Game Driver Name Entry */}
                <div class="dock-zone dock-zone--driver">
                  <label for="driver-name" class="dock-label">
                    DRIVER NAME <span class="dock-req">· LIVE LEADERBOARD</span>
                  </label>
                  <div class="driver-input-wrap">
                    <svg class="driver-icon" viewBox="0 0 24 24" aria-hidden="true">
                      <path
                        fill="currentColor"
                        d="M12 3C7.8 3 4.5 6.1 4.5 10.2V14c0 1.4.8 2.6 2 3.2l2.3 1.1c.6.3 1.2.4 1.9.4h2.6c.7 0 1.3-.1 1.9-.4l2.3-1.1c1.2-.6 2-1.8 2-3.2v-3.8C19.5 6.1 16.2 3 12 3zm5.2 9.4h-7.8c-.7 0-1.3-.6-1.3-1.3v-.7c0-.7.6-1.3 1.3-1.3h7.8v3.3z"
                      />
                    </svg>
                    <input
                      id="driver-name"
                      name="playerName"
                      type="text"
                      required
                      minlength={2}
                      maxlength={20}
                      placeholder="ENTER YOUR NAME..."
                      class="driver-input"
                      autocomplete="nickname"
                    />
                  </div>
                  <p id="name-error" class="name-error" aria-live="polite" />
                </div>

                <div class="dock-divider" aria-hidden="true" />

                {/* Zone 2: 6 Live 3D Luxury Metallic Paint Orbs */}
                <div class="dock-zone dock-zone--garage" role="group" aria-label="Car paint spec">
                  <div class="dock-label-row">
                    <span class="dock-label">PAINT SPEC</span>
                    <span id="garage-active-name" class="garage-active-name">
                      ROSSO CORSA
                    </span>
                  </div>
                  <div class="paint-pills">
                    <button
                      type="button"
                      class="paint-orb is-active"
                      data-car-spec="crimson"
                      aria-label="Rosso Corsa"
                      title="Rosso Corsa"
                    >
                      <span class="orb-core swatch--crimson" />
                    </button>
                    <button
                      type="button"
                      class="paint-orb"
                      data-car-spec="midnight"
                      aria-label="Sapphire GT"
                      title="Sapphire GT"
                    >
                      <span class="orb-core swatch--midnight" />
                    </button>
                    <button
                      type="button"
                      class="paint-orb"
                      data-car-spec="emerald"
                      aria-label="Aston Emerald"
                      title="Aston Emerald"
                    >
                      <span class="orb-core swatch--emerald" />
                    </button>
                    <button
                      type="button"
                      class="paint-orb"
                      data-car-spec="sunset"
                      aria-label="Papaya Gold"
                      title="Papaya Gold"
                    >
                      <span class="orb-core swatch--sunset" />
                    </button>
                    <button
                      type="button"
                      class="paint-orb"
                      data-car-spec="carbon"
                      aria-label="Stealth Carbon"
                      title="Stealth Carbon"
                    >
                      <span class="orb-core swatch--carbon" />
                    </button>
                    <button
                      type="button"
                      class="paint-orb"
                      data-car-spec="frost"
                      aria-label="Pearl Frost"
                      title="Pearl Frost"
                    >
                      <span class="orb-core swatch--frost" />
                    </button>
                  </div>
                </div>

                <div class="dock-divider" aria-hidden="true" />

                {/* Zone 3: Launch Drive CTA */}
                <div class="dock-zone dock-zone--cta">
                  <button type="submit" id="btn-play" class="cta-launch">
                    <span class="cta-launch-text">DRIVE NOW</span>
                    <span class="cta-launch-arrow" aria-hidden="true">
                      →
                    </span>
                  </button>
                </div>
              </form>

              <div class="sr-substrip">
                <div class="substrip-keys">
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
                  <span>
                    <kbd>F</kbd> FLASH
                  </span>
                  <span>
                    <kbd>C</kbd> CAMERA
                  </span>
                </div>
                <span class="substrip-tip">
                  Draft, dodge interceptors &amp; thread close calls up to 258 MPH · Scores sync live
                </span>
              </div>
            </div>
          </section>

          {/* In-Game Top Telemetry HUD */}
          <header class="hud-top">
            <div class="hud-left-stack">
              <div class="brand-chip">
                <span class="m-badge">M1</span>
                <span id="hud-driver-tag" class="brand-mini">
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

              {/* Police Heat Badge — strictly hidden unless interceptors are active */}
              <div
                id="heat-badge"
                class="heat-badge"
                data-heat="1"
                role="status"
                aria-live="polite"
                hidden
              >
                <span class="heat-strobe" aria-hidden="true">
                  <span class="heat-lamp heat-lamp--red" />
                  <span class="heat-lamp heat-lamp--blue" />
                </span>
                <span id="heat-label" class="heat-label">
                  HEAT 1
                </span>
                <span class="heat-pips" aria-hidden="true">
                  <span class="heat-pip" />
                  <span class="heat-pip" />
                  <span class="heat-pip" />
                </span>
                <span id="heat-status" class="heat-status">
                  PURSUIT
                </span>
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
              <button
                type="button"
                id="btn-cam"
                class="pill-btn pill-btn--cam"
                aria-label="Switch camera view (C)"
              >
                <span id="hud-cam-mode" class="cam-mode-txt">
                  CHASE
                </span>
                <kbd class="pill-kbd">C</kbd>
              </button>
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

          {/* Middle-Right Translucent 4-Lane Tactical Traffic Radar */}
          <aside id="radar-panel" class="radar-panel" aria-label="4-lane traffic radar" aria-hidden="true">
            <div class="radar-head">
              <span class="radar-dot" />
              <span>RADAR</span>
            </div>
            <div class="radar-frame">
              <canvas id="radar-canvas" class="radar-canvas" width={58} height={186} />
              <div class="radar-scanlines" aria-hidden="true" />
              <div class="radar-corners" aria-hidden="true" />
            </div>
            <div class="radar-lanes" aria-hidden="true">
              <span>1</span>
              <span>2</span>
              <span>3</span>
              <span>4</span>
            </div>
          </aside>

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
                  <div id="hud-draft-pill" class="draft-indicator" aria-live="polite">
                    <span class="draft-chevrons" aria-hidden="true">
                      »
                    </span>
                    <span id="hud-draft-label" class="draft-label">
                      DRAFTING
                    </span>
                    <span class="draft-rate">+N2O</span>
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
              <button
                type="button"
                id="touch-beam"
                class="touch-btn touch-btn--beam"
                aria-label="Flash High Beams"
              >
                BEAM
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
                  MENU
                </button>
              </div>
            </div>
          </section>

          {/* Split Game Over Debrief — Auto-Saved Score + Live Global Top 15 */}
          <section id="gameover-overlay" class="debrief-overlay" aria-label="Run Debrief">
            <div class="debrief-grid">
              <div class="debrief-card">
                <div class="debrief-stripe" aria-hidden="true" />
                <div class="debrief-driver-row">
                  <span class="debrief-eyebrow">RUN COMPLETE</span>
                  <div class="debrief-tag-pair">
                    <span id="go-env-tag" class="env-pill">
                      DUSK
                    </span>
                    <span id="go-car-tag" class="car-pill">
                      M4 GT-R
                    </span>
                    <span id="go-driver-pill" class="driver-pill">
                      DRIVER
                    </span>
                  </div>
                </div>
                <h2 class="debrief-title">
                  TOTALLED<span> //</span>
                </h2>
                <div id="go-rank-badge" class="rank-badge">
                  SAVING TO LIVE LEADERBOARD…
                </div>

                <div class="hero-score-block">
                  <div class="hero-score-main">
                    <span class="hero-score-lbl">FINAL SCORE</span>
                    <strong id="go-score" class="hero-score-val">
                      0
                    </strong>
                  </div>
                  <div class="hero-score-benchmarks">
                    <div id="go-pb-badge" class="bench-pill bench-pill--pb">
                      <span class="bench-lbl">PB</span>
                      <strong id="go-pb-val" class="bench-val">
                        —
                      </strong>
                    </div>
                    <div id="go-wr-badge" class="bench-pill bench-pill--wr">
                      <span class="bench-lbl">#1 GAP</span>
                      <strong id="go-wr-val" class="bench-val">
                        —
                      </strong>
                    </div>
                  </div>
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

                <p id="submit-status" class="submit-status" aria-live="polite" />

                <div class="debrief-actions">
                  <button type="button" id="btn-retry" class="btn btn-primary">
                    RUN IT BACK <kbd class="btn-kbd">R</kbd>
                  </button>
                  <button type="button" id="btn-showroom" class="btn btn-ghost">
                    CHANGE NAME / MENU
                  </button>
                </div>
              </div>

              <div class="debrief-board">
                <div class="board-panel-head">
                  <div>
                    <span class="debrief-eyebrow">LIVE CLOUDFLARE D1 STANDINGS</span>
                    <h3>WHO HAS THE BEST SCORE</h3>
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
                  <h2>TOP 15 DRIVERS</h2>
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
        <script src="/game.js?v=9" defer />
      </body>
    </html>
  );
});

export default app;
