// MOTORWAY GAP — AAA Twilight Expressway 3D Cut-Up Racer
// Sculpted ExtrudeGeometry/LatheGeometry supercar & pooled traffic, selective HDR UnrealBloomPass,
// GLSL dusk sky dome & sweeping curved-world motorway shader, 120Hz interpolated physics with
// Close-Call Slipstream Speed Surge (+MPH + points), TTC-safe living traffic AI with blinkers,
// stereo Doppler + 7-speed DCT Web Audio, animated ignition splash, Forza rolling showroom & D1 rivals.
(() => {
  const mount = document.getElementById('stage-mount');
  if (!mount || typeof window.THREE === 'undefined') return;

  const THREE = window.THREE;
  const prefersReduced =
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // =========================================================================
  // DOM REFERENCES
  // =========================================================================
  const shellEl = document.getElementById('shell');
  const bootScreenEl = document.getElementById('boot-screen');
  const bootBarEl = document.getElementById('boot-bar');
  const bootRpmEl = document.getElementById('boot-rpm');
  const bootStatusEl = document.getElementById('boot-status');

  const wrPillEl = document.getElementById('wr-pill');
  const wrSpecDotEl = document.getElementById('wr-spec-dot');
  const wrNameEl = document.getElementById('wr-name');
  const wrScoreEl = document.getElementById('wr-score');
  const wrSpeedEl = document.getElementById('wr-speed');
  const srTotalRunsEl = document.getElementById('sr-total-runs');
  const garageActiveNameEl = document.getElementById('garage-active-name');
  const srPbPillEl = document.getElementById('sr-pb-pill');
  const srPbScoreEl = document.getElementById('sr-pb-score');
  const carSelectorCardEl = document.getElementById('car-selector-card');
  const carSpecClassEl = document.getElementById('car-spec-class');
  const carSpecVmaxEl = document.getElementById('car-spec-vmax');
  const carStatSpeedEl = document.getElementById('car-stat-speed');
  const carStatGripEl = document.getElementById('car-stat-grip');
  const carStatNitroEl = document.getElementById('car-stat-nitro');

  const rivalTrackerEl = document.getElementById('rival-tracker');
  const rivalRankEl = document.getElementById('rival-rank');
  const rivalNameEl = document.getElementById('rival-name');
  const rivalDeltaEl = document.getElementById('rival-delta');
  const rivalFillEl = document.getElementById('rival-fill');
  const heatBadgeEl = document.getElementById('heat-badge');
  const heatLabelEl = document.getElementById('heat-label');
  const heatStatusEl = document.getElementById('heat-status');
  const btnCam = document.getElementById('btn-cam');
  const hudCamModeEl = document.getElementById('hud-cam-mode');
  const hudDraftLabelEl = document.getElementById('hud-draft-label');
  const radarPanelEl = document.getElementById('radar-panel');
  const radarCanvas = document.getElementById('radar-canvas');
  const radarCtx = radarCanvas ? radarCanvas.getContext('2d') : null;
  if (radarCanvas && radarCtx) {
    const rdpr = Math.min(window.devicePixelRatio || 1, 2);
    radarCanvas.width = 58 * rdpr;
    radarCanvas.height = 186 * rdpr;
    radarCtx.setTransform(rdpr, 0, 0, rdpr, 0, 0);
  }

  const scoreEl = document.getElementById('hud-score');
  const comboEl = document.getElementById('hud-combo');
  const comboFillEl = document.getElementById('hud-combo-fill');
  const closeEl = document.getElementById('hud-close');
  const distEl = document.getElementById('hud-dist');
  const mphEl = document.getElementById('hud-mph');
  const gearEl = document.getElementById('hud-gear');
  const speedArcEl = document.getElementById('hud-speed-arc');
  const nitroPctEl = document.getElementById('hud-nitro-pct');
  const nitroFillEl = document.getElementById('hud-nitro-fill');
  const multNoteEl = document.getElementById('hud-multiplier-note');
  const calloutEl = document.getElementById('hud-callout');
  const speedSurgeEl = document.getElementById('hud-speed-surge');
  const clusterCardEl = document.getElementById('cluster-card');
  const speedVignetteEl = document.getElementById('speed-vignette');
  const shiftLedEls = Array.from(document.querySelectorAll('#shift-leds .shift-led'));

  const btnPlay = document.getElementById('btn-play');
  const btnPause = document.getElementById('btn-pause');
  const btnMute = document.getElementById('btn-mute');
  const btnShowroomMute = document.getElementById('btn-showroom-mute');
  const btnBoard = document.getElementById('btn-board');
  const btnOvBoard = document.getElementById('btn-ov-board');
  const btnCloseBoard = document.getElementById('btn-close-board');
  const btnResume = document.getElementById('btn-resume');
  const btnPauseRestart = document.getElementById('btn-pause-restart');
  const btnPauseShowroom = document.getElementById('btn-pause-showroom');
  const btnRetry = document.getElementById('btn-retry');
  const btnShowroom = document.getElementById('btn-showroom');

  const touchLeft = document.getElementById('touch-left');
  const touchRight = document.getElementById('touch-right');
  const touchNitro = document.getElementById('touch-nitro');
  const touchBeam = document.getElementById('touch-beam');
  const touchBrake = document.getElementById('touch-brake');

  const goRankBadgeEl = document.getElementById('go-rank-badge');
  const goDriverPillEl = document.getElementById('go-driver-pill');
  const goEnvTagEl = document.getElementById('go-env-tag');
  const goCarTagEl = document.getElementById('go-car-tag');
  const goPbBadgeEl = document.getElementById('go-pb-badge');
  const goPbValEl = document.getElementById('go-pb-val');
  const goWrBadgeEl = document.getElementById('go-wr-badge');
  const goWrValEl = document.getElementById('go-wr-val');
  const goScoreEl = document.getElementById('go-score');
  const goCloseEl = document.getElementById('go-close');
  const goMphEl = document.getElementById('go-mph');
  const goComboEl = document.getElementById('go-combo');
  const goDistEl = document.getElementById('go-dist');
  const goLbMetaEl = document.getElementById('go-lb-meta');
  const goLbBodyEl = document.getElementById('go-lb-body');
  const launchForm = document.getElementById('launch-form');
  const driverInput = document.getElementById('driver-name');
  const nameErrorEl = document.getElementById('name-error');
  const hudDriverTagEl = document.getElementById('hud-driver-tag');
  const submitStatusEl = document.getElementById('submit-status');

  const boardModal = document.getElementById('board-modal');
  const lbMetaEl = document.getElementById('lb-meta');
  const lbBodyEl = document.getElementById('lb-body');

  const specTileEls = Array.from(document.querySelectorAll('[data-car-spec]'));
  const modelTileEls = Array.from(document.querySelectorAll('[data-car-model]'));
  const weatherTileEls = Array.from(document.querySelectorAll('[data-weather]'));

  // =========================================================================
  // 4-CAR LIVE 3D GARAGE & 6 LUXURY METALLIC PAINT FINISHES
  // =========================================================================
  const CAR_MODELS = {
    m4: {
      key: 'm4',
      shortLabel: 'M4 GT-R',
      label: 'M4 GT-R COUPE',
      classLabel: 'TWIN-TURBO I6 · RWD',
      vmaxLabel: '245 MPH',
      stats: { speed: 92, grip: 92, nitro: 88 },
      phys: {
        topSpeedMph: 245,
        boostBonus: 52,
        latMult: 1.0,
        steerMult: 1.0,
        nitroDrain: 25.0,
        nitroRegen: 5.0,
        nitroGainMult: 1.0,
      },
      flames: [
        [-0.64, 0.33, 2.13, 1.0],
        [-0.47, 0.33, 2.17, 1.0],
        [0.47, 0.33, 2.17, 1.0],
        [0.64, 0.33, 2.13, 1.0],
      ],
      trailAnchor: { x: 0.72, y: 0.735, z: 2.14 },
    },
    gt3: {
      key: 'gt3',
      shortLabel: '911 GT3',
      label: '911 GT3 RS',
      classLabel: 'FLAT-6 9K RPM · RWD',
      vmaxLabel: '242 MPH',
      stats: { speed: 90, grip: 99, nitro: 86 },
      phys: {
        topSpeedMph: 242,
        boostBonus: 50,
        latMult: 1.1,
        steerMult: 1.16,
        nitroDrain: 26.0,
        nitroRegen: 4.8,
        nitroGainMult: 0.98,
      },
      flames: [
        [-0.125, 0.34, 2.15, 1.12],
        [0.125, 0.34, 2.15, 1.12],
      ],
      trailAnchor: { x: 0.8, y: 0.725, z: 2.1 },
    },
    svj: {
      key: 'svj',
      shortLabel: 'SVJ V10',
      label: 'HURACÁN SVJ',
      classLabel: 'EXOTIC NA V10 · AWD',
      vmaxLabel: '258 MPH',
      stats: { speed: 100, grip: 94, nitro: 92 },
      phys: {
        topSpeedMph: 258,
        boostBonus: 58,
        latMult: 1.04,
        steerMult: 1.05,
        nitroDrain: 23.5,
        nitroRegen: 5.4,
        nitroGainMult: 1.05,
      },
      flames: [
        [-0.21, 0.61, 2.18, 1.24],
        [0.21, 0.61, 2.18, 1.24],
      ],
      trailAnchor: { x: 0.78, y: 0.69, z: 2.1 },
    },
    rs6: {
      key: 'rs6',
      shortLabel: 'RS6 CS',
      label: 'RS6 AVANT CS',
      classLabel: 'BI-TURBO V8 · QUATTRO',
      vmaxLabel: '248 MPH',
      stats: { speed: 94, grip: 88, nitro: 100 },
      phys: {
        topSpeedMph: 248,
        boostBonus: 55,
        latMult: 0.94,
        steerMult: 0.92,
        nitroDrain: 20.5,
        nitroRegen: 6.4,
        nitroGainMult: 1.18,
      },
      flames: [
        [-0.62, 0.34, 2.17, 1.38],
        [0.62, 0.34, 2.17, 1.38],
      ],
      trailAnchor: { x: 0.8, y: 0.8, z: 2.14 },
    },
  };

  // 6 luxury metallic paints; dbSpec maps safely onto D1 CHECK ('crimson','midnight','emerald','sunset')
  const PAINT_SPECS = {
    crimson: {
      label: 'ROSSO CORSA',
      dbSpec: 'crimson',
      body: 0xd9163a,
      trim: 0x0e1017,
      rim: 0xe6ebf2,
      caliper: 0xffc42e,
      roughness: 0.14,
      metalness: 0.72,
      clearcoat: 1.0,
      clearcoatRoughness: 0.05,
    },
    midnight: {
      label: 'SAPPHIRE GT',
      dbSpec: 'midnight',
      body: 0x1d4ed8,
      trim: 0x0d111a,
      rim: 0xf1f5f9,
      caliper: 0x38d6ff,
      roughness: 0.13,
      metalness: 0.78,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
    },
    emerald: {
      label: 'ASTON EMERALD',
      dbSpec: 'emerald',
      body: 0x056e4d,
      trim: 0x0d1216,
      rim: 0xe8c474,
      caliper: 0xf59e0b,
      roughness: 0.15,
      metalness: 0.76,
      clearcoat: 1.0,
      clearcoatRoughness: 0.05,
    },
    sunset: {
      label: 'PAPAYA GOLD',
      dbSpec: 'sunset',
      body: 0xea580c,
      trim: 0x121218,
      rim: 0xd4d8e0,
      caliper: 0xff2e4c,
      roughness: 0.14,
      metalness: 0.68,
      clearcoat: 1.0,
      clearcoatRoughness: 0.05,
    },
    carbon: {
      label: 'STEALTH CARBON',
      dbSpec: 'midnight',
      body: 0x181c24,
      trim: 0x0a0c10,
      rim: 0xdcb46a,
      caliper: 0xff2e4c,
      roughness: 0.22,
      metalness: 0.84,
      clearcoat: 0.85,
      clearcoatRoughness: 0.12,
    },
    frost: {
      label: 'PEARL FROST',
      dbSpec: 'crimson',
      body: 0xe4edf8,
      trim: 0x10131b,
      rim: 0x1e2430,
      caliper: 0xe11d48,
      roughness: 0.12,
      metalness: 0.48,
      clearcoat: 1.0,
      clearcoatRoughness: 0.03,
    },
  };
  const CAR_SPECS = PAINT_SPECS;

  let selectedModel = 'm4';
  let selectedSpec = 'crimson';
  let personalBest = 0;

  try {
    const savedTag = window.localStorage.getItem('motorway_gap_tag');
    if (savedTag && driverInput) driverInput.value = savedTag;
    const savedSpec = window.localStorage.getItem('motorway_gap_spec');
    if (savedSpec && PAINT_SPECS[savedSpec]) selectedSpec = savedSpec;
    const savedModel = window.localStorage.getItem('motorway_gap_model');
    if (savedModel && CAR_MODELS[savedModel]) selectedModel = savedModel;
    const savedPb = Number(window.localStorage.getItem('motorway_gap_pb') || 0);
    if (Number.isFinite(savedPb) && savedPb > 0) personalBest = Math.floor(savedPb);
  } catch {
    // ignore storage restrictions
  }

  const getActiveModel = () => CAR_MODELS[selectedModel] || CAR_MODELS.m4;
  const getActivePaint = () => PAINT_SPECS[selectedSpec] || PAINT_SPECS.crimson;

  const syncPbUi = () => {
    if (srPbPillEl && srPbScoreEl) {
      if (personalBest > 0) {
        srPbPillEl.hidden = false;
        srPbScoreEl.textContent = personalBest.toLocaleString('en-GB');
      } else {
        srPbPillEl.hidden = true;
      }
    }
  };
  syncPbUi();

  // =========================================================================
  // AAA PROCEDURAL WEB AUDIO (4 Car Engine Profiles, Cross-Coupled Tunnel
  // Slapback Reverb, Rain/Thunder Bed, UK Police Siren Doppler, Mirror Graze,
  // Lift-Off Overrun Crackle & 7-Speed DCT/PDK/ISR/ZF8 Shifts)
  // =========================================================================
  let audioCtx = null;
  let masterGain = null;
  let sfxBus = null;
  let noiseBuf = null;
  let pinkBuf = null;
  let pinkLoopEnd = 2.4;

  let engineOsc1 = null;
  let engineOsc2 = null;
  let engineOsc3 = null;
  let engineSub = null;
  let engineOsc1Gain = null;
  let engineOsc2Gain = null;
  let engineOsc3Gain = null;
  let engineSubGain = null;
  let engineShaper = null;
  let engineFilter = null;
  let engineSnarlFilter = null;
  let engineSnarlGain = null;
  let engineLfo = null;
  let engineLfoFreqGain = null;
  let engineLfoFiltGain = null;
  let engineGain = null;
  let turboOsc = null;
  let turboGain = null;

  let roadNoiseSrc = null;
  let roadFilter = null;
  let roadGain = null;
  let rainNoiseSrc = null;
  let rainBodyHP = null;
  let rainFilter = null;
  let rainGain = null;
  let rainHissSrc = null;
  let rainHissFilter = null;
  let rainHissGain = null;

  let tunnelShelf = null;
  let tunnelInputLP = null;
  let tunnelDelayA = null;
  let tunnelDelayB = null;
  let tunnelFbAA = null;
  let tunnelFbBB = null;
  let tunnelFbAB = null;
  let tunnelFbBA = null;
  let tunnelFbFilterA = null;
  let tunnelFbFilterB = null;
  let tunnelWetGain = null;

  let muted = false;
  let activeEngineId = selectedModel;
  let audioInTunnel = false;
  let audioWeatherMode = 'dusk';
  let wasBoostingAudio = false;
  let wasBrakingAudio = false;
  let lastLiftOffTime = -10;

  const makeDriveCurve = (k = 2.6) => {
    const n = 256;
    const curve = new Float32Array(n);
    for (let i = 0; i < n; i += 1) {
      const x = (i * 2) / (n - 1) - 1;
      curve[i] = Math.tanh(k * x);
    }
    return curve;
  };

  const DRIVE_CURVES = {
    m4: makeDriveCurve(2.6),
    gt3: makeDriveCurve(3.4),
    svj: makeDriveCurve(3.8),
    rs6: makeDriveCurve(3.1),
  };

  const FLUTTER_M4 = [0.09, 0.068, 0.046, 0.025];
  const FLUTTER_RS6 = [0.115, 0.088, 0.064, 0.044, 0.024];
  const CRACKLE_JITTER = [0.0, 0.008, -0.006, 0.011, -0.004];

  const ENGINE_PROFILES = {
    m4: {
      w1: 'sawtooth', w2: 'sawtooth', w3: 'triangle', wSub: 'sine',
      r1: 1.0, r2: 1.498, r3: 1.996, rSub: 0.5,
      g1: 0.56, g2: 0.42, g3: 0.34, gSub: 0.28,
      baseStart: 50, baseSpan: 86, boostFreqAdd: 16,
      lpStart: 320, lpSpan: 480, lpBoostAdd: 420, lpQ: 1.7,
      bpStart: 620, bpSpan: 880, bpQ: 2.8, bpGain: 0.24,
      lfoRate: 0, lfoFreqDepth: 0, lfoFiltDepth: 0,
      gainBase: 0.031, gainBoost: 0.046,
      hasTurbo: true, turboStart: 1550, turboSpan: 1950, turboBoostAdd: 980,
      turboBaseVol: 0.004, turboBoostVol: 0.015, turboSurgeVol: 0.008,
      shiftCut: 0.068, shiftToneStart: 102, shiftToneEnd: 44, shiftToneVol: 0.13,
      shiftNoiseStart: 1050, shiftNoiseEnd: 320, shiftNoiseVol: 0.095, shiftExtraPop: false,
      cracklePops: 2, crackleToneFreq: 165, crackleNoiseFreq: 780, crackleVol: 0.075, crackleSpread: 0.055,
      startBase: 72, startPeak: 248, startIdle: 126, startFlaredPops: 2,
    },
    gt3: {
      w1: 'sawtooth', w2: 'sawtooth', w3: 'sawtooth', wSub: 'triangle',
      r1: 1.0, r2: 1.501, r3: 2.996, rSub: 0.5,
      g1: 0.48, g2: 0.44, g3: 0.46, gSub: 0.14,
      baseStart: 68, baseSpan: 122, boostFreqAdd: 22,
      lpStart: 460, lpSpan: 920, lpBoostAdd: 560, lpQ: 2.3,
      bpStart: 980, bpSpan: 1450, bpQ: 4.4, bpGain: 0.48,
      lfoRate: 14.0, lfoFreqDepth: 0.6, lfoFiltDepth: 14,
      gainBase: 0.029, gainBoost: 0.044,
      hasTurbo: false, turboStart: 2700, turboSpan: 1600, turboBoostAdd: 520,
      turboBaseVol: 0.0001, turboBoostVol: 0.0022, turboSurgeVol: 0.0008,
      shiftCut: 0.052, shiftToneStart: 132, shiftToneEnd: 58, shiftToneVol: 0.11,
      shiftNoiseStart: 1450, shiftNoiseEnd: 440, shiftNoiseVol: 0.095, shiftExtraPop: false,
      cracklePops: 3, crackleToneFreq: 210, crackleNoiseFreq: 1180, crackleVol: 0.085, crackleSpread: 0.044,
      startBase: 94, startPeak: 356, startIdle: 168, startFlaredPops: 2,
    },
    svj: {
      w1: 'sawtooth', w2: 'sawtooth', w3: 'sawtooth', wSub: 'sine',
      r1: 1.0, r2: 1.251, r3: 2.497, rSub: 0.5,
      g1: 0.5, g2: 0.48, g3: 0.44, gSub: 0.16,
      baseStart: 78, baseSpan: 146, boostFreqAdd: 26,
      lpStart: 500, lpSpan: 1080, lpBoostAdd: 620, lpQ: 2.5,
      bpStart: 1120, bpSpan: 1650, bpQ: 3.8, bpGain: 0.46,
      lfoRate: 16.0, lfoFreqDepth: 0.9, lfoFiltDepth: 18,
      gainBase: 0.027, gainBoost: 0.041,
      hasTurbo: false, turboStart: 2950, turboSpan: 1850, turboBoostAdd: 600,
      turboBaseVol: 0.0001, turboBoostVol: 0.002, turboSurgeVol: 0.0006,
      shiftCut: 0.062, shiftToneStart: 110, shiftToneEnd: 40, shiftToneVol: 0.145,
      shiftNoiseStart: 1600, shiftNoiseEnd: 260, shiftNoiseVol: 0.125, shiftExtraPop: true,
      cracklePops: 5, crackleToneFreq: 195, crackleNoiseFreq: 1340, crackleVol: 0.115, crackleSpread: 0.042,
      startBase: 106, startPeak: 410, startIdle: 190, startFlaredPops: 3,
    },
    rs6: {
      w1: 'sawtooth', w2: 'square', w3: 'triangle', wSub: 'triangle',
      r1: 1.0, r2: 1.333, r3: 1.994, rSub: 0.5,
      g1: 0.54, g2: 0.44, g3: 0.14, gSub: 0.68,
      baseStart: 36, baseSpan: 58, boostFreqAdd: 11,
      lpStart: 220, lpSpan: 340, lpBoostAdd: 310, lpQ: 1.9,
      bpStart: 340, bpSpan: 480, bpQ: 2.2, bpGain: 0.28,
      lfoRate: 9.5, lfoFreqDepth: 1.8, lfoFiltDepth: 32,
      gainBase: 0.036, gainBoost: 0.052,
      hasTurbo: true, turboStart: 1220, turboSpan: 1580, turboBoostAdd: 760,
      turboBaseVol: 0.0045, turboBoostVol: 0.017, turboSurgeVol: 0.009,
      shiftCut: 0.088, shiftToneStart: 82, shiftToneEnd: 28, shiftToneVol: 0.155,
      shiftNoiseStart: 520, shiftNoiseEnd: 140, shiftNoiseVol: 0.115, shiftExtraPop: true,
      cracklePops: 4, crackleToneFreq: 115, crackleNoiseFreq: 480, crackleVol: 0.105, crackleSpread: 0.062,
      startBase: 48, startPeak: 156, startIdle: 82, startFlaredPops: 3,
    },
  };

  const applyEngineProfileToNodes = (smooth = true) => {
    if (!audioCtx || !engineOsc1 || !engineShaper) return;
    const p = ENGINE_PROFILES[activeEngineId] || ENGINE_PROFILES.m4;
    const now = audioCtx.currentTime;
    const tau = smooth ? 0.04 : 0.005;

    if (smooth && engineGain && engineGain.gain.value > 0.001) {
      engineGain.gain.setTargetAtTime(0.0001, now, 0.008);
    }

    engineOsc1.type = p.w1;
    engineOsc2.type = p.w2;
    engineOsc3.type = p.w3;
    engineSub.type = p.wSub;

    engineOsc1Gain.gain.setTargetAtTime(p.g1, now, tau);
    engineOsc2Gain.gain.setTargetAtTime(p.g2, now, tau);
    engineOsc3Gain.gain.setTargetAtTime(p.g3, now, tau);
    engineSubGain.gain.setTargetAtTime(p.gSub, now, tau);

    engineShaper.curve = DRIVE_CURVES[activeEngineId] || DRIVE_CURVES.m4;
    engineFilter.Q.setTargetAtTime(p.lpQ, now, tau);
    engineSnarlFilter.Q.setTargetAtTime(p.bpQ, now, tau);
    engineSnarlGain.gain.setTargetAtTime(p.bpGain, now, tau);

    if (engineLfo) {
      engineLfo.frequency.setTargetAtTime(Math.max(0.1, p.lfoRate), now, tau);
      engineLfoFreqGain.gain.setTargetAtTime(p.lfoFreqDepth, now, tau);
      engineLfoFiltGain.gain.setTargetAtTime(p.lfoFiltDepth, now, tau);
    }
  };

  const setEngineProfile = (carModelId) => {
    const nextId = ENGINE_PROFILES[carModelId] ? carModelId : 'm4';
    if (nextId === activeEngineId && engineOsc1) return;
    activeEngineId = nextId;
    applyEngineProfileToNodes(true);
  };

  const setWeatherAudio = (weatherMode) => {
    audioWeatherMode = typeof weatherMode === 'string' ? weatherMode : 'dusk';
    if (audioCtx && rainGain && (muted || audioWeatherMode !== 'rain')) {
      const now = audioCtx.currentTime;
      rainGain.gain.setTargetAtTime(0.0001, now, 0.18);
      if (rainHissGain) rainHissGain.gain.setTargetAtTime(0.0001, now, 0.16);
    }
  };

  const ensureAudio = () => {
    if (muted) return null;
    if (!audioCtx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return null;
      audioCtx = new Ctx();

      const comp = audioCtx.createDynamicsCompressor();
      comp.threshold.value = -10;
      comp.ratio.value = 6;
      comp.attack.value = 0.005;
      comp.release.value = 0.12;

      masterGain = audioCtx.createGain();
      masterGain.gain.value = 0.92;
      masterGain.connect(comp);
      comp.connect(audioCtx.destination);

      sfxBus = audioCtx.createGain();
      sfxBus.gain.value = 1.0;
      sfxBus.connect(masterGain);

      // Cross-coupled tunnel slapback delay (0.055s + 0.095s) + low-shelf resonance boost
      tunnelShelf = audioCtx.createBiquadFilter();
      tunnelShelf.type = 'lowshelf';
      tunnelShelf.frequency.value = 175;
      tunnelShelf.gain.value = 8.0;

      tunnelInputLP = audioCtx.createBiquadFilter();
      tunnelInputLP.type = 'lowpass';
      tunnelInputLP.frequency.value = 2600;
      tunnelInputLP.Q.value = 0.7;

      tunnelDelayA = audioCtx.createDelay(0.2);
      tunnelDelayA.delayTime.value = 0.055;
      tunnelDelayB = audioCtx.createDelay(0.2);
      tunnelDelayB.delayTime.value = 0.095;

      tunnelFbFilterA = audioCtx.createBiquadFilter();
      tunnelFbFilterA.type = 'lowpass';
      tunnelFbFilterA.frequency.value = 1950;
      tunnelFbFilterA.Q.value = 0.5;

      tunnelFbFilterB = audioCtx.createBiquadFilter();
      tunnelFbFilterB.type = 'lowpass';
      tunnelFbFilterB.frequency.value = 1850;
      tunnelFbFilterB.Q.value = 0.5;

      tunnelFbAA = audioCtx.createGain();
      tunnelFbAA.gain.value = 0.26;
      tunnelFbBB = audioCtx.createGain();
      tunnelFbBB.gain.value = 0.24;
      tunnelFbAB = audioCtx.createGain();
      tunnelFbAB.gain.value = 0.22;
      tunnelFbBA = audioCtx.createGain();
      tunnelFbBA.gain.value = 0.22;

      tunnelWetGain = audioCtx.createGain();
      tunnelWetGain.gain.value = 0.0001;

      sfxBus.connect(tunnelShelf);
      tunnelShelf.connect(tunnelInputLP);
      tunnelInputLP.connect(tunnelDelayA);
      tunnelInputLP.connect(tunnelDelayB);

      tunnelDelayA.connect(tunnelFbAA);
      tunnelDelayB.connect(tunnelFbBA);
      tunnelFbAA.connect(tunnelFbFilterA);
      tunnelFbBA.connect(tunnelFbFilterA);
      tunnelFbFilterA.connect(tunnelDelayA);

      tunnelDelayB.connect(tunnelFbBB);
      tunnelDelayA.connect(tunnelFbAB);
      tunnelFbBB.connect(tunnelFbFilterB);
      tunnelFbAB.connect(tunnelFbFilterB);
      tunnelFbFilterB.connect(tunnelDelayB);

      if (audioCtx.createStereoPanner) {
        const panA = audioCtx.createStereoPanner();
        panA.pan.value = -0.55;
        const panB = audioCtx.createStereoPanner();
        panB.pan.value = 0.55;
        tunnelDelayA.connect(panA);
        tunnelDelayB.connect(panB);
        panA.connect(tunnelWetGain);
        panB.connect(tunnelWetGain);
      } else {
        tunnelDelayA.connect(tunnelWetGain);
        tunnelDelayB.connect(tunnelWetGain);
      }
      tunnelWetGain.connect(masterGain);

      const whiteLen = Math.floor(audioCtx.sampleRate * 1.5);
      noiseBuf = audioCtx.createBuffer(1, whiteLen, audioCtx.sampleRate);
      const wCh = noiseBuf.getChannelData(0);
      for (let i = 0; i < whiteLen; i += 1) wCh[i] = Math.random() * 2 - 1;

      const pinkLen = Math.floor(audioCtx.sampleRate * 2.5);
      const pinkFadeLen = Math.min(2048, Math.floor(pinkLen * 0.05));
      pinkBuf = audioCtx.createBuffer(1, pinkLen, audioCtx.sampleRate);
      const pCh = pinkBuf.getChannelData(0);
      let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
      for (let i = -1024; i < pinkLen; i += 1) {
        const white = Math.random() * 2 - 1;
        b0 = 0.99886 * b0 + white * 0.0555179;
        b1 = 0.99332 * b1 + white * 0.0750759;
        b2 = 0.969 * b2 + white * 0.153852;
        b3 = 0.8665 * b3 + white * 0.3104856;
        b4 = 0.55 * b4 + white * 0.5329522;
        b5 = -0.7616 * b5 - white * 0.016898;
        const val = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.11;
        b6 = white * 0.115926;
        if (i >= 0) pCh[i] = val > 1 ? 1 : val < -1 ? -1 : val;
      }
      const tailStart = pinkLen - pinkFadeLen;
      for (let i = 0; i < pinkFadeLen; i += 1) {
        const a = i / pinkFadeLen;
        pCh[i] = pCh[i] * a + pCh[tailStart + i] * (1 - a);
      }
      pinkLoopEnd = tailStart / audioCtx.sampleRate;

      engineOsc1 = audioCtx.createOscillator();
      engineOsc2 = audioCtx.createOscillator();
      engineOsc3 = audioCtx.createOscillator();
      engineSub = audioCtx.createOscillator();
      engineOsc1Gain = audioCtx.createGain();
      engineOsc2Gain = audioCtx.createGain();
      engineOsc3Gain = audioCtx.createGain();
      engineSubGain = audioCtx.createGain();
      engineShaper = audioCtx.createWaveShaper();

      engineFilter = audioCtx.createBiquadFilter();
      engineFilter.type = 'lowpass';
      engineFilter.frequency.value = 400;
      engineFilter.Q.value = 1.7;

      engineSnarlFilter = audioCtx.createBiquadFilter();
      engineSnarlFilter.type = 'bandpass';
      engineSnarlFilter.frequency.value = 800;
      engineSnarlFilter.Q.value = 2.8;
      engineSnarlGain = audioCtx.createGain();
      engineSnarlGain.gain.value = 0.24;

      engineLfo = audioCtx.createOscillator();
      engineLfo.type = 'sine';
      engineLfo.frequency.value = 9.5;
      engineLfoFreqGain = audioCtx.createGain();
      engineLfoFreqGain.gain.value = 0;
      engineLfoFiltGain = audioCtx.createGain();
      engineLfoFiltGain.gain.value = 0;
      engineLfo.connect(engineLfoFreqGain);
      engineLfo.connect(engineLfoFiltGain);
      engineLfoFreqGain.connect(engineSub.frequency);
      engineLfoFiltGain.connect(engineFilter.frequency);

      engineGain = audioCtx.createGain();
      engineGain.gain.value = 0.0001;

      engineOsc1.connect(engineOsc1Gain);
      engineOsc2.connect(engineOsc2Gain);
      engineOsc3.connect(engineOsc3Gain);
      engineOsc1Gain.connect(engineShaper);
      engineOsc2Gain.connect(engineShaper);
      engineOsc3Gain.connect(engineShaper);
      engineSub.connect(engineSubGain);
      engineSubGain.connect(engineFilter);
      engineShaper.connect(engineFilter);
      engineShaper.connect(engineSnarlFilter);
      engineSnarlFilter.connect(engineSnarlGain);
      engineFilter.connect(engineGain);
      engineSnarlGain.connect(engineGain);
      engineGain.connect(sfxBus);

      applyEngineProfileToNodes(false);
      engineOsc1.start();
      engineOsc2.start();
      engineOsc3.start();
      engineSub.start();
      engineLfo.start();

      turboOsc = audioCtx.createOscillator();
      turboOsc.type = 'sine';
      turboGain = audioCtx.createGain();
      turboGain.gain.value = 0.0001;
      turboOsc.connect(turboGain);
      turboGain.connect(sfxBus);
      turboOsc.start();

      roadNoiseSrc = audioCtx.createBufferSource();
      roadNoiseSrc.buffer = noiseBuf;
      roadNoiseSrc.loop = true;
      roadFilter = audioCtx.createBiquadFilter();
      roadFilter.type = 'lowpass';
      roadFilter.frequency.value = 320;
      roadGain = audioCtx.createGain();
      roadGain.gain.value = 0.0001;
      roadNoiseSrc.connect(roadFilter);
      roadFilter.connect(roadGain);
      roadGain.connect(masterGain);
      roadNoiseSrc.start();

      rainNoiseSrc = audioCtx.createBufferSource();
      rainNoiseSrc.buffer = pinkBuf;
      rainNoiseSrc.loop = true;
      rainNoiseSrc.loopStart = 0;
      rainNoiseSrc.loopEnd = pinkLoopEnd;
      rainBodyHP = audioCtx.createBiquadFilter();
      rainBodyHP.type = 'highpass';
      rainBodyHP.frequency.value = 260;
      rainFilter = audioCtx.createBiquadFilter();
      rainFilter.type = 'lowpass';
      rainFilter.frequency.value = 2400;
      rainFilter.Q.value = 0.6;
      rainGain = audioCtx.createGain();
      rainGain.gain.value = 0.0001;
      rainNoiseSrc.connect(rainBodyHP);
      rainBodyHP.connect(rainFilter);
      rainFilter.connect(rainGain);
      rainGain.connect(masterGain);
      rainNoiseSrc.start();

      rainHissSrc = audioCtx.createBufferSource();
      rainHissSrc.buffer = noiseBuf;
      rainHissSrc.loop = true;
      rainHissFilter = audioCtx.createBiquadFilter();
      rainHissFilter.type = 'highpass';
      rainHissFilter.frequency.value = 3800;
      rainHissGain = audioCtx.createGain();
      rainHissGain.gain.value = 0.0001;
      rainHissSrc.connect(rainHissFilter);
      rainHissFilter.connect(rainHissGain);
      rainHissGain.connect(masterGain);
      rainHissSrc.start();
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  };

  // 7-Speed DCT Gear + RPM model (shared scratch object to avoid allocations)
  const gearInfo = { gear: 4, rpm: 0.55 };
  let activeGear = 4;
  let gearCooldown = 0;
  let shiftCutTimer = 0;

  const computeGearAndRpm = (mph) => {
    const topCap = getActiveModel().phys.topSpeedMph;
    let g = 7;
    let r = 0.56;
    if (mph < 98) {
      g = 3;
      r = 0.42 + ((mph - 70) / 28) * 0.54;
    } else if (mph < 128) {
      g = 4;
      r = 0.48 + ((mph - 98) / 30) * 0.48;
    } else if (mph < 158) {
      g = 5;
      r = 0.5 + ((mph - 128) / 30) * 0.47;
    } else if (mph < 192) {
      g = 6;
      r = 0.52 + ((mph - 158) / 34) * 0.46;
    } else {
      g = 7;
      r = 0.56 + ((mph - 192) / Math.max(50, topCap - 192)) * 0.44;
    }
    gearInfo.gear = g;
    gearInfo.rpm = THREE.MathUtils.clamp(r, 0.25, 1.0);
    return gearInfo;
  };

  const playTone = (
    freq,
    dur,
    type = 'triangle',
    vol = 0.1,
    endFreq = null,
    delay = 0,
    pan = 0,
    sendTunnel = true
  ) => {
    const ctx = ensureAudio();
    if (!ctx || !masterGain) return;
    const t = ctx.currentTime + delay;
    const bus = sendTunnel && sfxBus ? sfxBus : masterGain;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(Math.max(20, freq), t);
    if (endFreq) osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(Math.max(0.0002, vol), t + Math.min(0.01, dur * 0.3));
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(g);
    if (pan !== 0 && ctx.createStereoPanner) {
      const p = ctx.createStereoPanner();
      p.pan.setValueAtTime(THREE.MathUtils.clamp(pan, -1, 1), t);
      g.connect(p);
      p.connect(bus);
    } else {
      g.connect(bus);
    }
    osc.start(t);
    osc.stop(t + dur + 0.025);
  };

  const playNoiseBurst = (
    dur,
    vol,
    startFreq,
    endFreq,
    q = 1.6,
    delay = 0,
    pan = 0,
    sendTunnel = true
  ) => {
    const ctx = ensureAudio();
    if (!ctx || !noiseBuf || !masterGain) return;
    const t = ctx.currentTime + delay;
    const bus = sendTunnel && sfxBus ? sfxBus : masterGain;
    const src = ctx.createBufferSource();
    src.buffer = noiseBuf;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.value = q;
    filter.frequency.setValueAtTime(Math.max(60, startFreq), t);
    filter.frequency.exponentialRampToValueAtTime(Math.max(60, endFreq), t + dur);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(Math.max(0.0002, vol), t + Math.min(0.022, dur * 0.25));
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(filter);
    filter.connect(g);
    if (pan !== 0 && ctx.createStereoPanner) {
      const p = ctx.createStereoPanner();
      p.pan.setValueAtTime(THREE.MathUtils.clamp(pan, -1, 1), t);
      p.pan.linearRampToValueAtTime(THREE.MathUtils.clamp(pan * 1.12, -1, 1), t + dur);
      g.connect(p);
      p.connect(bus);
    } else {
      g.connect(bus);
    }
    const maxOffset = Math.max(0.01, noiseBuf.duration - dur - 0.02);
    src.start(t, Math.random() * maxOffset, dur + 0.02);
  };

  const playTurboBlowOff = (strength = 1.0, delay = 0, pan = 0) => {
    const p = ENGINE_PROFILES[activeEngineId] || ENGINE_PROFILES.m4;
    if (!p.hasTurbo) return;
    const s = THREE.MathUtils.clamp(strength, 0.35, 1.35);
    if (activeEngineId === 'rs6') {
      playNoiseBurst(0.14, 0.095 * s, 3200, 1100, 2.6, delay, pan, true);
      for (let f = 0; f < FLUTTER_RS6.length; f += 1) {
        playNoiseBurst(0.048, FLUTTER_RS6[f] * s, 2350 - f * 240, 1150, 5.4, delay + 0.03 + f * 0.048, pan, true);
      }
    } else {
      for (let f = 0; f < FLUTTER_M4.length; f += 1) {
        playNoiseBurst(0.042, FLUTTER_M4[f] * s, 2750 - f * 310, 1450, 6.2, delay + f * 0.046, pan, true);
      }
    }
  };

  const sfxGearShift = (isUp) => {
    const p = ENGINE_PROFILES[activeEngineId] || ENGINE_PROFILES.m4;
    if (isUp) {
      shiftCutTimer = p.shiftCut;
      playTone(p.shiftToneStart, 0.09, 'sine', p.shiftToneVol, p.shiftToneEnd, 0, 0, true);
      playNoiseBurst(0.072, p.shiftNoiseVol, p.shiftNoiseStart, p.shiftNoiseEnd, 1.5, 0, 0, true);
      if (p.shiftExtraPop) {
        playNoiseBurst(0.038, p.crackleVol * 0.72, p.crackleNoiseFreq * 1.15, 240, 1.4, 0.055, 0, true);
      }
    } else {
      playNoiseBurst(0.055, 0.065, p.shiftNoiseStart * 0.75, Math.max(180, p.shiftNoiseEnd * 0.8), 1.4, 0, 0, true);
    }
  };

  const sfxLiftOffCrackle = (intensity = 1.0) => {
    const ctx = ensureAudio();
    if (!ctx || !masterGain) return;
    if (ctx.currentTime - lastLiftOffTime < 0.42) return;
    lastLiftOffTime = ctx.currentTime;

    const p = ENGINE_PROFILES[activeEngineId] || ENGINE_PROFILES.m4;
    const s = THREE.MathUtils.clamp(intensity, 0.4, 1.3);
    if (p.hasTurbo) playTurboBlowOff(0.75 * s, 0.015, 0);
    for (let i = 0; i < p.cracklePops; i += 1) {
      const jit = CRACKLE_JITTER[i % CRACKLE_JITTER.length];
      const d = Math.max(0.008, 0.02 + i * p.crackleSpread + jit);
      const decay = 1 - i * 0.14;
      const nFreq = p.crackleNoiseFreq * (0.85 + Math.random() * 0.45);
      playNoiseBurst(0.044, p.crackleVol * decay * s, nFreq, Math.max(160, nFreq * 0.24), 1.5, d, 0, true);
      playTone(p.crackleToneFreq * (0.94 + Math.random() * 0.18), 0.048, 'triangle', 0.058 * decay * s, 46, d, 0, true);
    }
  };

  const updateEngineAudio = (
    mph,
    boosting,
    active,
    surgeMphVal,
    surgePulseVal,
    dt,
    inTunnelFlag,
    weatherMode,
    braking
  ) => {
    if (typeof inTunnelFlag === 'boolean') audioInTunnel = inTunnelFlag;
    if (typeof weatherMode === 'string') audioWeatherMode = weatherMode;
    if (!audioCtx || !engineOsc1 || !engineGain) return;

    const now = audioCtx.currentTime;
    if (!active || muted) {
      engineGain.gain.setTargetAtTime(0.0001, now, 0.07);
      if (turboGain) turboGain.gain.setTargetAtTime(0.0001, now, 0.07);
      if (roadGain) roadGain.gain.setTargetAtTime(0.0001, now, 0.07);
      if (rainGain) rainGain.gain.setTargetAtTime(0.0001, now, 0.09);
      if (rainHissGain) rainHissGain.gain.setTargetAtTime(0.0001, now, 0.08);
      if (tunnelWetGain) tunnelWetGain.gain.setTargetAtTime(0.0001, now, 0.12);
      wasBoostingAudio = false;
      wasBrakingAudio = false;
      return;
    }

    const p = ENGINE_PROFILES[activeEngineId] || ENGINE_PROFILES.m4;
    const isBrakingNow = !!braking;
    if (((wasBoostingAudio && !boosting) || (isBrakingNow && !wasBrakingAudio)) && mph > 95) {
      sfxLiftOffCrackle(wasBoostingAudio ? 1.0 : 0.82);
    }
    wasBoostingAudio = !!boosting;
    wasBrakingAudio = isBrakingNow;

    const { gear, rpm } = computeGearAndRpm(mph);
    if (gearCooldown > 0) gearCooldown -= dt;
    if (gear !== activeGear && gearCooldown <= 0) {
      sfxGearShift(gear > activeGear);
      activeGear = gear;
      gearCooldown = 0.34;
    }
    if (shiftCutTimer > 0) shiftCutTimer -= dt;

    const baseFreq = p.baseStart + rpm * p.baseSpan + (boosting ? p.boostFreqAdd : 0);
    const tau = shiftCutTimer > 0 ? 0.026 : 0.042;
    engineOsc1.frequency.setTargetAtTime(Math.max(30, baseFreq * p.r1), now, tau);
    engineOsc2.frequency.setTargetAtTime(Math.max(40, baseFreq * p.r2), now, tau);
    engineOsc3.frequency.setTargetAtTime(Math.max(55, baseFreq * p.r3), now, tau);
    engineSub.frequency.setTargetAtTime(Math.max(20, baseFreq * p.rSub), now, tau);

    const cutMult = shiftCutTimer > 0 ? 0.32 : 1.0;
    const tunnelOpen = audioInTunnel ? 1.14 : 1.0;
    const lpCutoff = (p.lpStart + rpm * p.lpSpan + (boosting ? p.lpBoostAdd : 0) + surgePulseVal * 260) * tunnelOpen;
    engineFilter.frequency.setTargetAtTime(lpCutoff, now, 0.05);
    engineSnarlFilter.frequency.setTargetAtTime(p.bpStart + rpm * p.bpSpan + (boosting ? 220 : 0), now, 0.05);
    engineGain.gain.setTargetAtTime((boosting ? p.gainBoost : p.gainBase) * cutMult, now, 0.04);

    if (turboOsc && turboGain) {
      const tFreq = p.turboStart + rpm * p.turboSpan + surgeMphVal * 18 + (boosting ? p.turboBoostAdd : 0);
      turboOsc.frequency.setTargetAtTime(tFreq, now, 0.06);
      const tVol = p.hasTurbo
        ? (boosting ? p.turboBoostVol : p.turboBaseVol + (surgeMphVal / 45) * p.turboSurgeVol) * cutMult
        : (boosting ? p.turboBoostVol : rpm > 0.72 ? (rpm - 0.72) * 0.004 : 0.0001) * cutMult;
      turboGain.gain.setTargetAtTime(tVol, now, 0.07);
    }

    const speedNorm = THREE.MathUtils.clamp((mph - 80) / 165, 0, 1);
    if (roadFilter && roadGain) {
      const isRain = audioWeatherMode === 'rain';
      roadFilter.frequency.setTargetAtTime((isRain ? 310 : 220) + mph * (audioInTunnel ? 4.1 : 3.4), now, 0.08);
      roadGain.gain.setTargetAtTime((0.008 + speedNorm * 0.02) * (audioInTunnel ? 1.35 : 1.0), now, 0.08);
    }

    if (tunnelWetGain) {
      tunnelWetGain.gain.setTargetAtTime(audioInTunnel ? 0.38 : 0.0001, now, audioInTunnel ? 0.14 : 0.22);
    }

    if (rainGain && rainFilter) {
      if (audioWeatherMode === 'rain') {
        const rainTarget = audioInTunnel ? 0.022 : 0.052 + speedNorm * 0.024;
        rainFilter.frequency.setTargetAtTime(audioInTunnel ? 520 : 2300 + speedNorm * 750, now, 0.14);
        rainGain.gain.setTargetAtTime(rainTarget, now, 0.18);
        if (rainHissGain) {
          rainHissGain.gain.setTargetAtTime(audioInTunnel ? 0.0001 : 0.015 + speedNorm * 0.013, now, 0.15);
        }
      } else {
        rainGain.gain.setTargetAtTime(0.0001, now, 0.18);
        if (rainHissGain) rainHissGain.gain.setTargetAtTime(0.0001, now, 0.16);
      }
    }
  };

  const sfxCloseCall = (comboCount, isDouble, isRazor, pan, intensity, relFactor, isHeavy, surgeVal) => {
    const p = ENGINE_PROFILES[activeEngineId] || ENGINE_PROFILES.m4;
    const dur = THREE.MathUtils.clamp(0.32 / relFactor, 0.16, 0.34);
    playNoiseBurst(
      dur,
      (isDouble ? 0.25 : 0.18) * (0.7 + intensity * 0.35),
      (1900 + intensity * 1200) * relFactor,
      240 - intensity * 40,
      2.0 + intensity * 1.3,
      0,
      pan,
      true
    );
    if (isHeavy) playTone(112, 0.13, 'sine', 0.09 * intensity, 46, 0, pan, true);

    const pops = isDouble ? Math.min(5, p.cracklePops + 1) : Math.min(4, p.cracklePops);
    for (let i = 0; i < pops; i += 1) {
      const d = Math.max(0.01, 0.016 + i * p.crackleSpread + CRACKLE_JITTER[i % CRACKLE_JITTER.length]);
      const nFreq = p.crackleNoiseFreq * (0.88 + Math.random() * 0.45);
      playNoiseBurst(0.044, p.crackleVol * 1.15, nFreq, Math.max(170, nFreq * 0.25), 1.4, d, 0, true);
      playTone(p.crackleToneFreq, 0.046, 'triangle', 0.072, 48, d, 0, true);
    }

    if (p.hasTurbo && (isRazor || isDouble || surgeVal >= 16)) {
      playTurboBlowOff(isDouble ? 1.15 : 0.9, 0.038, 0);
    }

    const pitch = 470 * Math.pow(1.062, Math.min(comboCount, 12));
    playTone(pitch, 0.14, 'triangle', 0.085, pitch * 1.12, 0, pan * 0.35, false);
    if (isRazor || isDouble) playTone(pitch * 1.25, 0.16, 'sine', 0.09, pitch * 1.48, 0.04, pan * 0.25, false);
    if (isDouble) playTone(pitch * 1.5, 0.22, 'triangle', 0.1, pitch * 2.0, 0.08, 0, false);
  };

  const sfxHeatUp = (lvl) => {
    playTone(580, 0.14, 'sawtooth', 0.055, 920, 0, 0, false);
    playTone(920, 0.18, 'sawtooth', 0.055, 580, 0.14, 0, false);
    if (lvl >= 2) playTone(640, 0.14, 'triangle', 0.06, 1080, 0.28, 0, false);
  };

  const sfxSlingshot = () => {
    playNoiseBurst(0.22, 0.2, 950, 2800, 2.4, 0, 0, true);
    playTone(440, 0.14, 'triangle', 0.09, 880, 0, 0, false);
    playTone(659.25, 0.2, 'sine', 0.095, 987.77, 0.06, 0, false);
  };

  const sfxPolicePass = (pan = 0, relFactor = 1.0) => {
    const ctx = ensureAudio();
    if (!ctx || !masterGain) return;
    const bus = sfxBus || masterGain;
    const t = ctx.currentTime;
    const rf = THREE.MathUtils.clamp(relFactor, 0.7, 1.5);
    const dur = THREE.MathUtils.clamp(0.62 / rf, 0.42, 0.72);
    const t1 = t + dur * 0.28;
    const t2 = t + dur * 0.6;
    const t3 = t + dur;

    const oscA = ctx.createOscillator();
    const oscB = ctx.createOscillator();
    const hornBP = ctx.createBiquadFilter();
    const gA = ctx.createGain();
    const gB = ctx.createGain();
    const outG = ctx.createGain();

    oscA.type = 'triangle';
    oscB.type = 'sawtooth';
    hornBP.type = 'bandpass';
    hornBP.frequency.setValueAtTime(1450, t);
    hornBP.frequency.exponentialRampToValueAtTime(920, t3);
    hornBP.Q.value = 2.2;

    const scheduleSiren = (param) => {
      param.setValueAtTime(780 * 1.24, t);
      param.linearRampToValueAtTime(780 * 1.02, t1);
      param.exponentialRampToValueAtTime(585 * 0.92, t1 + 0.018);
      param.linearRampToValueAtTime(585 * 0.78, t2);
      param.exponentialRampToValueAtTime(780 * 0.76, t2 + 0.018);
      param.linearRampToValueAtTime(780 * 0.7, t3);
    };
    scheduleSiren(oscA.frequency);
    scheduleSiren(oscB.frequency);

    gA.gain.value = 0.72;
    gB.gain.value = 0.3;

    outG.gain.setValueAtTime(0.0001, t);
    outG.gain.linearRampToValueAtTime(0.115, t + dur * 0.22);
    outG.gain.linearRampToValueAtTime(0.095, t + dur * 0.42);
    outG.gain.exponentialRampToValueAtTime(0.0001, t3);

    oscA.connect(gA);
    oscB.connect(hornBP);
    hornBP.connect(gB);
    gA.connect(outG);
    gB.connect(outG);

    if (ctx.createStereoPanner) {
      const p = ctx.createStereoPanner();
      p.pan.setValueAtTime(THREE.MathUtils.clamp(pan * 0.55, -1, 1), t);
      p.pan.linearRampToValueAtTime(THREE.MathUtils.clamp(pan, -1, 1), t1);
      p.pan.linearRampToValueAtTime(THREE.MathUtils.clamp(pan * 1.25, -1, 1), t3);
      outG.connect(p);
      p.connect(bus);
    } else {
      outG.connect(bus);
    }

    oscA.start(t);
    oscB.start(t);
    oscA.stop(t3 + 0.03);
    oscB.stop(t3 + 0.03);

    playNoiseBurst(dur * 0.65, 0.22, 2350 * rf, 240, 2.2, 0, pan, true);
    playTone(1174.66, 0.24, 'sine', 0.1, 1567.98, 0.08, 0, false);
  };

  const sfxMirrorGraze = (pan = 0) => {
    const p = THREE.MathUtils.clamp(pan, -1, 1);
    playNoiseBurst(0.08, 0.19, 3100, 1750, 5.8, 0, p, true);
    playTone(2180, 0.068, 'sawtooth', 0.045, 1620, 0, p, true);
    playTone(3420, 0.055, 'sine', 0.042, 2680, 0.004, p, true);
    playTone(290, 0.042, 'triangle', 0.11, 105, 0, p, true);
    playNoiseBurst(0.025, 0.14, 1380, 620, 2.2, 0, p, true);
    playNoiseBurst(0.095, 0.125, 1680, 2320, 8.2, 0.014, p, true);
    playTone(1580, 0.075, 'triangle', 0.036, 2240, 0.018, p, true);
  };

  const sfxThunder = (pan = 0, distance = 0.55) => {
    const ctx = ensureAudio();
    if (!ctx || !pinkBuf || !masterGain) return;
    const t = ctx.currentTime;
    const d = THREE.MathUtils.clamp(distance, 0, 1);
    const nearness = 1 - d;
    const tunnelMult = audioInTunnel ? 0.42 : 1.0;
    const dur = 2.6 + d * 1.1;

    const src = ctx.createBufferSource();
    src.buffer = pinkBuf;
    src.loop = true;
    src.loopStart = 0;
    src.loopEnd = pinkLoopEnd;
    src.playbackRate.value = 0.86 + nearness * 0.16;

    const lp1 = ctx.createBiquadFilter();
    lp1.type = 'lowpass';
    lp1.Q.value = 0.9;
    lp1.frequency.setValueAtTime((175 - d * 55) * (audioInTunnel ? 0.65 : 1), t);
    lp1.frequency.exponentialRampToValueAtTime(48, t + dur);

    const lp2 = ctx.createBiquadFilter();
    lp2.type = 'lowpass';
    lp2.Q.value = 0.7;
    lp2.frequency.value = audioInTunnel ? 130 : 210;

    const g = ctx.createGain();
    const peak = (0.24 + nearness * 0.22) * tunnelMult;
    const atk = 0.08 + d * 0.22;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(peak, t + atk);
    g.gain.linearRampToValueAtTime(peak * 0.46, t + atk + 0.55);
    g.gain.linearRampToValueAtTime(peak * 0.68, t + atk + 0.95);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);

    src.connect(lp1);
    lp1.connect(lp2);
    lp2.connect(g);
    if (pan !== 0 && ctx.createStereoPanner) {
      const p = ctx.createStereoPanner();
      p.pan.setValueAtTime(THREE.MathUtils.clamp(pan, -1, 1), t);
      g.connect(p);
      p.connect(masterGain);
    } else {
      g.connect(masterGain);
    }

    const offset = Math.random() * Math.max(0.05, pinkLoopEnd - 0.1);
    src.start(t, offset);
    src.stop(t + dur + 0.06);

    if (d < 0.5 && !audioInTunnel) {
      playNoiseBurst(0.18, 0.14 * nearness, 1450, 220, 1.4, 0, pan, false);
    }
  };

  const sfxOvertake = () => {
    playTone(523.25, 0.14, 'triangle', 0.09, null, 0, 0, false);
    playTone(659.25, 0.14, 'triangle', 0.09, null, 0.075, 0, false);
    playTone(783.99, 0.22, 'sine', 0.11, null, 0.15, 0, false);
  };

  const sfxCrash = () => {
    playNoiseBurst(0.5, 0.36, 980, 105, 1.1, 0, 0, true);
    playTone(128, 0.42, 'sawtooth', 0.2, 28, 0, 0, true);
    playTone(84, 0.35, 'square', 0.12, 22, 0.03, 0, true);
  };

  const sfxHighBeam = (promptedYield = false) => {
    playNoiseBurst(0.018, 0.14, 3400, 1200, 3.2, 0, 0, false);
    playTone(1480, 0.022, 'square', 0.055, 620, 0, 0, false);
    playNoiseBurst(0.015, 0.09, 3000, 1100, 3.0, 0.18, 0, false);
    playTone(1240, 0.018, 'square', 0.036, 580, 0.18, 0, false);
    if (promptedYield) playTone(880, 0.055, 'triangle', 0.038, 1080, 0.12, 0, false);
  };

  const sfxEngineStart = () => {
    const ctx = ensureAudio();
    if (!ctx || !masterGain) return;
    const p = ENGINE_PROFILES[activeEngineId] || ENGINE_PROFILES.m4;
    const bus = sfxBus || masterGain;
    const now = ctx.currentTime;

    playTone(p.startBase * 0.92, 0.14, 'sine', 0.14, 32, 0, 0, true);
    const oscA = ctx.createOscillator();
    const oscB = ctx.createOscillator();
    const oscC = ctx.createOscillator();
    const flt = ctx.createBiquadFilter();
    const g = ctx.createGain();
    oscA.type = p.w1;
    oscB.type = p.w2;
    oscC.type = p.w3;

    const scheduleFlare = (param, ratio) => {
      param.setValueAtTime(Math.max(24, p.startBase * ratio), now);
      param.exponentialRampToValueAtTime(Math.max(30, p.startPeak * ratio), now + 0.19);
      param.exponentialRampToValueAtTime(Math.max(28, p.startIdle * ratio), now + 0.48);
    };
    scheduleFlare(oscA.frequency, p.r1);
    scheduleFlare(oscB.frequency, p.r2);
    scheduleFlare(oscC.frequency, p.r3);

    flt.type = 'lowpass';
    flt.Q.value = Math.max(2.0, p.lpQ + 0.8);
    flt.frequency.setValueAtTime(p.lpStart, now);
    flt.frequency.exponentialRampToValueAtTime(p.lpStart + p.lpSpan + p.lpBoostAdd + 700, now + 0.19);
    flt.frequency.exponentialRampToValueAtTime(p.lpStart + 260, now + 0.48);

    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(0.075, now + 0.045);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.52);

    oscA.connect(flt);
    oscB.connect(flt);
    oscC.connect(flt);
    flt.connect(g);
    g.connect(bus);

    oscA.start(now);
    oscB.start(now);
    oscC.start(now);
    oscA.stop(now + 0.54);
    oscB.stop(now + 0.54);
    oscC.stop(now + 0.54);

    for (let i = 0; i < p.startFlaredPops; i += 1) {
      playNoiseBurst(0.044, p.crackleVol * (1 - i * 0.18), p.crackleNoiseFreq, 240, 1.5, 0.23 + i * 0.055, 0, true);
    }
    if (p.hasTurbo) {
      playTone(p.turboStart + 240, 0.24, 'sine', 0.017, p.turboStart + 1500, 0.04, 0, true);
    }
  };

  // =========================================================================
  // THREE.JS RENDERER, HDR SELECTIVE BLOOM & CURVED-WORLD MOTORWAY SHADER
  // =========================================================================
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: false,
      powerPreference: 'high-performance',
    });
  } catch {
    return;
  }

  // Cap DPR at 1.5 & disable shadow maps (use curved contact shadows -> locked 120 FPS!)
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  renderer.shadowMap.enabled = false;
  renderer.domElement.className = 'game-canvas';
  mount.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x161224);
  // Harmonized dusty plum-mauve fog matching linear skyDome flank horizon!
  scene.fog = new THREE.FogExp2(0x57354a, 0.0038);

  const camera = new THREE.PerspectiveCamera(56, 16 / 9, 0.15, 520);
  camera.position.set(-3.8, 1.45, 4.4);
  camera.lookAt(0, 0.85, -34);

  // Selective HDR UnrealBloomPass (verified bundled in /vendor/three.min.js!)
  let composer = null;
  let bloomPass = null;
  const setupComposer = (w, h) => {
    if (THREE.EffectComposer && THREE.RenderPass && THREE.UnrealBloomPass && THREE.OutputPass) {
      composer = new THREE.EffectComposer(renderer);
      composer.addPass(new THREE.RenderPass(scene, camera));
      bloomPass = new THREE.UnrealBloomPass(
        new THREE.Vector2(Math.max(128, Math.floor(w * 0.5)), Math.max(128, Math.floor(h * 0.5))),
        0.32, // crisp neon/taillight halos without blowing out wet tarmac
        0.36,
        1.05 // blooms strictly HDR emissives (tails, LEDs, cat's-eyes, sun)
      );
      composer.addPass(bloomPass);
      composer.addPass(new THREE.OutputPass());
    }
  };

  // Shared Curved-World Vertex Shader (Sweeping bends & gentle crests; straight collision math!)
  const curveUniforms = {
    uCurveX: { value: 0.00018 },
    uCurveY: { value: -0.00004 },
    uCamZ: { value: 6.3 },
  };

  const applyRoadCurve = (mat) => {
    mat.onBeforeCompile = (shader) => {
      shader.uniforms.uCurveX = curveUniforms.uCurveX;
      shader.uniforms.uCurveY = curveUniforms.uCurveY;
      shader.uniforms.uCamZ = curveUniforms.uCamZ;
      shader.vertexShader =
        'uniform float uCurveX;\nuniform float uCurveY;\nuniform float uCamZ;\n' +
        shader.vertexShader.replace(
          '#include <project_vertex>',
          `vec4 mvPosition = vec4( transformed, 1.0 );
           #ifdef USE_INSTANCING
             mvPosition = instanceMatrix * mvPosition;
           #endif
           vec4 cwWorld = modelMatrix * mvPosition;
           float cwDz = min( 0.0, cwWorld.z - uCamZ );
           float cwD2 = cwDz * cwDz;
           cwWorld.x += uCurveX * cwD2;
           cwWorld.y += uCurveY * cwD2;
           mvPosition = viewMatrix * cwWorld;
           gl_Position = projectionMatrix * mvPosition;`
        );
    };
    mat.customProgramCacheKey = () => 'motorway-curve-v2';
    return mat;
  };

  // =========================================================================
  // 3 LIVE SWITCHABLE MOTORWAY ATMOSPHERES (Dusk / Midnight Rain / Tokyo Overdrive)
  // =========================================================================
  const WEATHER_ORDER = ['dusk', 'rain', 'neon'];
  const WEATHER_MODES = {
    dusk: {
      label: 'DUSK',
      fullLabel: 'GOLDEN DUSK',
      bg: 0x161224,
      fogColor: 0x57354a,
      fogDensity: 0.0038,
      exposure: 1.08,
      bloomStrength: 0.32,
      bloomRadius: 0.36,
      bloomThreshold: 1.05,
      hemiSky: 0x9ab0e8, hemiGround: 0x26182c, hemiInt: 1.05,
      keyCol: 0xffb06b, keyInt: 1.12,
      rimCol: 0x88ccff, rimInt: 0.92,
      zenith: [0.008, 0.011, 0.034],
      upper: [0.028, 0.022, 0.072],
      mid: [0.068, 0.028, 0.088],
      horizon: [0.095, 0.036, 0.068],
      sunBand: [0.54, 0.175, 0.09],
      sunGlow: [0.85, 0.38, 0.16],
      sunDisc: [1.55, 1.18, 0.72],
      cloudDark: [0.055, 0.028, 0.072],
      cloudLit: [0.62, 0.245, 0.155],
      sunVis: 1.0,
      starVis: 1.0,
      cloudCover: 0.42,
      cloudSpeed: 1.0,
      cloudMaxY: 0.56,
      neonBand: 0.0,
      mistTint: [0.46, 0.17, 0.1],
      ridgeDark: [0.03, 0.022, 0.052],
      ridgeLit: [0.11, 0.045, 0.068],
      ridgeRim: [0.48, 0.21, 0.11],
      roadColor: 0xffffff,
      roadRoughness: 1.0,
      roadMetalness: 0.04,
      roadEnvInt: 0.78,
      roadBump: 0.022,
      groundColor: 0x090c16,
      catEye: [2.4, 1.55, 0.35],
      markerL: [2.0, 1.25, 0.22],
      markerR: [2.1, 0.18, 0.28],
      bulb: [2.8, 2.25, 1.55],
      haloColor: 0xffd28a, haloOp: 0.56,
      poolColor: 0xffce84, poolOp: 0.95,
      gantryA: [0.3, 2.4, 0.9],
      gantryB: [2.4, 1.4, 0.2],
      gantrySignTint: 0xffffff,
      bridgeCoronaCol: 0xff8b42, bridgeCoronaOp: 0.44,
      bridgePylon: 0x191729,
      bridgeBeacon: [3.2, 0.22, 0.32],
      bridgeCable: 0x624f78,
      bridgeDeck: [2.4, 1.5, 0.45],
      tunnelLedA: [3.0, 1.95, 0.85],
      tunnelLedB: [3.0, 2.85, 2.55],
      rain: 0.0,
      neon: 0.0,
      pmrem: {
        stops: ['#0a0c1c', '#231942', '#6e2b54', '#d96b38', '#f5ba6e', '#282238', '#08090e'],
        spot: 'rgba(255, 232, 190, 0.55)',
      },
    },
    rain: {
      label: 'RAIN',
      fullLabel: 'MIDNIGHT RAIN',
      bg: 0x050914,
      fogColor: 0x111a2e,
      fogDensity: 0.0046,
      exposure: 1.14,
      bloomStrength: 0.42,
      bloomRadius: 0.46,
      bloomThreshold: 0.96,
      hemiSky: 0x4f6ea8, hemiGround: 0x0c1220, hemiInt: 0.9,
      keyCol: 0x7aa6e0, keyInt: 0.68,
      rimCol: 0x99ccff, rimInt: 1.15,
      zenith: [0.004, 0.008, 0.022],
      upper: [0.01, 0.018, 0.044],
      mid: [0.018, 0.03, 0.064],
      horizon: [0.03, 0.046, 0.088],
      sunBand: [0.045, 0.072, 0.135],
      sunGlow: [0.22, 0.34, 0.58],
      sunDisc: [0.68, 0.82, 1.12],
      cloudDark: [0.014, 0.022, 0.042],
      cloudLit: [0.095, 0.135, 0.22],
      sunVis: 0.12,
      starVis: 0.05,
      cloudCover: 0.88,
      cloudSpeed: 3.6,
      cloudMaxY: 0.86,
      neonBand: 0.0,
      mistTint: [0.075, 0.115, 0.2],
      ridgeDark: [0.01, 0.016, 0.032],
      ridgeLit: [0.028, 0.044, 0.078],
      ridgeRim: [0.14, 0.22, 0.38],
      roadColor: 0x94a6c4,
      roadRoughness: 0.24,
      roadMetalness: 0.24,
      roadEnvInt: 2.35,
      roadBump: 0.008,
      groundColor: 0x050912,
      catEye: [1.55, 2.15, 2.85],
      markerL: [1.3, 2.0, 2.8],
      markerR: [2.4, 0.2, 0.32],
      bulb: [2.05, 2.48, 3.15],
      haloColor: 0x9ecbff, haloOp: 0.72,
      poolColor: 0x8ec5ff, poolOp: 1.0,
      gantryA: [0.28, 2.55, 1.25],
      gantryB: [2.2, 1.55, 0.45],
      gantrySignTint: 0xc8dcff,
      bridgeCoronaCol: 0x5c89d6, bridgeCoronaOp: 0.18,
      bridgePylon: 0x0c1322,
      bridgeBeacon: [3.4, 0.22, 0.34],
      bridgeCable: 0x3b537a,
      bridgeDeck: [1.65, 2.15, 2.9],
      tunnelLedA: [2.6, 2.85, 3.25],
      tunnelLedB: [2.8, 2.05, 1.05],
      rain: 1.0,
      neon: 0.0,
      pmrem: {
        stops: ['#030610', '#0a152a', '#162744', '#2d4468', '#527099', '#101828', '#04060b'],
        spot: 'rgba(195, 224, 255, 0.62)',
      },
    },
    neon: {
      label: 'NEON',
      fullLabel: 'TOKYO OVERDRIVE',
      bg: 0x05030d,
      fogColor: 0x160a2e,
      fogDensity: 0.0036,
      exposure: 1.12,
      bloomStrength: 0.52,
      bloomRadius: 0.44,
      bloomThreshold: 0.86,
      hemiSky: 0x5c46c9, hemiGround: 0x1f0a28, hemiInt: 0.92,
      keyCol: 0x00e5ff, keyInt: 0.88,
      rimCol: 0xff2ea6, rimInt: 1.05,
      zenith: [0.003, 0.002, 0.014],
      upper: [0.014, 0.006, 0.044],
      mid: [0.042, 0.01, 0.078],
      horizon: [0.068, 0.014, 0.095],
      sunBand: [0.36, 0.04, 0.42],
      sunGlow: [0.08, 0.52, 0.78],
      sunDisc: [0.75, 1.15, 1.45],
      cloudDark: [0.018, 0.008, 0.036],
      cloudLit: [0.38, 0.08, 0.46],
      sunVis: 0.16,
      starVis: 1.15,
      cloudCover: 0.38,
      cloudSpeed: 1.35,
      cloudMaxY: 0.62,
      neonBand: 1.0,
      mistTint: [0.24, 0.055, 0.38],
      ridgeDark: [0.014, 0.006, 0.032],
      ridgeLit: [0.068, 0.018, 0.115],
      ridgeRim: [0.08, 0.62, 0.92],
      roadColor: 0x9aa4c2,
      roadRoughness: 0.38,
      roadMetalness: 0.16,
      roadEnvInt: 1.75,
      roadBump: 0.014,
      groundColor: 0x05040d,
      catEye: [0.18, 2.9, 3.8],
      markerL: [0.15, 2.8, 3.9],
      markerR: [3.9, 0.22, 2.4],
      bulb: [0.45, 2.85, 3.8],
      haloColor: 0x22d3ee, haloOp: 0.72,
      poolColor: 0x22d3ee, poolOp: 0.92,
      gantryA: [0.12, 3.2, 4.2],
      gantryB: [4.0, 0.25, 2.6],
      gantrySignTint: 0xd8f4ff,
      bridgeCoronaCol: 0xc026ff, bridgeCoronaOp: 0.5,
      bridgePylon: 0x0d081e,
      bridgeBeacon: [4.2, 0.18, 2.5],
      bridgeCable: 0x22d3ee,
      bridgeDeck: [0.2, 2.9, 3.8],
      tunnelLedA: [0.2, 3.2, 4.1],
      tunnelLedB: [4.0, 0.22, 2.4],
      rain: 0.0,
      neon: 1.0,
      pmrem: {
        stops: ['#04020d', '#150834', '#40105a', '#b5179e', '#00e5ff', '#1b0d30', '#03020a'],
        spot: 'rgba(115, 238, 255, 0.58)',
      },
    },
  };

  let currentWeather = 'dusk';
  try {
    const savedW = window.localStorage.getItem('motorway_gap_weather');
    if (savedW && WEATHER_MODES[savedW]) currentWeather = savedW;
  } catch {
    // ignore storage restrictions
  }
  let weatherCfg = WEATHER_MODES[currentWeather];
  let rainStrength = weatherCfg.rain;
  let neonStrength = weatherCfg.neon;

  const weatherEnvMaps = {};
  try {
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envGeo = new THREE.SphereGeometry(20, 24, 16);
    const envMat = new THREE.MeshBasicMaterial({ side: THREE.BackSide });
    const envScene = new THREE.Scene();
    envScene.add(new THREE.Mesh(envGeo, envMat));
    const stopPos = [0.0, 0.28, 0.48, 0.6, 0.68, 0.76, 1.0];

    WEATHER_ORDER.forEach((key) => {
      const cfg = WEATHER_MODES[key].pmrem;
      const cv = document.createElement('canvas');
      cv.width = 512;
      cv.height = 256;
      const ctx = cv.getContext('2d');
      const g = ctx.createLinearGradient(0, 0, 0, 256);
      for (let i = 0; i < stopPos.length; i += 1) g.addColorStop(stopPos[i], cfg.stops[i]);
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 512, 256);
      for (let x = 32; x < 512; x += 96) {
        const rg = ctx.createRadialGradient(x, 76, 4, x, 76, 48);
        rg.addColorStop(0, cfg.spot);
        rg.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = rg;
        ctx.fillRect(x - 48, 28, 96, 96);
      }
      const tex = new THREE.CanvasTexture(cv);
      tex.colorSpace = THREE.SRGBColorSpace;
      envMat.map = tex;
      envMat.needsUpdate = true;
      weatherEnvMaps[key] = pmrem.fromScene(envScene, 0.04).texture;
      tex.dispose();
    });
    envGeo.dispose();
    envMat.dispose();
    pmrem.dispose();
    scene.environment = weatherEnvMaps[currentWeather];
  } catch {
    // safe fallback
  }

  const atmosUniforms = {
    uMistTint: { value: new THREE.Color(...weatherCfg.mistTint) },
    uRidgeDark: { value: new THREE.Color(...weatherCfg.ridgeDark) },
    uRidgeLit: { value: new THREE.Color(...weatherCfg.ridgeLit) },
    uRidgeRim: { value: new THREE.Color(...weatherCfg.ridgeRim) },
  };

  // Balanced 3-light rig (zero per-car point lights!)
  const hemiLight = new THREE.HemisphereLight(weatherCfg.hemiSky, weatherCfg.hemiGround, weatherCfg.hemiInt);
  scene.add(hemiLight);

  const sunsetKey = new THREE.DirectionalLight(weatherCfg.keyCol, weatherCfg.keyInt);
  sunsetKey.position.set(28, 24, -68);
  scene.add(sunsetKey);

  const rimFill = new THREE.DirectionalLight(weatherCfg.rimCol, weatherCfg.rimInt);
  rimFill.position.set(-22, 26, 24);
  scene.add(rimFill);

  // =========================================================================
  // FULL GLSL DYNAMIC WEATHER SKY DOME (Stars, Sunset/Rain/Neon, Lightning & Clouds)
  // =========================================================================
  const skyDomeUniforms = {
    uTime: { value: 0 },
    uSunDir: { value: new THREE.Vector3(0.08, 0.072, -1.0).normalize() },
    uZenith: { value: new THREE.Color(...weatherCfg.zenith) },
    uUpper: { value: new THREE.Color(...weatherCfg.upper) },
    uMid: { value: new THREE.Color(...weatherCfg.mid) },
    uHorizon: { value: new THREE.Color(...weatherCfg.horizon) },
    uSunBand: { value: new THREE.Color(...weatherCfg.sunBand) },
    uSunGlow: { value: new THREE.Color(...weatherCfg.sunGlow) },
    uSunDisc: { value: new THREE.Color(...weatherCfg.sunDisc) },
    uCloudDark: { value: new THREE.Color(...weatherCfg.cloudDark) },
    uCloudLit: { value: new THREE.Color(...weatherCfg.cloudLit) },
    uSunVis: { value: weatherCfg.sunVis },
    uStarVis: { value: weatherCfg.starVis },
    uCloudCover: { value: weatherCfg.cloudCover },
    uCloudSpeed: { value: weatherCfg.cloudSpeed },
    uCloudMaxY: { value: weatherCfg.cloudMaxY },
    uNeonBand: { value: weatherCfg.neonBand },
    uLightning: { value: 0.0 },
    uTunnelDim: { value: 0.0 },
  };
  const skyDomeMat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    uniforms: skyDomeUniforms,
    vertexShader: `
      varying vec3 vDir;
      void main() {
        vDir = normalize(position);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform vec3 uSunDir;
      uniform vec3 uZenith, uUpper, uMid, uHorizon;
      uniform vec3 uSunBand, uSunGlow, uSunDisc;
      uniform vec3 uCloudDark, uCloudLit;
      uniform float uSunVis, uStarVis, uCloudCover, uCloudSpeed, uCloudMaxY;
      uniform float uNeonBand, uLightning, uTunnelDim;
      varying vec3 vDir;

      const float PI  = 3.14159265359;
      const float TAU = 6.28318530718;

      float hash21(vec2 p) {
        p = fract(p * vec2(123.34, 456.21));
        p += dot(p, p + 45.32);
        return fract(p.x * p.y);
      }
      vec2 hash22(vec2 p) {
        vec3 p3 = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973));
        p3 += dot(p3, p3.yzx + 33.33);
        return fract((p3.xx + p3.yz) * p3.zy);
      }
      float vnoise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        vec2 u = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(hash21(i), hash21(i + vec2(1.0, 0.0)), u.x),
          mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), u.x),
          u.y
        );
      }
      float fbm(vec2 p) {
        float v = 0.0;
        float a = 0.5;
        mat2 rot = mat2(0.80, -0.60, 0.60, 0.80);
        for (int i = 0; i < 4; i++) {
          v += a * vnoise(p);
          p = rot * p * 2.07 + vec2(13.1, 7.7);
          a *= 0.5;
        }
        return v;
      }
      vec3 starLayer(vec2 suv, float cosLat, float fwRad, float cellsY, float density, float minSigma, float brightScale) {
        float cellsX = cellsY * 2.0;
        vec2 grid = suv * vec2(cellsX / TAU, cellsY / PI);
        vec2 cell = floor(grid);
        vec2 f = fract(grid) - 0.5;
        cell.x = mod(cell.x, cellsX);
        vec2 rnd = hash22(cell + cellsY * 0.13);
        if (hash21(cell + vec2(19.7, 73.1) + cellsY * 0.07) < density) return vec3(0.0);
        vec2 delta = f - (rnd - 0.5) * 0.52;
        delta.x *= max(cosLat, 0.35);
        float dist2 = dot(delta, delta);
        float sigma = max(minSigma, max(fwRad * (cellsY / PI), 0.008) * 0.44);
        float core = exp(-dist2 / (2.0 * sigma * sigma));
        float magSeed = hash21(cell + vec2(91.3, 47.9));
        float lum = mix(0.28, 1.0, pow(magSeed, 5.0));
        float halo = magSeed > 0.84 ? exp(-dist2 * 95.0) * 0.20 * lum : 0.0;
        float tw = 0.72 + 0.28 * sin(uTime * (1.2 + rnd.x * 2.6) + rnd.y * 40.0);
        vec3 sCol = mix(vec3(1.00, 0.82, 0.64), vec3(0.74, 0.85, 1.00), hash21(cell + vec2(5.1, 113.7)));
        return mix(sCol, vec3(0.96, 0.97, 1.00), 0.35) * (core + halo) * lum * tw * brightScale;
      }

      void main() {
        vec3 d = normalize(vDir);
        float fwLat = fwidth(d.y) / sqrt(max(1.0 - d.y * d.y, 0.15));
        float h = clamp(d.y, 0.0, 1.0);
        float sunDot = max(dot(d, uSunDir), 0.0);
        vec2 dXZ = normalize(d.xz + vec2(1e-5, 0.0));
        vec2 sXZ = normalize(uSunDir.xz + vec2(1e-5, 0.0));
        float sunAz = max(dot(dXZ, sXZ), 0.0);

        vec3 col = mix(uMid, uUpper, smoothstep(0.08, 0.30, h));
        col = mix(col, uZenith, smoothstep(0.26, 0.78, h));
        col = mix(col, uHorizon, exp(-h * 7.5));

        float g = 0.78;
        float mie = (1.0 - g * g) / pow(max(1.0 + g * g - 2.0 * g * sunDot, 0.05), 1.5);
        col += uSunBand * pow(max(sunAz, 0.0), 4.2) * exp(-h * 5.2) * 0.85;
        col += uSunGlow * mie * exp(-h * 3.8) * 0.055 * (0.28 + 0.72 * uSunVis);
        col += vec3(1.15, 0.72, 0.36) * pow(max(sunDot, 0.0), 90.0) * 0.42 * uSunVis;
        col += uSunDisc * smoothstep(0.99925, 0.99972, sunDot) * uSunVis;

        if (uNeonBand > 0.001) {
          float sideSplit = smoothstep(-0.65, 0.65, d.x);
          vec3 nGlow = mix(vec3(0.02, 0.42, 0.76), vec3(0.66, 0.05, 0.48), sideSplit);
          col += nGlow * exp(-h * 6.5) * (0.25 + 0.75 * pow(max(sunAz, 0.0), 2.0)) * uNeonBand * 0.65;
        }

        if (uLightning > 0.001) {
          float boltAz = exp(-pow((d.x + 0.28) * 3.2, 2.0));
          col += vec3(0.55, 0.72, 1.0) * uLightning * (0.22 + 0.78 * boltAz) * exp(-h * 2.4) * 1.1;
        }

        if (d.y > 0.035 && d.y < uCloudMaxY) {
          vec2 cuv = d.xz / (d.y + 0.17) * 0.58;
          vec2 drift = vec2(uTime * 0.008 * uCloudSpeed, -uTime * 0.003 * uCloudSpeed);
          float warp = fbm(cuv * 1.1 + drift * 0.6);
          float cld = fbm(cuv * vec2(1.4, 2.2) + drift + vec2(warp * 0.85, -warp * 0.4));
          float thresh = mix(0.46, 0.24, clamp(uCloudCover, 0.0, 1.0));
          float mask = smoothstep(thresh, thresh + 0.38, cld);
          float band = smoothstep(0.035, 0.12, d.y) * (1.0 - smoothstep(uCloudMaxY * 0.52, uCloudMaxY, d.y));
          vec3 cloudCol = mix(uCloudDark, uCloudLit, pow(max(sunAz, 0.0), 3.0) * 0.85 + 0.12);
          cloudCol += vec3(0.58, 0.74, 1.0) * uLightning * (0.35 + 0.65 * (1.0 - mask)) * 0.85;
          col = mix(col, cloudCol, mask * band * mix(0.38, 0.78, uCloudCover));
        }

        if (d.y > 0.11 && uStarVis > 0.01) {
          vec2 suv = vec2(atan(d.z, d.x) + PI, asin(clamp(d.y, -1.0, 1.0)) + PI * 0.5);
          float cosLat = sqrt(max(1.0 - d.y * d.y, 0.0));
          float vis = smoothstep(0.11, 0.34, d.y) * (1.0 - smoothstep(0.25, 0.85, sunDot) * 0.85 * uSunVis) * uStarVis;
          col += (
            starLayer(suv, cosLat, fwLat, 80.0,  0.966, 0.022, 1.15) +
            starLayer(suv, cosLat, fwLat, 180.0, 0.974, 0.028, 0.58)
          ) * vis;
        }

        if (d.y < 0.0) {
          col = mix(uHorizon, vec3(0.015, 0.012, 0.025), smoothstep(0.0, -0.14, d.y));
        }

        col *= (1.0 - uTunnelDim * 0.48);
        col += (hash21(gl_FragCoord.xy) - 0.5) * (1.5 / 255.0);
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
  const skyDome = new THREE.Mesh(new THREE.SphereGeometry(460, 40, 24), skyDomeMat);
  skyDome.frustumCulled = false;
  scene.add(skyDome);

  // Curved Camera-Facing Billboard Halo Shader (stays welded to curved streetlamps & lights!)
  const createCurvedHaloMat = (hexColor, opacity = 0.72) => {
    const c = new THREE.Color(hexColor);
    return new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uColor: { value: c },
        uOpacity: { value: opacity },
        uCurveX: curveUniforms.uCurveX,
        uCurveY: curveUniforms.uCurveY,
        uCamZ: curveUniforms.uCamZ,
      },
      vertexShader: `
        uniform float uCurveX;
        uniform float uCurveY;
        uniform float uCamZ;
        varying vec2 vUv;
        void main() {
          vUv = uv;
          vec4 worldCenter = modelMatrix * vec4(0.0, 0.0, 0.0, 1.0);
          float dz = min(0.0, worldCenter.z - uCamZ);
          float d2 = dz * dz;
          worldCenter.x += uCurveX * d2;
          worldCenter.y += uCurveY * d2;
          vec4 mvCenter = viewMatrix * worldCenter;
          float sx = length(vec3(modelMatrix[0][0], modelMatrix[0][1], modelMatrix[0][2]));
          float sy = length(vec3(modelMatrix[1][0], modelMatrix[1][1], modelMatrix[1][2]));
          mvCenter.xy += position.xy * vec2(sx, sy);
          gl_Position = projectionMatrix * mvCenter;
        }
      `,
      fragmentShader: `
        uniform vec3 uColor;
        uniform float uOpacity;
        varying vec2 vUv;
        void main() {
          float dist = length(vUv - vec2(0.5)) * 2.0;
          float a = pow(clamp(1.0 - dist, 0.0, 1.0), 2.3) * uOpacity;
          gl_FragColor = vec4(uColor * (1.0 + a * 0.8), a);
        }
      `,
    });
  };

  // =========================================================================
  // ENDLESS CURVED 4-LANE MOTORWAY (Wet PBR Tarmac, Viaduct Walls, Trussed Gantries,
  // Curved Lamps, Instanced Cat's-Eyes & Conifers, Distant Suspension Bridge & Skyline)
  // =========================================================================
  const LANE_CENTERS = [-5.1, -1.7, 1.7, 5.1];
  const ROAD_WIDTH = 15.2;
  const ROAD_HALF_DRIVE = 6.32;

  const createRoadTextures = () => {
    const W = 1024;
    const H = 1024;

    const hash2i = (ix, iy, seed) => {
      let h =
        Math.imul(ix, 374761393) +
        Math.imul(iy, 668265263) +
        Math.imul(seed, 1442695041);
      h = Math.imul(h ^ (h >>> 13), 1274126177);
      return ((h ^ (h >>> 16)) >>> 0) * 2.3283064365386963e-10;
    };

    const makeTileLUT = (px, py, seed) => {
      const g = new Float32Array(px * py);
      for (let iy = 0; iy < py; iy += 1) {
        for (let ix = 0; ix < px; ix += 1) g[iy * px + ix] = hash2i(ix, iy, seed);
      }
      const wx0 = new Int32Array(W);
      const wx1 = new Int32Array(W);
      const sx = new Float32Array(W);
      for (let x = 0; x < W; x += 1) {
        const t = (x / W) * px;
        const i0 = Math.floor(t);
        const f = t - i0;
        wx0[x] = i0 % px;
        wx1[x] = (i0 + 1) % px;
        sx[x] = f * f * (3 - 2 * f);
      }
      const wy0 = new Int32Array(H);
      const wy1 = new Int32Array(H);
      const sy = new Float32Array(H);
      for (let y = 0; y < H; y += 1) {
        const t = (y / H) * py;
        const i0 = Math.floor(t);
        const f = t - i0;
        wy0[y] = (i0 % py) * px;
        wy1[y] = ((i0 + 1) % py) * px;
        sy[y] = f * f * (3 - 2 * f);
      }
      return { g, wx0, wx1, sx, wy0, wy1, sy };
    };

    const sampleLUT = (L, x, y) => {
      const r0 = L.wy0[y];
      const r1 = L.wy1[y];
      const sxi = L.sx[x];
      const x0 = L.wx0[x];
      const x1 = L.wx1[x];
      const a = L.g[r0 + x0] + (L.g[r0 + x1] - L.g[r0 + x0]) * sxi;
      const b = L.g[r1 + x0] + (L.g[r1 + x1] - L.g[r1 + x0]) * sxi;
      return a + (b - a) * L.sy[y];
    };

    const gauss = (x, mu, sig) => {
      const d = (x - mu) / sig;
      return Math.exp(-0.5 * d * d);
    };

    const nStreak1 = makeTileLUT(10, 3, 11);
    const nStreak2 = makeTileLUT(24, 6, 23);
    const nPatch = makeTileLUT(48, 24, 53);
    const nFine = makeTileLUT(128, 128, 71);

    const laneUs = LANE_CENTERS.map((lx) => lx / ROAD_WIDTH + 0.5);
    const divUs = [-3.4, 0, 3.4].map((dx) => dx / ROAD_WIDTH + 0.5);

    const trackWearX = new Float32Array(W);
    const trackWetX = new Float32Array(W);
    const seamX = new Float32Array(W);
    for (let x = 0; x < W; x += 1) {
      const u = (x + 0.5) / W;
      let w = 0;
      let wet = 0;
      for (let l = 0; l < laneUs.length; l += 1) {
        const lc = laneUs[l];
        const gL = gauss(u, lc - 0.052, 0.028);
        const gR = gauss(u, lc + 0.052, 0.028);
        const gMid = gauss(u, lc, 0.072);
        w = Math.max(w, gL + gR);
        wet = Math.max(wet, (gL + gR) * 0.85 + gMid * 0.44);
      }
      trackWearX[x] = Math.min(1, w);
      trackWetX[x] = Math.min(1, wet);
      let s = 0;
      for (let d = 0; d < divUs.length; d += 1) {
        s = Math.max(s, gauss(u, divUs[d], 0.0022));
      }
      seamX[x] = s;
    }

    const cCanvas = document.createElement('canvas');
    const rCanvas = document.createElement('canvas');
    const bCanvas = document.createElement('canvas');
    cCanvas.width = rCanvas.width = bCanvas.width = W;
    cCanvas.height = rCanvas.height = bCanvas.height = H;
    const cCtx = cCanvas.getContext('2d');
    const rCtx = rCanvas.getContext('2d');
    const bCtx = bCanvas.getContext('2d');
    const cImg = cCtx.createImageData(W, H);
    const rImg = rCtx.createImageData(W, H);
    const bImg = bCtx.createImageData(W, H);
    const cData = cImg.data;
    const rData = rImg.data;
    const bData = bImg.data;

    for (let y = 0; y < H; y += 1) {
      for (let x = 0; x < W; x += 1) {
        const macro = sampleLUT(nStreak1, x, y) * 0.62 + sampleLUT(nStreak2, x, y) * 0.38;
        const patch = sampleLUT(nPatch, x, y) * 0.6 + sampleLUT(nFine, x, y) * 0.4;
        const grit = hash2i(x, y, 97);
        const gritFine = hash2i(x, y, 131) - 0.5;

        const wear = trackWearX[x];
        const wet = trackWetX[x];
        const seam = seamX[x];

        const wetRaw = Math.max(0, Math.min(1, (macro * 0.68 + patch * 0.32 + wet * 0.38 - 0.54) * 2.0));
        const puddle = wetRaw * wetRaw * (3 - 2 * wetRaw);

        const shade = 1.0 - wear * 0.26 - puddle * 0.22 - seam * 0.52 + (patch - 0.5) * 0.14 + gritFine * 0.1;
        const speck = grit > 0.965 ? 11 : grit < 0.03 ? -7 : 0;
        const idx = (y * W + x) * 4;
        cData[idx] = Math.max(6, Math.min(255, 22 * shade + speck));
        cData[idx + 1] = Math.max(7, Math.min(255, 25 * shade + speck));
        cData[idx + 2] = Math.max(10, Math.min(255, 34 * shade + speck * 1.2));
        cData[idx + 3] = 255;

        const roughF =
          0.74 -
          wet * 0.26 -
          puddle * 0.24 +
          (patch - 0.5) * 0.09 +
          gritFine * 0.04;
        const rb = Math.max(56, Math.min(204, Math.round(roughF * 255)));
        rData[idx] = rb;
        rData[idx + 1] = rb;
        rData[idx + 2] = rb;
        rData[idx + 3] = 255;

        const bumpF = 0.5 + (patch - 0.5) * 0.2 + gritFine * 0.34 - seam * 0.3 - wear * 0.05;
        const bb = Math.max(0, Math.min(255, Math.round(bumpF * 255)));
        bData[idx] = bb;
        bData[idx + 1] = bb;
        bData[idx + 2] = bb;
        bData[idx + 3] = 255;
      }
    }

    cCtx.putImageData(cImg, 0, 0);
    rCtx.putImageData(rImg, 0, 0);
    bCtx.putImageData(bImg, 0, 0);

    const paintMark = (x, y, w, h, color, roughHex, bumpHex) => {
      cCtx.fillStyle = color;
      cCtx.fillRect(x, y, w, h);
      rCtx.fillStyle = roughHex;
      rCtx.fillRect(x, y, w, h);
      bCtx.fillStyle = bumpHex;
      bCtx.fillRect(x, y, w, h);
    };

    paintMark(26, 0, 11, H, 'rgba(240, 154, 18, 0.92)', '#828282', '#969696');
    paintMark(W - 37, 0, 11, H, 'rgba(220, 226, 234, 0.90)', '#828282', '#969696');

    divUs.forEach((du) => {
      const cx = Math.round(du * W);
      for (let y = 44; y < H; y += 256) {
        paintMark(cx - 5, y, 10, 112, 'rgba(224, 230, 238, 0.90)', '#848484', '#989898');
      }
    });

    const maxAniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    const finishTex = (canvas, colorSpace) => {
      const tex = new THREE.CanvasTexture(canvas);
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.RepeatWrapping;
      tex.repeat.set(1, 20);
      tex.anisotropy = maxAniso;
      tex.colorSpace = colorSpace;
      return tex;
    };

    return {
      colorTex: finishTex(cCanvas, THREE.SRGBColorSpace),
      roughTex: finishTex(rCanvas, THREE.NoColorSpace),
      bumpTex: finishTex(bCanvas, THREE.NoColorSpace),
    };
  };

  const {
    colorTex: roadTex,
    roughTex: roadRoughTex,
    bumpTex: roadBumpTex,
  } = createRoadTextures();
  const roadMat = applyRoadCurve(
    new THREE.MeshStandardMaterial({
      map: roadTex,
      roughnessMap: roadRoughTex,
      bumpMap: roadBumpTex,
      bumpScale: 0.022,
      roughness: 1.0,
      metalness: 0.04,
      envMapIntensity: 0.78,
    })
  );
  const roadMesh = new THREE.Mesh(new THREE.PlaneGeometry(ROAD_WIDTH, 390, 16, 128), roadMat);
  roadMesh.rotation.x = -Math.PI / 2;
  roadMesh.position.set(0, 0, -170);
  roadMesh.frustumCulled = false;
  scene.add(roadMesh);

  const groundMat = applyRoadCurve(
    new THREE.MeshStandardMaterial({
      color: 0x090c16,
      roughness: 1.0,
      metalness: 0.0,
      envMapIntensity: 0.08,
    })
  );
  const groundMesh = new THREE.Mesh(new THREE.PlaneGeometry(460, 420, 24, 72), groundMat);
  groundMesh.rotation.x = -Math.PI / 2;
  groundMesh.position.set(0, -0.08, -185);
  groundMesh.frustumCulled = false;
  scene.add(groundMesh);

  // Double-rail metallic Armco barriers + Concrete Viaduct Acoustic Sound Walls
  const railMat = applyRoadCurve(
    new THREE.MeshStandardMaterial({ color: 0xbfc8d6, roughness: 0.3, metalness: 0.86 })
  );
  const concreteTex = (() => {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 128;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#1e212d';
    ctx.fillRect(0, 0, 256, 128);
    ctx.fillStyle = 'rgba(0,0,0,0.38)';
    for (let x = 0; x < 256; x += 64) ctx.fillRect(x, 0, 3, 128);
    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    for (let y = 16; y < 128; y += 16) ctx.fillRect(0, y, 256, 3);
    ctx.fillStyle = 'rgba(255,255,255,0.05)';
    ctx.fillRect(0, 4, 256, 4);
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(36, 1);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  })();
  const viaductMat = applyRoadCurve(
    new THREE.MeshStandardMaterial({ map: concreteTex, roughness: 0.84, metalness: 0.08 })
  );

  [-7.95, 7.95].forEach((rx) => {
    const side = Math.sign(rx);
    const upperRail = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.25, 390, 1, 1, 96), railMat);
    upperRail.position.set(rx, 0.72, -170);
    upperRail.frustumCulled = false;
    scene.add(upperRail);

    const lowerRail = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.2, 390, 1, 1, 96), railMat);
    lowerRail.position.set(rx, 0.36, -170);
    lowerRail.frustumCulled = false;
    scene.add(lowerRail);

    const wall = new THREE.Mesh(new THREE.BoxGeometry(0.55, 1.35, 390, 1, 1, 96), viaductMat);
    wall.position.set(rx + side * 0.72, 0.65, -170);
    wall.frustumCulled = false;
    scene.add(wall);
  });

  // Instanced HDR Amber Cat's-Eye Studs locked cleanly between painted dashes (9.75m = 2x dash cycle)
  const CAT_SPACING = 9.75;
  const CAT_ROWS = 36;
  const catEyeMat = applyRoadCurve(
    new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 1.55, 0.35), toneMapped: false })
  );
  const catEyeMesh = new THREE.InstancedMesh(new THREE.BoxGeometry(0.14, 0.05, 0.22), catEyeMat, CAT_ROWS * 3);
  catEyeMesh.frustumCulled = false;
  scene.add(catEyeMesh);
  const catDummy = new THREE.Object3D();
  const catDividerXs = [-3.4, 0, 3.4];
  let catScrollOffset = 0;

  const updateCatEyes = () => {
    let idx = 0;
    for (let r = 0; r < CAT_ROWS; r += 1) {
      const z = 16 - r * CAT_SPACING + catScrollOffset;
      for (let d = 0; d < 3; d += 1) {
        catDummy.position.set(catDividerXs[d], 0.03, z);
        catDummy.updateMatrix();
        catEyeMesh.setMatrixAt(idx, catDummy.matrix);
        idx += 1;
      }
    }
    catEyeMesh.instanceMatrix.needsUpdate = true;
  };
  updateCatEyes();

  // Pure-THREE position+normal merger (no BufferGeometryUtils needed!)
  const mergePosNorm = (geos) => {
    const parts = geos.map((raw) => (raw.index ? raw.toNonIndexed() : raw));
    let totalVerts = 0;
    for (let i = 0; i < parts.length; i += 1) {
      totalVerts += parts[i].attributes.position.count;
    }
    const pos = new Float32Array(totalVerts * 3);
    const norm = new Float32Array(totalVerts * 3);
    let offset = 0;
    for (let i = 0; i < parts.length; i += 1) {
      const g = parts[i];
      pos.set(g.attributes.position.array, offset);
      norm.set(g.attributes.normal.array, offset);
      offset += g.attributes.position.array.length;
    }
    const out = new THREE.BufferGeometry();
    out.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    out.setAttribute('normal', new THREE.BufferAttribute(norm, 3));
    return out;
  };

  const makeFoliageLobe = (rx, ry, rz, ox, oy, oz, seed) => {
    const g = new THREE.IcosahedronGeometry(1, 1).toNonIndexed();
    const p = g.attributes.position;
    const n = g.attributes.normal;
    for (let i = 0; i < p.count; i += 1) {
      const vx = p.getX(i);
      const vy = p.getY(i);
      const vz = p.getZ(i);
      const ruffle =
        1.0 +
        0.16 * Math.sin(vx * 3.7 + seed) * Math.cos(vz * 3.3 - seed * 0.7) +
        0.10 * Math.sin(vy * 4.5 + vz * 2.9 + seed * 1.4);
      p.setXYZ(i, vx * rx * ruffle + ox, vy * ry * ruffle + oy, vz * rz * ruffle + oz);
      const len = Math.hypot(vx, vy + 0.85, vz) || 1;
      n.setXYZ(i, (vx / len) * 0.72, ((vy + 0.85) / len) * 0.92, (vz / len) * 0.72);
    }
    return g;
  };

  // Multi-crown organic UK motorway embankment woodland + acoustic barrier H-posts + verge fins
  const TREE_COUNT = 56;
  const trunkGeo = new THREE.CylinderGeometry(0.15, 0.28, 3.8, 6);
  trunkGeo.translate(0, 1.9, 0);
  const trunkMat = applyRoadCurve(
    new THREE.MeshStandardMaterial({ color: 0x100e12, roughness: 0.96, metalness: 0.0, envMapIntensity: 0.12 })
  );
  const treeTrunkMesh = new THREE.InstancedMesh(trunkGeo, trunkMat, TREE_COUNT);
  treeTrunkMesh.frustumCulled = false;
  scene.add(treeTrunkMesh);

  const canopyGeo = mergePosNorm([
    makeFoliageLobe(2.55, 1.85, 2.35, 0.0, 4.4, 0.0, 0.4),
    makeFoliageLobe(1.85, 1.55, 1.75, -1.25, 4.9, 0.75, 1.9),
    makeFoliageLobe(1.90, 1.60, 1.85, 1.30, 5.1, -0.65, 3.1),
    makeFoliageLobe(1.45, 1.45, 1.45, 0.15, 6.55, 0.20, 4.7),
    makeFoliageLobe(1.75, 1.15, 1.65, -0.45, 3.5, -1.05, 6.2),
  ]);
  const canopyMat = applyRoadCurve(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.92,
      metalness: 0.0,
      envMapIntensity: 0.28,
    })
  );
  const treeMesh = new THREE.InstancedMesh(canopyGeo, canopyMat, TREE_COUNT);
  treeMesh.frustumCulled = false;
  scene.add(treeMesh);

  const treePalette = [0x0f1a16, 0x16201a, 0x1b211c, 0x0d1514, 0x181c1a].map(
    (hex) => new THREE.Color(hex)
  );

  const POST_ROWS = 64;
  const POST_SPACING = 6.0;
  const barrierPostMat = applyRoadCurve(
    new THREE.MeshStandardMaterial({ color: 0x262e3d, roughness: 0.48, metalness: 0.72 })
  );
  const barrierPostMesh = new THREE.InstancedMesh(
    new THREE.BoxGeometry(0.60, 1.54, 0.20),
    barrierPostMat,
    POST_ROWS * 2
  );
  barrierPostMesh.frustumCulled = false;
  scene.add(barrierPostMesh);

  const MARKER_ROWS = 60;
  const MARKER_SPACING = 6.5;
  const markerMat = applyRoadCurve(
    new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false })
  );
  const markerMesh = new THREE.InstancedMesh(
    new THREE.BoxGeometry(0.08, 0.22, 0.14),
    markerMat,
    MARKER_ROWS * 2
  );
  markerMesh.frustumCulled = false;
  scene.add(markerMesh);
  const amberFinCol = new THREE.Color(2.0, 1.25, 0.22);
  const redFinCol = new THREE.Color(2.1, 0.18, 0.28);
  for (let r = 0; r < MARKER_ROWS; r += 1) {
    markerMesh.setColorAt(r * 2, amberFinCol);
    markerMesh.setColorAt(r * 2 + 1, redFinCol);
  }
  if (markerMesh.instanceColor) markerMesh.instanceColor.needsUpdate = true;

  const treeData = [];
  for (let i = 0; i < TREE_COUNT; i += 1) {
    const side = i % 2 === 0 ? -1 : 1;
    const isHedge = i % 5 === 3;
    const baseS = isHedge ? 0.65 + (i % 3) * 0.18 : 0.78 + ((i * 7) % 10) * 0.065;
    treeData.push({
      x: side * (14.4 + ((i * 3) % 7) * 2.35),
      z: 18 - i * 6.5,
      sx: baseS * (isHedge ? 1.38 : 0.92 + (i % 3) * 0.14),
      sy: baseS * (isHedge ? 0.56 : 0.95 + (i % 4) * 0.16),
      sz: baseS * (0.9 + ((i + 1) % 3) * 0.15),
      ry: (i * 2.39996) % (Math.PI * 2),
      isHedge,
    });
    treeMesh.setColorAt(i, treePalette[i % treePalette.length]);
  }
  if (treeMesh.instanceColor) treeMesh.instanceColor.needsUpdate = true;

  let postScrollOffset = 0;
  let markerScrollOffset = 0;

  const updateTrees = (dz) => {
    for (let i = 0; i < TREE_COUNT; i += 1) {
      const td = treeData[i];
      td.z += dz;
      if (td.z > 24) td.z -= TREE_COUNT * 6.5;

      catDummy.position.set(td.x, td.isHedge ? -0.9 : -0.12, td.z);
      catDummy.rotation.set(0, td.ry, 0);
      catDummy.scale.set(td.sx, td.sy, td.sz);
      catDummy.updateMatrix();
      treeMesh.setMatrixAt(i, catDummy.matrix);

      catDummy.position.y = td.isHedge ? -6.0 : -0.12;
      catDummy.updateMatrix();
      treeTrunkMesh.setMatrixAt(i, catDummy.matrix);
    }
    catDummy.rotation.set(0, 0, 0);
    catDummy.scale.set(1, 1, 1);
    treeMesh.instanceMatrix.needsUpdate = true;
    treeTrunkMesh.instanceMatrix.needsUpdate = true;

    postScrollOffset = (postScrollOffset + dz) % POST_SPACING;
    let pIdx = 0;
    for (let r = 0; r < POST_ROWS; r += 1) {
      const pz = 22 - r * POST_SPACING + postScrollOffset;
      catDummy.position.set(-8.67, 0.77, pz);
      catDummy.updateMatrix();
      barrierPostMesh.setMatrixAt(pIdx++, catDummy.matrix);
      catDummy.position.set(8.67, 0.77, pz);
      catDummy.updateMatrix();
      barrierPostMesh.setMatrixAt(pIdx++, catDummy.matrix);
    }
    barrierPostMesh.instanceMatrix.needsUpdate = true;

    markerScrollOffset = (markerScrollOffset + dz) % MARKER_SPACING;
    let mIdx = 0;
    for (let r = 0; r < MARKER_ROWS; r += 1) {
      const mz = 22 - r * MARKER_SPACING + markerScrollOffset;
      catDummy.position.set(-7.92, 0.96, mz);
      catDummy.updateMatrix();
      markerMesh.setMatrixAt(mIdx++, catDummy.matrix);
      catDummy.position.set(7.92, 0.96, mz);
      catDummy.updateMatrix();
      markerMesh.setMatrixAt(mIdx++, catDummy.matrix);
    }
    markerMesh.instanceMatrix.needsUpdate = true;
  };
  updateTrees(0);

  // Curved Tapered Streetlight Columns + Stationary Sodium Road Pool Decals + Curved Halos
  const poleMat = applyRoadCurve(
    new THREE.MeshStandardMaterial({ color: 0x3b4456, metalness: 0.84, roughness: 0.28 })
  );
  const bulbMat = applyRoadCurve(
    new THREE.MeshBasicMaterial({ color: new THREE.Color(2.8, 2.25, 1.55), toneMapped: false })
  );
  const refRedMat = applyRoadCurve(
    new THREE.MeshBasicMaterial({ color: new THREE.Color(2.6, 0.22, 0.35), toneMapped: false })
  );
  const refAmberMat = applyRoadCurve(
    new THREE.MeshBasicMaterial({ color: new THREE.Color(2.5, 1.65, 0.25), toneMapped: false })
  );
  const lampHaloMat = createCurvedHaloMat(0xffd28a, 0.56);

  const roadPoolTex = (() => {
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 128;
    const ctx = c.getContext('2d');
    const g = ctx.createRadialGradient(64, 64, 4, 64, 64, 62);
    g.addColorStop(0, 'rgba(255, 255, 255, 0.38)');
    g.addColorStop(0.55, 'rgba(255, 255, 255, 0.13)');
    g.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  })();
  const roadPoolMat = applyRoadCurve(
    new THREE.MeshBasicMaterial({
      map: roadPoolTex,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );

  // Build shared curved swan-neck lamp column geometries once
  const makeLampCurveGeo = (side) => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * 9.15, 0, 0),
      new THREE.Vector3(side * 9.15, 7.6, 0),
      new THREE.Vector3(side * 8.45, 9.15, 0),
      new THREE.Vector3(side * 6.55, 9.25, 0),
    ]);
    return new THREE.TubeGeometry(curve, 14, 0.11, 8, false);
  };
  const leftLampGeo = makeLampCurveGeo(-1);
  const rightLampGeo = makeLampCurveGeo(1);
  const haloPlaneGeo = new THREE.PlaneGeometry(4.6, 4.6);
  const poolPlaneGeo = new THREE.PlaneGeometry(7.2, 16.5);

  const lampPairs = [];
  const LAMP_SPACING = 26;
  const LAMP_COUNT = 14;

  for (let i = 0; i < LAMP_COUNT; i += 1) {
    const grp = new THREE.Group();
    [-1, 1].forEach((side) => {
      const col = new THREE.Mesh(side < 0 ? leftLampGeo : rightLampGeo, poleMat);
      col.frustumCulled = false;
      grp.add(col);

      const fixture = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.14, 0.38), poleMat);
      fixture.position.set(side * 6.45, 9.24, 0);
      grp.add(fixture);

      const bulb = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.08, 0.28), bulbMat);
      bulb.position.set(side * 6.45, 9.14, 0);
      grp.add(bulb);

      const halo = new THREE.Mesh(haloPlaneGeo, lampHaloMat);
      halo.position.set(side * 6.45, 9.0, 0);
      halo.frustumCulled = false;
      grp.add(halo);

      const pool = new THREE.Mesh(poolPlaneGeo, roadPoolMat);
      pool.rotation.x = -Math.PI / 2;
      pool.position.set(side * 5.2, 0.016, 0);
      pool.frustumCulled = false;
      grp.add(pool);

      const bollard = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.94, 0.14), poleMat);
      bollard.position.set(side * 7.82, 0.47, 0);
      grp.add(bollard);

      const refl = new THREE.Mesh(
        new THREE.BoxGeometry(0.16, 0.22, 0.1),
        side < 0 ? refAmberMat : refRedMat
      );
      refl.position.set(side * 7.72, 0.72, 0.08);
      grp.add(refl);
    });
    grp.position.z = 22 - i * LAMP_SPACING;
    grp.frustumCulled = false;
    scene.add(grp);
    lampPairs.push(grp);
  }

  // Authentic UK Smart-Motorway Trussed Steel Gantries with Dark LED Matrix Signs
  const createSmartGantryTex = (topTxt, botTxt) => {
    const c = document.createElement('canvas');
    c.width = 1024;
    c.height = 256;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#070a10';
    ctx.fillRect(0, 0, 1024, 256);
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 10;
    ctx.strokeRect(8, 8, 1008, 240);
    // Blue motorway route badge on left
    ctx.fillStyle = '#0f56a3';
    ctx.fillRect(28, 34, 170, 188);
    ctx.strokeStyle = '#e8ecf2';
    ctx.lineWidth = 6;
    ctx.strokeRect(32, 38, 162, 180);
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 72px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('M1', 113, 154);

    // Warm LED amber matrix highway readout
    ctx.fillStyle = '#ffb830';
    ctx.font = '900 58px monospace';
    ctx.textAlign = 'left';
    ctx.fillText(topTxt, 232, 114);
    ctx.fillStyle = '#38d6ff';
    ctx.font = '800 38px monospace';
    ctx.fillText(botTxt, 232, 184);

    // Subtle LED scanline grid
    ctx.fillStyle = 'rgba(0,0,0,0.28)';
    for (let y = 0; y < 256; y += 6) ctx.fillRect(220, y, 780, 2);

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  };

  const gantrySpecs = [
    ['M1 NORTH · LEEDS', '4 LANES OPEN · GAP TRAFFIC'],
    ['M62 EXPRESSWAY', 'CLOSE CALLS BOOST SPEED'],
    ['A1(M) FAST LANE', '258 MPH OVERDRIVE ZONE'],
  ];
  const gantries = [];
  const gantrySignMats = [];
  const gantryNeonBars = [];
  const gantryGreenMat = applyRoadCurve(
    new THREE.MeshBasicMaterial({ color: new THREE.Color(0.3, 2.4, 0.9), toneMapped: false })
  );
  const gantryAmberMat = applyRoadCurve(
    new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 1.4, 0.2), toneMapped: false })
  );
  const gantryCyanBarMat = applyRoadCurve(
    new THREE.MeshBasicMaterial({ color: new THREE.Color(0.14, 3.0, 4.0), toneMapped: false })
  );
  const gantryMagBarMat = applyRoadCurve(
    new THREE.MeshBasicMaterial({ color: new THREE.Color(3.9, 0.22, 2.5), toneMapped: false })
  );

  gantrySpecs.forEach(([topTxt, botTxt], idx) => {
    const g = new THREE.Group();
    [-9.25, 9.25].forEach((gx) => {
      const leg1 = new THREE.Mesh(new THREE.BoxGeometry(0.32, 8.6, 0.32), poleMat);
      leg1.position.set(gx, 4.3, -0.45);
      const leg2 = new THREE.Mesh(new THREE.BoxGeometry(0.32, 8.6, 0.32), poleMat);
      leg2.position.set(gx, 4.3, 0.45);
      const plinth = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.4, 1.5), viaductMat);
      plinth.position.set(gx, 0.7, 0);
      g.add(leg1, leg2, plinth);
    });
    const topChord = new THREE.Mesh(new THREE.BoxGeometry(19.2, 0.28, 0.9), poleMat);
    topChord.position.set(0, 8.45, 0);
    const botChord = new THREE.Mesh(new THREE.BoxGeometry(19.2, 0.28, 0.9), poleMat);
    botChord.position.set(0, 6.75, 0);
    g.add(topChord, botChord);

    // Diagonal truss steel lattice struts across gantry span
    for (let tx = -8.4; tx <= 8.4; tx += 1.6) {
      const diag = new THREE.Mesh(new THREE.BoxGeometry(0.12, 2.15, 0.12), poleMat);
      diag.position.set(tx, 7.6, -0.35);
      diag.rotation.z = Math.round(tx) % 2 === 0 ? 0.62 : -0.62;
      g.add(diag);
    }

    const signMat = applyRoadCurve(
      new THREE.MeshBasicMaterial({ map: createSmartGantryTex(topTxt, botTxt) })
    );
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(12.2, 2.75), signMat);
    sign.position.set(0, 7.65, 0.5);
    g.add(sign);
    gantrySignMats.push(signMat);
    const nBar = new THREE.Mesh(
      new THREE.BoxGeometry(16.6, 0.11, 0.18),
      idx % 2 === 0 ? gantryCyanBarMat : gantryMagBarMat
    );
    nBar.position.set(0, 6.56, 0.44);
    nBar.visible = neonStrength > 0.01;
    g.add(nBar);
    gantryNeonBars.push(nBar);

    // Per-lane smart motorway glowing LED indicators
    LANE_CENTERS.forEach((lx) => {
      const box = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.65, 0.22), poleMat);
      box.position.set(lx, 6.08, 0.42);
      g.add(box);
      const led = new THREE.Mesh(
        new THREE.BoxGeometry(0.56, 0.3, 0.08),
        idx === 2 ? gantryAmberMat : gantryGreenMat
      );
      led.position.set(lx, 6.08, 0.56);
      g.add(led);
    });

    g.position.z = -64 - idx * 108;
    g.frustumCulled = false;
    scene.add(g);
    gantries.push(g);
  });

  // Iconic Distant Cable-Stayed Suspension Bridge on the Horizon!
  const bridgeGroup = new THREE.Group();
  const bridgePylonMat = applyRoadCurve(new THREE.MeshBasicMaterial({ color: 0x191729 }));
  const bridgeBeaconMat = applyRoadCurve(
    new THREE.MeshBasicMaterial({ color: new THREE.Color(3.2, 0.22, 0.32), toneMapped: false })
  );
  const bridgeCableMat = applyRoadCurve(
    new THREE.LineBasicMaterial({ color: 0x624f78, transparent: true, opacity: 0.62 })
  );
  const bridgeDeckLightMat = applyRoadCurve(
    new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 1.5, 0.45), toneMapped: false })
  );

  [-26, 26].forEach((pxTower) => {
    const legL = new THREE.Mesh(new THREE.BoxGeometry(1.9, 54, 2.2), bridgePylonMat);
    legL.position.set(pxTower - 2.6, 26, 0);
    legL.rotation.z = -0.08;
    const legR = new THREE.Mesh(new THREE.BoxGeometry(1.9, 54, 2.2), bridgePylonMat);
    legR.position.set(pxTower + 2.6, 26, 0);
    legR.rotation.z = 0.08;
    const cross = new THREE.Mesh(new THREE.BoxGeometry(7.2, 2.2, 2.2), bridgePylonMat);
    cross.position.set(pxTower, 34, 0);
    const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.7, 8, 8), bridgeBeaconMat);
    beacon.position.set(pxTower, 53.5, 0);
    bridgeGroup.add(legL, legR, cross, beacon);

    // Radiating steel stay cables
    const cablePts = [];
    for (let c = 1; c <= 6; c += 1) {
      const topY = 50 - c * 2.2;
      const span = c * 7.8;
      cablePts.push(pxTower, topY, 0, pxTower - span, 11, 0);
      cablePts.push(pxTower, topY, 0, pxTower + span, 11, 0);
    }
    const cableGeo = new THREE.BufferGeometry();
    cableGeo.setAttribute('position', new THREE.Float32BufferAttribute(cablePts, 3));
    const lines = new THREE.LineSegments(cableGeo, bridgeCableMat);
    lines.frustumCulled = false;
    bridgeGroup.add(lines);
  });
  const bridgeDeck = new THREE.Mesh(new THREE.BoxGeometry(175, 1.8, 4.5), bridgePylonMat);
  bridgeDeck.position.set(0, 10.5, 0);
  bridgeGroup.add(bridgeDeck);
  for (let bx = -72; bx <= 72; bx += 8) {
    const dl = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.45, 0.5), bridgeDeckLightMat);
    dl.position.set(bx, 11.7, 2.2);
    bridgeGroup.add(dl);
  }
  bridgeGroup.position.set(0, 0, -265);
  bridgeGroup.frustumCulled = false;
  const bridgeCoronaMat = createCurvedHaloMat(weatherCfg.bridgeCoronaCol, weatherCfg.bridgeCoronaOp);
  const bridgeCorona = new THREE.Mesh(new THREE.PlaneGeometry(210, 108), bridgeCoronaMat);
  bridgeCorona.position.set(0, 22, -8);
  bridgeCorona.frustumCulled = false;
  bridgeGroup.add(bridgeCorona);
  scene.add(bridgeGroup);

  // Combined curved-world + vertical atmosphere mist shader for skyline towers
  const applyTowerShader = (mat, hazeTop = 28.0) => {
    mat.onBeforeCompile = (shader) => {
      shader.uniforms.uCurveX = curveUniforms.uCurveX;
      shader.uniforms.uCurveY = curveUniforms.uCurveY;
      shader.uniforms.uCamZ = curveUniforms.uCamZ;
      shader.uniforms.uFogColor = { value: scene.fog.color };
      shader.uniforms.uSunDir = skyDomeUniforms.uSunDir;
      shader.uniforms.uMistTint = atmosUniforms.uMistTint;
      shader.uniforms.uHazeTop = { value: hazeTop };

      shader.vertexShader =
        'uniform float uCurveX;\nuniform float uCurveY;\nuniform float uCamZ;\n' +
        'varying vec3 vTowerWorld;\nvarying float vTowerY;\n' +
        shader.vertexShader.replace(
          '#include <project_vertex>',
          `vec4 mvPosition = vec4( transformed, 1.0 );
           #ifdef USE_INSTANCING
             mvPosition = instanceMatrix * mvPosition;
           #endif
           vec4 cwWorld = modelMatrix * mvPosition;
           vTowerY = cwWorld.y;
           float cwDz = min( 0.0, cwWorld.z - uCamZ );
           float cwD2 = cwDz * cwDz;
           cwWorld.x += uCurveX * cwD2;
           cwWorld.y += uCurveY * cwD2;
           vTowerWorld = cwWorld.xyz;
           mvPosition = viewMatrix * cwWorld;
           gl_Position = projectionMatrix * mvPosition;`
        );

      shader.fragmentShader =
        'uniform vec3 uFogColor;\nuniform vec3 uSunDir;\nuniform vec3 uMistTint;\nuniform float uCamZ;\nuniform float uHazeTop;\n' +
        'varying vec3 vTowerWorld;\nvarying float vTowerY;\n' +
        shader.fragmentShader.replace(
          '#include <fog_fragment>',
          `float tHaze = (1.0 - smoothstep(-2.0, uHazeTop, vTowerY)) * 0.68;
           vec2 tXZ = normalize(vec2(vTowerWorld.x, vTowerWorld.z - uCamZ) + vec2(0.0, -0.001));
           vec2 tSXZ = normalize(uSunDir.xz + vec2(0.0, -0.001));
           float tSunAz = max(dot(tXZ, tSXZ), 0.0);
           vec3 tMist = mix(uFogColor, uMistTint, pow(tSunAz, 4.5) * 0.62);
           gl_FragColor.rgb = mix(gl_FragColor.rgb, tMist, tHaze);
           #include <fog_fragment>`
        );
    };
    mat.customProgramCacheKey = () => `motorway-tower-haze-${hazeTop}`;
    return mat;
  };

  // Continuous 360° Distant Rolling Ridge (1 draw call, eliminates harsh ground knife-edge!)
  const ridgeGeo = new THREE.CylinderGeometry(360, 360, 1, 160, 1, true);
  const rPos = ridgeGeo.attributes.position;
  for (let i = 0; i < rPos.count; i += 1) {
    const x = rPos.getX(i);
    const y = rPos.getY(i);
    const z = rPos.getZ(i);
    if (y < 0) {
      rPos.setY(i, -16.0);
    } else {
      const ang = Math.atan2(x, z);
      const valley = 1.0 - 0.68 * Math.exp(-Math.pow((Math.abs(ang) - Math.PI) / 0.58, 2));
      const h =
        (9.0 +
          11.0 * (0.5 + 0.5 * Math.sin(ang * 5.0 + 0.8)) +
          6.5 * (0.5 + 0.5 * Math.sin(ang * 13.0 - 1.4)) +
          3.0 * (0.5 + 0.5 * Math.sin(ang * 29.0 + 2.1))) *
        valley;
      rPos.setY(i, h);
    }
  }
  ridgeGeo.computeVertexNormals();
  const ridgeMat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    fog: false,
    depthWrite: true,
    uniforms: {
      uFogColor: { value: scene.fog.color },
      uSunDir: skyDomeUniforms.uSunDir,
      uMistTint: atmosUniforms.uMistTint,
      uRidgeDark: atmosUniforms.uRidgeDark,
      uRidgeLit: atmosUniforms.uRidgeLit,
      uRidgeRim: atmosUniforms.uRidgeRim,
    },
    vertexShader: `
      varying vec2 vUv;
      varying vec3 vWorldDir;
      void main() {
        vUv = uv;
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldDir = normalize(wp.xyz);
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform vec3 uFogColor, uSunDir, uMistTint, uRidgeDark, uRidgeLit, uRidgeRim;
      varying vec2 vUv;
      varying vec3 vWorldDir;
      void main() {
        vec2 dXZ = normalize(vWorldDir.xz + vec2(0.0, -1e-4));
        vec2 sXZ = normalize(uSunDir.xz + vec2(0.0, -1e-4));
        float sunAz = max(dot(dXZ, sXZ), 0.0);
        vec3 baseMist = mix(uFogColor, uMistTint, pow(max(sunAz, 0.0), 4.2) * 0.72);
        vec3 ridgeDark = mix(uRidgeDark, uRidgeLit, pow(max(sunAz, 0.0), 3.0) * 0.65);
        float mistT = 1.0 - smoothstep(0.12, 0.94, vUv.y);
        vec3 col = mix(ridgeDark, baseMist, mistT * 0.92 + 0.18);
        col += uRidgeRim * smoothstep(0.84, 1.0, vUv.y) * pow(max(sunAz, 0.0), 3.5) * 0.52;
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
  const horizonRidge = new THREE.Mesh(ridgeGeo, ridgeMat);
  horizonRidge.position.set(0, 0, -10);
  horizonRidge.frustumCulled = false;
  scene.add(horizonRidge);

  // Far-Field Layered City Massing Silhouette (1 InstancedMesh draw call)
  const FAR_CITY_COUNT = 84;
  const farCityMat = applyTowerShader(new THREE.MeshBasicMaterial({ color: 0x16162a }), 38.0);
  const farCityMesh = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), farCityMat, FAR_CITY_COUNT);
  farCityMesh.frustumCulled = false;
  scene.add(farCityMesh);
  for (let i = 0; i < FAR_CITY_COUNT; i += 1) {
    const side = i % 2 === 0 ? -1 : 1;
    const fx = side * (58 + ((i * 17) % 108));
    const fz = 10 - ((i * 29) % 280);
    if (Math.hypot(fx, fz + 10) > 325) {
      catDummy.position.set(0, -100, 0);
      catDummy.scale.set(0, 0, 0);
      catDummy.updateMatrix();
      farCityMesh.setMatrixAt(i, catDummy.matrix);
      continue;
    }
    const fw = 9 + (i % 5) * 3.8;
    const fh = 16 + ((i * 11) % 34);
    const fd = 9 + (i % 4) * 3.5;
    catDummy.position.set(fx, fh * 0.5 - 1.0, fz);
    catDummy.rotation.set(0, 0, 0);
    catDummy.scale.set(fw, fh, fd);
    catDummy.updateMatrix();
    farCityMesh.setMatrixAt(i, catDummy.matrix);
  }
  catDummy.scale.set(1, 1, 1);
  farCityMesh.instanceMatrix.needsUpdate = true;

  // High-Res Glass Curtain-Wall Skyline (256x512 fine window bays + vertical mist!)
  const createArchTowerTex = (seedOffset) => {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 512;
    const ctx = c.getContext('2d');

    const grad = ctx.createLinearGradient(0, 0, 0, 512);
    grad.addColorStop(0.0, '#1c2336');
    grad.addColorStop(0.45, '#121626');
    grad.addColorStop(1.0, '#1e1629');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 512);

    ctx.fillStyle = 'rgba(130, 155, 200, 0.05)';
    for (let x = 0; x < 256; x += 8) ctx.fillRect(x, 0, 1, 512);
    ctx.fillStyle = 'rgba(8, 10, 18, 0.42)';
    for (let y = 0; y < 512; y += 12) ctx.fillRect(0, y, 256, 2);

    for (let y = 16; y < 488; y += 12) {
      const floorBand = ((y * 17 + seedOffset * 13) % 11) > 4;
      if (!floorBand) continue;
      const runProb = 0.72 + ((y * 7 + seedOffset * 5) % 10) * 0.022;
      for (let x = 10; x < 246; x += 8) {
        if (Math.random() > runProb) {
          const isWarm = Math.random() > 0.34;
          const alpha = 0.24 + Math.random() * 0.36;
          ctx.fillStyle = isWarm
            ? `rgba(255, 204, 138, ${alpha.toFixed(2)})`
            : `rgba(170, 212, 255, ${(alpha * 0.78).toFixed(2)})`;
          ctx.fillRect(x + 1, y + 3, 5, 4);
        }
      }
    }

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
    return tex;
  };
  const bMats = [0, 1, 2].map((s) =>
    applyTowerShader(new THREE.MeshBasicMaterial({ map: createArchTowerTex(s) }), 28.0)
  );
  const buildings = [];
  for (let i = 0; i < 30; i += 1) {
    const side = i % 2 === 0 ? -1 : 1;
    const h = 22 + (i % 7) * 9.5;
    const w = 9 + (i % 4) * 3.8;
    const d = 10 + (i % 3) * 4.5;
    const grp = new THREE.Group();
    const tower = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), bMats[i % 3]);
    tower.position.y = h * 0.5 - 0.5;
    grp.add(tower);
    if (h > 42) {
      const crown = new THREE.Mesh(new THREE.BoxGeometry(w * 0.64, 6.8, d * 0.64), bMats[(i + 1) % 3]);
      crown.position.y = h + 2.6;
      const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.14, 5.5, 6), bridgePylonMat);
      spire.position.y = h + 8.2;
      const bcn = new THREE.Mesh(new THREE.SphereGeometry(0.32, 8, 8), bridgeBeaconMat);
      bcn.position.y = h + 11.1;
      grp.add(crown, spire, bcn);
    }
    grp.position.set(side * (48 + (i % 5) * 14), 0, 18 - i * 12);
    grp.frustumCulled = false;
    scene.add(grp);
    buildings.push(grp);
  }

  // Instanced 3D Wind & Slipstream Speed Streaks (1 draw call!)
  const STREAK_COUNT = 76;
  const streakMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color(1.2, 1.55, 1.9),
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    toneMapped: false,
  });
  const streakMesh = new THREE.InstancedMesh(new THREE.BoxGeometry(0.04, 0.04, 5.6), streakMat, STREAK_COUNT);
  streakMesh.frustumCulled = false;
  scene.add(streakMesh);
  const streakData = [];
  for (let i = 0; i < STREAK_COUNT; i += 1) {
    const isSlipstream = i < 20;
    const side = i % 2 === 0 ? 1 : -1;
    streakData.push({
      slip: isSlipstream,
      x: isSlipstream ? side * (1.25 + Math.random() * 1.65) : side * (3.8 + Math.random() * 8.5),
      y: isSlipstream ? 0.45 + Math.random() * 1.45 : 0.7 + Math.random() * 5.0,
      z: -Math.random() * 95,
    });
  }

  // =========================================================================
  // WEATHER FX: NEON EDGE STRIPS, 260 3D RAIN STREAKS, 180 WHEEL SPRAY PLUMES
  // & 140m CURVED ARCHED MOTORWAY TUNNEL
  // =========================================================================
  const weatherDummy = new THREE.Object3D();
  const weatherTmpCol = new THREE.Color();
  const weatherTmpFog = new THREE.Color();

  const neonEdgeGroup = new THREE.Group();
  neonEdgeGroup.visible = neonStrength > 0.01;
  const neonStripGeo = new THREE.BoxGeometry(0.14, 0.09, 390, 1, 1, 96);
  const neonWashGeo = new THREE.PlaneGeometry(1.45, 390, 1, 96);
  neonWashGeo.rotateX(-Math.PI / 2);

  const neonCyanStripMat = applyRoadCurve(
    new THREE.MeshBasicMaterial({ color: new THREE.Color(0.14, 2.9, 3.8), transparent: true, opacity: neonStrength, toneMapped: false })
  );
  const neonMagStripMat = applyRoadCurve(
    new THREE.MeshBasicMaterial({ color: new THREE.Color(3.8, 0.22, 2.4), transparent: true, opacity: neonStrength, toneMapped: false })
  );
  const neonCyanWashMat = applyRoadCurve(
    new THREE.MeshBasicMaterial({ color: new THREE.Color(0.08, 1.6, 2.2), transparent: true, opacity: neonStrength * 0.28, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })
  );
  const neonMagWashMat = applyRoadCurve(
    new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 0.14, 1.35), transparent: true, opacity: neonStrength * 0.28, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })
  );

  const stripL = new THREE.Mesh(neonStripGeo, neonCyanStripMat);
  stripL.position.set(-7.66, 0.08, -170);
  const stripR = new THREE.Mesh(neonStripGeo, neonMagStripMat);
  stripR.position.set(7.66, 0.08, -170);
  const washL = new THREE.Mesh(neonWashGeo, neonCyanWashMat);
  washL.position.set(-7.0, 0.014, -170);
  const washR = new THREE.Mesh(neonWashGeo, neonMagWashMat);
  washR.position.set(7.0, 0.014, -170);
  [stripL, stripR, washL, washR].forEach((m) => {
    m.frustumCulled = false;
    neonEdgeGroup.add(m);
  });
  scene.add(neonEdgeGroup);

  const RAIN_COUNT = 260;
  const rainMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color(0.75, 0.92, 1.25),
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    toneMapped: false,
    fog: false,
  });
  const rainMesh = new THREE.InstancedMesh(new THREE.BoxGeometry(0.016, 0.016, 1.0), rainMat, RAIN_COUNT);
  rainMesh.frustumCulled = false;
  rainMesh.visible = false;
  scene.add(rainMesh);

  const rainX = new Float32Array(RAIN_COUNT);
  const rainY = new Float32Array(RAIN_COUNT);
  const rainZ = new Float32Array(RAIN_COUNT);
  const rainSpd = new Float32Array(RAIN_COUNT);
  for (let i = 0; i < RAIN_COUNT; i += 1) {
    rainX[i] = (Math.random() - 0.5) * 34;
    rainY[i] = Math.random() * 14;
    rainZ[i] = 8 - Math.random() * 88;
    rainSpd[i] = 16 + Math.random() * 11;
  }

  const SPRAY_COUNT = 180;
  const sprayTex = (() => {
    const c = document.createElement('canvas');
    c.width = 64;
    c.height = 64;
    const ctx = c.getContext('2d');
    const g = ctx.createRadialGradient(32, 32, 2, 32, 32, 31);
    g.addColorStop(0.0, 'rgba(255, 255, 255, 0.68)');
    g.addColorStop(0.42, 'rgba(210, 228, 255, 0.28)');
    g.addColorStop(1.0, 'rgba(180, 210, 255, 0.0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 64, 64);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  })();
  const sprayMat = new THREE.MeshBasicMaterial({
    map: sprayTex,
    color: 0xffffff,
    transparent: true,
    opacity: 0.72,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    fog: false,
  });
  const sprayMesh = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), sprayMat, SPRAY_COUNT);
  sprayMesh.frustumCulled = false;
  sprayMesh.visible = false;
  scene.add(sprayMesh);

  const sprayX = new Float32Array(SPRAY_COUNT);
  const sprayY = new Float32Array(SPRAY_COUNT);
  const sprayZ = new Float32Array(SPRAY_COUNT);
  const sprayVX = new Float32Array(SPRAY_COUNT);
  const sprayVY = new Float32Array(SPRAY_COUNT);
  const sprayVZ = new Float32Array(SPRAY_COUNT);
  const sprayLife = new Float32Array(SPRAY_COUNT);
  const sprayMax = new Float32Array(SPRAY_COUNT);
  const spraySz = new Float32Array(SPRAY_COUNT);
  const sprayR = new Float32Array(SPRAY_COUNT);
  const sprayG = new Float32Array(SPRAY_COUNT);
  const sprayB = new Float32Array(SPRAY_COUNT);
  let sprayCursor = 0;
  let spraySpawnAccum = 0;

  weatherTmpCol.setRGB(0, 0, 0);
  weatherDummy.position.set(0, -100, 0);
  weatherDummy.scale.setScalar(0);
  weatherDummy.updateMatrix();
  for (let i = 0; i < SPRAY_COUNT; i += 1) {
    sprayMesh.setMatrixAt(i, weatherDummy.matrix);
    sprayMesh.setColorAt(i, weatherTmpCol);
  }
  sprayMesh.instanceMatrix.needsUpdate = true;
  if (sprayMesh.instanceColor) sprayMesh.instanceColor.needsUpdate = true;

  const clearSpray = () => {
    weatherTmpCol.setRGB(0, 0, 0);
    weatherDummy.position.set(0, -100, 0);
    weatherDummy.scale.setScalar(0);
    weatherDummy.updateMatrix();
    for (let i = 0; i < SPRAY_COUNT; i += 1) {
      sprayLife[i] = 0;
      sprayMesh.setMatrixAt(i, weatherDummy.matrix);
      sprayMesh.setColorAt(i, weatherTmpCol);
    }
    sprayMesh.instanceMatrix.needsUpdate = true;
    if (sprayMesh.instanceColor) sprayMesh.instanceColor.needsUpdate = true;
  };

  const emitSpray = (x, y, z, vx, vy, vz, size, life, r, g, b) => {
    const i = sprayCursor;
    sprayCursor = (sprayCursor + 1) % SPRAY_COUNT;
    sprayX[i] = x;
    sprayY[i] = y;
    sprayZ[i] = z;
    sprayVX[i] = vx;
    sprayVY[i] = vy;
    sprayVZ[i] = vz;
    spraySz[i] = size;
    sprayLife[i] = life;
    sprayMax[i] = life;
    sprayR[i] = r;
    sprayG[i] = g;
    sprayB[i] = b;
  };

  let lightningTimer = 7.5 + Math.random() * 8.0;
  let lightningAge = 99;
  let lightningVal = 0;

  const wTargetBg = new THREE.Color(weatherCfg.bg);
  const wTargetFog = new THREE.Color(weatherCfg.fogColor);
  const wTargetHemiSky = new THREE.Color(weatherCfg.hemiSky);
  const wTargetHemiGnd = new THREE.Color(weatherCfg.hemiGround);
  const wTargetKeyCol = new THREE.Color(weatherCfg.keyCol);
  const wTargetRimCol = new THREE.Color(weatherCfg.rimCol);
  const wTargetRoadCol = new THREE.Color(weatherCfg.roadColor);
  const wTargetGndCol = new THREE.Color(weatherCfg.groundColor);
  const wTargetCatEye = new THREE.Color(...weatherCfg.catEye);
  const wTargetBulb = new THREE.Color(...weatherCfg.bulb);
  const wTargetHalo = new THREE.Color(weatherCfg.haloColor);
  const wTargetPool = new THREE.Color(weatherCfg.poolColor);
  const wTargetGantryA = new THREE.Color(...weatherCfg.gantryA);
  const wTargetGantryB = new THREE.Color(...weatherCfg.gantryB);
  const wTargetGantrySign = new THREE.Color(weatherCfg.gantrySignTint);
  const wTargetBridgeCol = new THREE.Color(weatherCfg.bridgeCoronaCol);
  const wTargetBridgePylon = new THREE.Color(weatherCfg.bridgePylon);
  const wTargetBridgeBeacon = new THREE.Color(...weatherCfg.bridgeBeacon);
  const wTargetBridgeCable = new THREE.Color(weatherCfg.bridgeCable);
  const wTargetBridgeDeck = new THREE.Color(...weatherCfg.bridgeDeck);
  const wTargetZenith = new THREE.Color(...weatherCfg.zenith);
  const wTargetUpper = new THREE.Color(...weatherCfg.upper);
  const wTargetMid = new THREE.Color(...weatherCfg.mid);
  const wTargetHorizon = new THREE.Color(...weatherCfg.horizon);
  const wTargetSunBand = new THREE.Color(...weatherCfg.sunBand);
  const wTargetSunGlow = new THREE.Color(...weatherCfg.sunGlow);
  const wTargetSunDisc = new THREE.Color(...weatherCfg.sunDisc);
  const wTargetCloudDark = new THREE.Color(...weatherCfg.cloudDark);
  const wTargetCloudLit = new THREE.Color(...weatherCfg.cloudLit);
  const wTargetMist = new THREE.Color(...weatherCfg.mistTint);
  const wTargetRidgeDark = new THREE.Color(...weatherCfg.ridgeDark);
  const wTargetRidgeLit = new THREE.Color(...weatherCfg.ridgeLit);
  const wTargetRidgeRim = new THREE.Color(...weatherCfg.ridgeRim);
  const lightningFogTint = new THREE.Color(0x5c7eb8);

  const TUNNEL_LEN = 140;
  const TUNNEL_RADIUS = 9.35;
  const TUNNEL_Y_SCALE = 0.8;
  const TUNNEL_SPAWN_Z = -310;
  const TUNNEL_EXIT_Z = 95;
  const TUNNEL_INTERVAL_WORLD = 0.45 * 3600 * 0.56; // 907.2 world units = exact 0.45 miles

  const tunnelGroup = new THREE.Group();
  tunnelGroup.visible = false;
  tunnelGroup.frustumCulled = false;
  scene.add(tunnelGroup);

  let tunnelActive = false;
  let inTunnel = false;
  let tunnelFactor = 0;
  let tunnelDistSinceLast = 0;

  const tunnelConcreteTex = (() => {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 512;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#20242e';
    ctx.fillRect(0, 0, 512, 512);
    const grime = ctx.createLinearGradient(0, 0, 512, 0);
    grime.addColorStop(0.0, 'rgba(6,7,10,0.65)');
    grime.addColorStop(0.18, 'rgba(18,20,26,0.08)');
    grime.addColorStop(0.5, 'rgba(28,31,38,0.10)');
    grime.addColorStop(0.82, 'rgba(18,20,26,0.08)');
    grime.addColorStop(1.0, 'rgba(6,7,10,0.65)');
    ctx.fillStyle = grime;
    ctx.fillRect(0, 0, 512, 512);
    ctx.fillStyle = 'rgba(0,0,0,0.42)';
    for (let y = 0; y < 512; y += 64) ctx.fillRect(0, y, 512, 4);
    for (let x = 0; x < 512; x += 64) ctx.fillRect(x, 0, 3, 512);
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(3, 14);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  })();

  const tunnelWallMat = applyRoadCurve(
    new THREE.MeshStandardMaterial({
      map: tunnelConcreteTex,
      roughness: 0.9,
      metalness: 0.06,
      envMapIntensity: 0.25,
      side: THREE.DoubleSide,
    })
  );
  const archShellGeo = new THREE.CylinderGeometry(
    TUNNEL_RADIUS,
    TUNNEL_RADIUS,
    TUNNEL_LEN,
    28,
    44,
    true,
    Math.PI * 0.5,
    Math.PI
  );
  archShellGeo.rotateX(Math.PI * 0.5);
  archShellGeo.scale(1, TUNNEL_Y_SCALE, 1);
  const tunnelShell = new THREE.Mesh(archShellGeo, tunnelWallMat);
  tunnelShell.frustumCulled = false;
  tunnelGroup.add(tunnelShell);

  const RIB_COUNT = 19;
  const ribGeo = new THREE.TorusGeometry(TUNNEL_RADIUS - 0.16, 0.3, 6, 26, Math.PI);
  ribGeo.scale(1, TUNNEL_Y_SCALE, 1);
  const ribMat = applyRoadCurve(
    new THREE.MeshStandardMaterial({ color: 0x262a35, roughness: 0.88, metalness: 0.08 })
  );
  const tunnelRibMesh = new THREE.InstancedMesh(ribGeo, ribMat, RIB_COUNT);
  tunnelRibMesh.frustumCulled = false;
  for (let i = 0; i < RIB_COUNT; i += 1) {
    weatherDummy.position.set(0, 0, -67.5 + i * 7.5);
    weatherDummy.rotation.set(0, 0, 0);
    weatherDummy.scale.setScalar(1);
    weatherDummy.updateMatrix();
    tunnelRibMesh.setMatrixAt(i, weatherDummy.matrix);
  }
  tunnelRibMesh.instanceMatrix.needsUpdate = true;
  tunnelGroup.add(tunnelRibMesh);

  const portalShape = new THREE.Shape();
  portalShape.moveTo(-12.2, -0.5);
  portalShape.lineTo(12.2, -0.5);
  portalShape.lineTo(12.2, 9.7);
  portalShape.lineTo(-12.2, 9.7);
  portalShape.closePath();
  const portalHole = new THREE.Path();
  const hrX = TUNNEL_RADIUS - 0.06;
  const hrY = TUNNEL_RADIUS * TUNNEL_Y_SCALE - 0.06;
  portalHole.moveTo(-hrX, -0.1);
  portalHole.lineTo(hrX, -0.1);
  portalHole.absellipse(0, 0, hrX, hrY, 0, Math.PI, false, 0);
  portalHole.closePath();
  portalShape.holes.push(portalHole);
  const portalGeo = new THREE.ExtrudeGeometry(portalShape, { depth: 1.4, bevelEnabled: false, curveSegments: 24 });
  const portalFront = new THREE.Mesh(portalGeo, ribMat);
  portalFront.position.set(0, 0, TUNNEL_LEN * 0.5 - 1.4);
  portalFront.frustumCulled = false;
  const portalBack = new THREE.Mesh(portalGeo, ribMat);
  portalBack.position.set(0, 0, -TUNNEL_LEN * 0.5);
  portalBack.frustumCulled = false;
  tunnelGroup.add(portalFront, portalBack);

  const chevronTex = (() => {
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 64;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#240507';
    ctx.fillRect(0, 0, 128, 64);
    ctx.fillStyle = '#ff262e';
    for (let x = -24; x < 140; x += 38) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x + 20, 0);
      ctx.lineTo(x + 36, 32);
      ctx.lineTo(x + 20, 64);
      ctx.lineTo(x, 64);
      ctx.lineTo(x + 16, 32);
      ctx.closePath();
      ctx.fill();
    }
    ctx.fillStyle = '#ffe5e5';
    ctx.fillRect(0, 0, 128, 4);
    ctx.fillRect(0, 60, 128, 4);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  })();
  const CHEV_COUNT = 15;
  const chevronMat = applyRoadCurve(
    new THREE.MeshBasicMaterial({
      map: chevronTex,
      color: new THREE.Color(2.6, 0.35, 0.32),
      toneMapped: false,
      side: THREE.DoubleSide,
    })
  );
  const chevronMesh = new THREE.InstancedMesh(new THREE.PlaneGeometry(1.42, 0.68), chevronMat, CHEV_COUNT);
  chevronMesh.frustumCulled = false;
  for (let i = 0; i < CHEV_COUNT; i += 1) {
    const a = 0.08 + (i / (CHEV_COUNT - 1)) * (Math.PI - 0.16);
    const cx = Math.cos(a) * (TUNNEL_RADIUS + 0.16);
    const cy = Math.sin(a) * (TUNNEL_RADIUS * TUNNEL_Y_SCALE + 0.16);
    const rotZ = Math.atan2(-(TUNNEL_RADIUS * TUNNEL_Y_SCALE) * Math.cos(a), TUNNEL_RADIUS * Math.sin(a));
    weatherDummy.position.set(cx, cy, TUNNEL_LEN * 0.5 + 0.14);
    weatherDummy.rotation.set(0, 0, rotZ);
    weatherDummy.scale.set(cx > 0 ? -1 : 1, 1, 1);
    weatherDummy.updateMatrix();
    chevronMesh.setMatrixAt(i, weatherDummy.matrix);
  }
  chevronMesh.instanceMatrix.needsUpdate = true;
  tunnelGroup.add(chevronMesh);

  const LED_ROWS = 28;
  const tunnelLedMat = applyRoadCurve(new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }));
  const tunnelLedMesh = new THREE.InstancedMesh(new THREE.BoxGeometry(0.19, 0.09, 2.75), tunnelLedMat, LED_ROWS * 2);
  tunnelLedMesh.frustumCulled = false;
  const ledX = 3.8;
  const ledA = Math.acos(ledX / TUNNEL_RADIUS);
  const ledY = Math.sin(ledA) * TUNNEL_RADIUS * TUNNEL_Y_SCALE - 0.16;
  const ledTilt = Math.atan2(-(TUNNEL_RADIUS * TUNNEL_Y_SCALE) * Math.cos(ledA), TUNNEL_RADIUS * Math.sin(ledA));
  for (let r = 0; r < LED_ROWS; r += 1) {
    const lz = -66.5 + r * 4.92;
    weatherDummy.position.set(-ledX, ledY, lz);
    weatherDummy.rotation.set(0, 0, -ledTilt);
    weatherDummy.scale.setScalar(1);
    weatherDummy.updateMatrix();
    tunnelLedMesh.setMatrixAt(r * 2, weatherDummy.matrix);
    weatherDummy.position.set(ledX, ledY, lz);
    weatherDummy.rotation.set(0, 0, ledTilt);
    weatherDummy.updateMatrix();
    tunnelLedMesh.setMatrixAt(r * 2 + 1, weatherDummy.matrix);
  }
  tunnelLedMesh.instanceMatrix.needsUpdate = true;
  tunnelGroup.add(tunnelLedMesh);

  const tunnelRailLedMesh = new THREE.InstancedMesh(new THREE.BoxGeometry(0.08, 0.12, 1.35), tunnelLedMat, LED_ROWS * 2);
  tunnelRailLedMesh.frustumCulled = false;
  for (let r = 0; r < LED_ROWS; r += 1) {
    const lz = -66.5 + r * 4.92;
    weatherDummy.rotation.set(0, 0, 0);
    weatherDummy.scale.setScalar(1);
    weatherDummy.position.set(-8.32, 1.56, lz);
    weatherDummy.updateMatrix();
    tunnelRailLedMesh.setMatrixAt(r * 2, weatherDummy.matrix);
    weatherDummy.position.set(8.32, 1.56, lz);
    weatherDummy.updateMatrix();
    tunnelRailLedMesh.setMatrixAt(r * 2 + 1, weatherDummy.matrix);
  }
  tunnelRailLedMesh.instanceMatrix.needsUpdate = true;
  tunnelGroup.add(tunnelRailLedMesh);

  const tunnelPoolMat = applyRoadCurve(
    new THREE.MeshBasicMaterial({
      map: roadPoolTex,
      color: new THREE.Color(1.0, 0.85, 0.55),
      transparent: true,
      opacity: 0.42,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  const tunnelPoolGeo = new THREE.PlaneGeometry(11.5, 11.0);
  tunnelPoolGeo.rotateX(-Math.PI / 2);
  const tunnelPoolMesh = new THREE.InstancedMesh(tunnelPoolGeo, tunnelPoolMat, 14);
  tunnelPoolMesh.frustumCulled = false;
  for (let i = 0; i < 14; i += 1) {
    weatherDummy.position.set(0, 0.018, -64 + i * 9.85);
    weatherDummy.rotation.set(0, 0, 0);
    weatherDummy.scale.setScalar(1);
    weatherDummy.updateMatrix();
    tunnelPoolMesh.setMatrixAt(i, weatherDummy.matrix);
  }
  tunnelPoolMesh.instanceMatrix.needsUpdate = true;
  tunnelGroup.add(tunnelPoolMesh);

  const exitSignTex = (() => {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 112;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#00b865';
    ctx.fillRect(0, 0, 256, 112);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 8;
    ctx.strokeRect(6, 6, 244, 100);
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 62px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('EXIT ▶', 128, 78);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  })();
  const exitSignMat = applyRoadCurve(
    new THREE.MeshBasicMaterial({
      map: exitSignTex,
      color: new THREE.Color(0.45, 2.55, 1.2),
      toneMapped: false,
      side: THREE.DoubleSide,
    })
  );
  const exitSignMesh = new THREE.InstancedMesh(new THREE.PlaneGeometry(1.05, 0.46), exitSignMat, 8);
  exitSignMesh.frustumCulled = false;
  [-50, -15, 20, 55].forEach((ez, ri) => {
    [-8.05, 8.05].forEach((ex, si) => {
      weatherDummy.position.set(ex, 2.65, ez);
      weatherDummy.rotation.set(0, 0, 0);
      weatherDummy.scale.set(ex < 0 ? -1 : 1, 1, 1);
      weatherDummy.updateMatrix();
      exitSignMesh.setMatrixAt(ri * 2 + si, weatherDummy.matrix);
    });
  });
  exitSignMesh.instanceMatrix.needsUpdate = true;
  tunnelGroup.add(exitSignMesh);

  function updateTunnelPalette(cfg) {
    const colA = weatherTmpCol.setRGB(...cfg.tunnelLedA);
    const colB = weatherTmpFog.setRGB(...cfg.tunnelLedB);
    for (let r = 0; r < LED_ROWS; r += 1) {
      tunnelLedMesh.setColorAt(r * 2, colA);
      tunnelLedMesh.setColorAt(r * 2 + 1, colB);
      tunnelRailLedMesh.setColorAt(r * 2, colA);
      tunnelRailLedMesh.setColorAt(r * 2 + 1, colB);
    }
    if (tunnelLedMesh.instanceColor) tunnelLedMesh.instanceColor.needsUpdate = true;
    if (tunnelRailLedMesh.instanceColor) tunnelRailLedMesh.instanceColor.needsUpdate = true;
    tunnelPoolMat.color.setRGB(cfg.tunnelLedA[0] * 0.35, cfg.tunnelLedA[1] * 0.35, cfg.tunnelLedA[2] * 0.35);
  }

  const applyWeather = (key, instant = false) => {
    const next = WEATHER_MODES[key] ? key : 'dusk';
    currentWeather = next;
    weatherCfg = WEATHER_MODES[next];
    setWeatherAudio(currentWeather);
    if (weatherEnvMaps[next]) scene.environment = weatherEnvMaps[next];

    wTargetBg.setHex(weatherCfg.bg);
    wTargetFog.setHex(weatherCfg.fogColor);
    wTargetHemiSky.setHex(weatherCfg.hemiSky);
    wTargetHemiGnd.setHex(weatherCfg.hemiGround);
    wTargetKeyCol.setHex(weatherCfg.keyCol);
    wTargetRimCol.setHex(weatherCfg.rimCol);
    wTargetRoadCol.setHex(weatherCfg.roadColor);
    wTargetGndCol.setHex(weatherCfg.groundColor);
    wTargetCatEye.setRGB(...weatherCfg.catEye);
    wTargetBulb.setRGB(...weatherCfg.bulb);
    wTargetHalo.setHex(weatherCfg.haloColor);
    wTargetPool.setHex(weatherCfg.poolColor);
    wTargetGantryA.setRGB(...weatherCfg.gantryA);
    wTargetGantryB.setRGB(...weatherCfg.gantryB);
    wTargetGantrySign.setHex(weatherCfg.gantrySignTint);
    wTargetBridgeCol.setHex(weatherCfg.bridgeCoronaCol);
    wTargetBridgePylon.setHex(weatherCfg.bridgePylon);
    wTargetBridgeBeacon.setRGB(...weatherCfg.bridgeBeacon);
    wTargetBridgeCable.setHex(weatherCfg.bridgeCable);
    wTargetBridgeDeck.setRGB(...weatherCfg.bridgeDeck);
    wTargetZenith.setRGB(...weatherCfg.zenith);
    wTargetUpper.setRGB(...weatherCfg.upper);
    wTargetMid.setRGB(...weatherCfg.mid);
    wTargetHorizon.setRGB(...weatherCfg.horizon);
    wTargetSunBand.setRGB(...weatherCfg.sunBand);
    wTargetSunGlow.setRGB(...weatherCfg.sunGlow);
    wTargetSunDisc.setRGB(...weatherCfg.sunDisc);
    wTargetCloudDark.setRGB(...weatherCfg.cloudDark);
    wTargetCloudLit.setRGB(...weatherCfg.cloudLit);
    wTargetMist.setRGB(...weatherCfg.mistTint);
    wTargetRidgeDark.setRGB(...weatherCfg.ridgeDark);
    wTargetRidgeLit.setRGB(...weatherCfg.ridgeLit);
    wTargetRidgeRim.setRGB(...weatherCfg.ridgeRim);

    amberFinCol.setRGB(...weatherCfg.markerL);
    redFinCol.setRGB(...weatherCfg.markerR);
    for (let r = 0; r < MARKER_ROWS; r += 1) {
      markerMesh.setColorAt(r * 2, amberFinCol);
      markerMesh.setColorAt(r * 2 + 1, redFinCol);
    }
    if (markerMesh.instanceColor) markerMesh.instanceColor.needsUpdate = true;
    updateTunnelPalette(weatherCfg);

    if (instant) {
      rainStrength = weatherCfg.rain;
      neonStrength = weatherCfg.neon;
      scene.background.copy(wTargetBg);
      scene.fog.color.copy(wTargetFog);
      scene.fog.density = weatherCfg.fogDensity;
      hemiLight.color.copy(wTargetHemiSky);
      hemiLight.groundColor.copy(wTargetHemiGnd);
      sunsetKey.color.copy(wTargetKeyCol);
      rimFill.color.copy(wTargetRimCol);
      roadMat.color.copy(wTargetRoadCol);
      roadMat.roughness = weatherCfg.roadRoughness;
      roadMat.metalness = weatherCfg.roadMetalness;
      roadMat.envMapIntensity = weatherCfg.roadEnvInt;
      roadMat.bumpScale = weatherCfg.roadBump;
      groundMat.color.copy(wTargetGndCol);
      catEyeMat.color.copy(wTargetCatEye);
      bulbMat.color.copy(wTargetBulb);
      lampHaloMat.uniforms.uColor.value.copy(wTargetHalo);
      lampHaloMat.uniforms.uOpacity.value = weatherCfg.haloOp;
      roadPoolMat.color.copy(wTargetPool);
      roadPoolMat.opacity = weatherCfg.poolOp;
      gantryGreenMat.color.copy(wTargetGantryA);
      gantryAmberMat.color.copy(wTargetGantryB);
      for (let i = 0; i < gantrySignMats.length; i += 1) gantrySignMats[i].color.copy(wTargetGantrySign);
      bridgeCoronaMat.uniforms.uColor.value.copy(wTargetBridgeCol);
      bridgeCoronaMat.uniforms.uOpacity.value = weatherCfg.bridgeCoronaOp;
      bridgePylonMat.color.copy(wTargetBridgePylon);
      bridgeBeaconMat.color.copy(wTargetBridgeBeacon);
      bridgeCableMat.color.copy(wTargetBridgeCable);
      bridgeDeckLightMat.color.copy(wTargetBridgeDeck);
      skyDomeUniforms.uZenith.value.copy(wTargetZenith);
      skyDomeUniforms.uUpper.value.copy(wTargetUpper);
      skyDomeUniforms.uMid.value.copy(wTargetMid);
      skyDomeUniforms.uHorizon.value.copy(wTargetHorizon);
      skyDomeUniforms.uSunBand.value.copy(wTargetSunBand);
      skyDomeUniforms.uSunGlow.value.copy(wTargetSunGlow);
      skyDomeUniforms.uSunDisc.value.copy(wTargetSunDisc);
      skyDomeUniforms.uCloudDark.value.copy(wTargetCloudDark);
      skyDomeUniforms.uCloudLit.value.copy(wTargetCloudLit);
      skyDomeUniforms.uSunVis.value = weatherCfg.sunVis;
      skyDomeUniforms.uStarVis.value = weatherCfg.starVis;
      skyDomeUniforms.uCloudCover.value = weatherCfg.cloudCover;
      skyDomeUniforms.uCloudSpeed.value = weatherCfg.cloudSpeed;
      skyDomeUniforms.uCloudMaxY.value = weatherCfg.cloudMaxY;
      skyDomeUniforms.uNeonBand.value = weatherCfg.neonBand;
      atmosUniforms.uMistTint.value.copy(wTargetMist);
      atmosUniforms.uRidgeDark.value.copy(wTargetRidgeDark);
      atmosUniforms.uRidgeLit.value.copy(wTargetRidgeLit);
      atmosUniforms.uRidgeRim.value.copy(wTargetRidgeRim);
      if (bloomPass) {
        bloomPass.strength = weatherCfg.bloomStrength;
        bloomPass.radius = weatherCfg.bloomRadius;
        bloomPass.threshold = weatherCfg.bloomThreshold;
      }
      if (rainStrength < 0.01) clearSpray();
    }

    try {
      window.localStorage.setItem('motorway_gap_weather', next);
    } catch {
      // ignore
    }
    for (let i = 0; i < weatherTileEls.length; i += 1) {
      const btn = weatherTileEls[i];
      const active = btn.getAttribute('data-weather') === next;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-checked', active ? 'true' : 'false');
    }
  };

  const cycleWeather = () => {
    const idx = (WEATHER_ORDER.indexOf(currentWeather) + 1) % WEATHER_ORDER.length;
    applyWeather(WEATHER_ORDER[idx], false);
  };
  applyWeather(currentWeather, true);

  // =========================================================================
  // SCULPTED AUTOMOTIVE GEOMETRY BUILDERS (ExtrudeGeometry + Compound Crown + Lathe Wheels)
  // =========================================================================
  const smoothstep = (e0, e1, x) => {
    const t = THREE.MathUtils.clamp((x - e0) / (e1 - e0), 0, 1);
    return t * t * (3 - 2 * t);
  };

  const smoothCreaseNormals = (geo, creaseDeg = 46) => {
    const work = geo.index ? geo.toNonIndexed() : geo;
    const pos = work.attributes.position;
    const triCount = Math.floor(pos.count / 3);
    const cosThresh = Math.cos(THREE.MathUtils.degToRad(creaseDeg));

    const fnx = new Float32Array(triCount);
    const fny = new Float32Array(triCount);
    const fnz = new Float32Array(triCount);
    const wnx = new Float32Array(triCount);
    const wny = new Float32Array(triCount);
    const wnz = new Float32Array(triCount);

    const buckets = new Map();
    const Q = 10000;
    const keyOf = (x, y, z) => `${Math.round(x * Q)},${Math.round(y * Q)},${Math.round(z * Q)}`;

    for (let t = 0; t < triCount; t += 1) {
      const i0 = t * 3;
      const ax = pos.getX(i0), ay = pos.getY(i0), az = pos.getZ(i0);
      const bx = pos.getX(i0 + 1), by = pos.getY(i0 + 1), bz = pos.getZ(i0 + 1);
      const cx = pos.getX(i0 + 2), cy = pos.getY(i0 + 2), cz = pos.getZ(i0 + 2);

      const e1x = bx - ax, e1y = by - ay, e1z = bz - az;
      const e2x = cx - ax, e2y = cy - ay, e2z = cz - az;
      const nx = e1y * e2z - e1z * e2y;
      const ny = e1z * e2x - e1x * e2z;
      const nz = e1x * e2y - e1y * e2x;
      const len = Math.hypot(nx, ny, nz);

      if (len > 1e-10) {
        wnx[t] = nx; wny[t] = ny; wnz[t] = nz;
        fnx[t] = nx / len; fny[t] = ny / len; fnz[t] = nz / len;
      }

      for (let c = 0; c < 3; c += 1) {
        const vi = i0 + c;
        const k = keyOf(pos.getX(vi), pos.getY(vi), pos.getZ(vi));
        let arr = buckets.get(k);
        if (!arr) { arr = []; buckets.set(k, arr); }
        arr.push(t);
      }
    }

    const outNormals = new Float32Array(pos.count * 3);
    for (let t = 0; t < triCount; t += 1) {
      const bx = fnx[t], by = fny[t], bz = fnz[t];
      for (let c = 0; c < 3; c += 1) {
        const vi = t * 3 + c;
        const arr = buckets.get(keyOf(pos.getX(vi), pos.getY(vi), pos.getZ(vi)));
        let sx = 0, sy = 0, sz = 0;
        for (let j = 0; j < arr.length; j += 1) {
          const ot = arr[j];
          if (bx * fnx[ot] + by * fny[ot] + bz * fnz[ot] >= cosThresh) {
            sx += wnx[ot]; sy += wny[ot]; sz += wnz[ot];
          }
        }
        const sl = Math.hypot(sx, sy, sz);
        if (sl > 1e-10) {
          outNormals[vi * 3] = sx / sl;
          outNormals[vi * 3 + 1] = sy / sl;
          outNormals[vi * 3 + 2] = sz / sl;
        } else {
          outNormals[vi * 3] = bx;
          outNormals[vi * 3 + 1] = by;
          outNormals[vi * 3 + 2] = bz;
        }
      }
    }
    work.setAttribute('normal', new THREE.BufferAttribute(outNormals, 3));
    return work;
  };

  const sculptBodyGeometry = (geo, opts) => {
    const pos = geo.attributes.position;
    const {
      halfW = 0.9,
      yShoulder = 0.72,
      yTop = 1.24,
      tumblehome = 0.14,
      edgeDrop = 0.045,
      haunchZ = 1.24,
      haunchAmt = 0.14,
      taperZ = 1.75,
      taperAmt = 0.11,
    } = opts;

    for (let i = 0; i < pos.count; i += 1) {
      let x = pos.getX(i);
      let y = pos.getY(i);
      const z = pos.getZ(i);

      const ax = Math.abs(x);
      const xNorm = Math.min(1, ax / halfW);

      // Tumblehome (tapers upper cabin inward cleanly)
      if (y > yShoulder) {
        const t = Math.pow(smoothstep(yShoulder, yTop, y), 1.35);
        x *= 1 - tumblehome * t;
      }

      // Coke-bottle widebody rear haunches
      if (haunchAmt > 0 && y > 0.28 && y < 0.96) {
        const hGauss = Math.exp(-Math.pow((z - haunchZ) / 0.72, 2));
        x *= 1 + haunchAmt * hGauss;
      }

      // Plan-view nose & tail taper
      const az = Math.abs(z);
      if (az > taperZ) {
        const tt = Math.min(1, (az - taperZ) / 0.45);
        x *= 1 - taperAmt * tt * tt;
      }

      // Smooth crown over outer fenders/bonnet so twilight highlights wrap organically
      if (y > 0.48) {
        y -= edgeDrop * xNorm * xNorm;
      }

      pos.setXYZ(i, x, y, z);
    }
    return smoothCreaseNormals(geo, opts.creaseDeg ?? 46);
  };

  const extrudeCarProfile = (shape, depth, bevel = 0.12) => {
    const geo = new THREE.ExtrudeGeometry(shape, {
      depth,
      bevelEnabled: true,
      bevelThickness: bevel,
      bevelSize: bevel * 0.45,
      bevelSegments: 4,
      curveSegments: 18,
    });
    geo.translate(0, 0, -depth * 0.5);
    geo.rotateY(Math.PI / 2); // +sx -> -Z (front nose), -sx -> +Z (rear tail)
    return geo;
  };

  // Contoured 36-seg rounded-shoulder Michelin-style tire + true open-through forged rim barrel!
  const makeTireGeo = (outerR = 0.39, width = 0.31) => {
    const hw = width * 0.5;
    const rInner = outerR * 0.675;
    const pts = [
      new THREE.Vector2(rInner, -hw * 0.86),
      new THREE.Vector2(rInner + 0.015, -hw * 0.96),
      new THREE.Vector2(outerR * 0.84, -hw * 1.01),
      new THREE.Vector2(outerR * 0.955, -hw * 0.94),
      new THREE.Vector2(outerR * 0.992, -hw * 0.78),
      new THREE.Vector2(outerR, -hw * 0.58),
      new THREE.Vector2(outerR * 1.004, 0),
      new THREE.Vector2(outerR, hw * 0.58),
      new THREE.Vector2(outerR * 0.992, hw * 0.78),
      new THREE.Vector2(outerR * 0.955, hw * 0.94),
      new THREE.Vector2(outerR * 0.84, hw * 1.01),
      new THREE.Vector2(rInner + 0.015, hw * 0.96),
      new THREE.Vector2(rInner, hw * 0.86),
    ];
    const g = new THREE.LatheGeometry(pts, 36);
    g.rotateZ(Math.PI / 2);
    return g;
  };

  const makeRimBarrelGeo = (rimR = 0.272, width = 0.28) => {
    const hw = width * 0.5;
    const t = 0.018;
    const pts = [
      new THREE.Vector2(rimR - t, -hw),
      new THREE.Vector2(rimR, -hw),
      new THREE.Vector2(rimR + 0.006, -hw * 0.94),
      new THREE.Vector2(rimR, -hw * 0.82),
      new THREE.Vector2(rimR, hw * 0.82),
      new THREE.Vector2(rimR + 0.006, hw * 0.94),
      new THREE.Vector2(rimR, hw),
      new THREE.Vector2(rimR - t, hw),
      new THREE.Vector2(rimR - t, -hw),
    ];
    const g = new THREE.LatheGeometry(pts, 36);
    g.rotateZ(Math.PI / 2);
    return g;
  };

  // Hollow Rolled-Lip Burnt-Titanium Exhaust Tip (kills "yellow button" look!)
  const makeExhaustTipGeo = () => {
    const pts = [
      new THREE.Vector2(0.056, -0.14),
      new THREE.Vector2(0.072, -0.14),
      new THREE.Vector2(0.074, 0.1),
      new THREE.Vector2(0.068, 0.12),
      new THREE.Vector2(0.056, 0.1),
      new THREE.Vector2(0.054, -0.12),
    ];
    const g = new THREE.LatheGeometry(pts, 16);
    g.rotateX(Math.PI / 2);
    return g;
  };

  // Shared Ground Contact Shadow + Glow Pools + UK Plate Texture
  const shadowTex = (() => {
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 128;
    const ctx = c.getContext('2d');
    const g = ctx.createRadialGradient(64, 64, 12, 64, 64, 62);
    g.addColorStop(0, 'rgba(0, 0, 0, 0.84)');
    g.addColorStop(0.68, 'rgba(0, 0, 0, 0.44)');
    g.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
    return new THREE.CanvasTexture(c);
  })();
  const contactShadowMat = applyRoadCurve(
    new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false })
  );

  const makeGlowPoolTex = (inner, mid) => {
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 128;
    const ctx = c.getContext('2d');
    const g = ctx.createRadialGradient(64, 64, 4, 64, 64, 62);
    g.addColorStop(0, inner);
    g.addColorStop(0.45, mid);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  };
  const tailGlowPoolMat = applyRoadCurve(
    new THREE.MeshBasicMaterial({
      map: makeGlowPoolTex('rgba(255, 30, 56, 0.56)', 'rgba(255, 20, 44, 0.16)'),
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  const nitroGroundPoolMat = applyRoadCurve(
    new THREE.MeshBasicMaterial({
      map: makeGlowPoolTex('rgba(56, 214, 255, 0.72)', 'rgba(14, 165, 233, 0.22)'),
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );

  const headBeamPoolTex = (() => {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext('2d');
    [76, 180].forEach((hx) => {
      const g = ctx.createRadialGradient(hx, 244, 4, hx, 128, 126);
      g.addColorStop(0, 'rgba(232, 246, 255, 0.46)');
      g.addColorStop(0.5, 'rgba(196, 232, 255, 0.14)');
      g.addColorStop(1, 'rgba(196, 232, 255, 0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 256, 256);
    });
    return new THREE.CanvasTexture(c);
  })();
  const headBeamPoolMat = applyRoadCurve(
    new THREE.MeshBasicMaterial({
      map: headBeamPoolTex,
      transparent: true,
      opacity: 0.54,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );

  const createUkPlateTex = (text) => {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 128;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#09090b';
    ctx.fillRect(0, 0, 512, 128);
    ctx.fillStyle = '#f2be16';
    ctx.fillRect(6, 6, 500, 116);
    ctx.fillStyle = '#1e40af';
    ctx.fillRect(6, 6, 54, 116);
    ctx.fillStyle = '#ffffff';
    ctx.font = '800 28px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('UK', 33, 98);
    ctx.fillStyle = '#09090b';
    ctx.font = '900 84px "Arial Narrow", "Helvetica Neue", system-ui, sans-serif';
    ctx.fillText(text, 282, 95);
    ctx.fillStyle = 'rgba(0,0,0,0.55)';
    ctx.beginPath();
    ctx.arc(116, 22, 5, 0, Math.PI * 2);
    ctx.arc(444, 22, 5, 0, Math.PI * 2);
    ctx.fill();
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    return tex;
  };

  // =========================================================================
  // HERO SCULPTED COMPOUND-CURVE WIDEBODY SUPERCAR (Zero LEGO Boxes!)
  // =========================================================================
  const PLAYER_HALF_W = 0.88;
  const PLAYER_HALF_L = 1.94;

  const playerRoot = new THREE.Group();
  playerRoot.position.set(LANE_CENTERS[2], 0, 0);
  scene.add(playerRoot);

  const playerBody = new THREE.Group();
  playerRoot.add(playerBody);

  // Specular Showroom Paint Sheen Light (sweeps across car when changing paint spec!)
  const specFlashLight = new THREE.PointLight(0xffffff, 0, 11, 1.5);
  specFlashLight.position.set(0, 2.2, 0);
  playerRoot.add(specFlashLight);

  // Ground contact shadow + red tail tarmac glow + cyan Nitro under-glow + twin xenon beams
  const pShadow = new THREE.Mesh(new THREE.PlaneGeometry(3.0, 5.4), contactShadowMat);
  pShadow.rotation.x = -Math.PI / 2;
  pShadow.position.set(0, 0.022, 0.05);
  playerRoot.add(pShadow);

  const pTailGlow = new THREE.Mesh(new THREE.PlaneGeometry(3.3, 3.0), tailGlowPoolMat);
  pTailGlow.rotation.x = -Math.PI / 2;
  pTailGlow.position.set(0, 0.026, 2.65);
  playerRoot.add(pTailGlow);

  const pNitroPool = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 5.4), nitroGroundPoolMat);
  pNitroPool.rotation.x = -Math.PI / 2;
  pNitroPool.position.set(0, 0.028, 3.4);
  playerRoot.add(pNitroPool);

  const pHeadPool = new THREE.Mesh(new THREE.PlaneGeometry(4.8, 17.5, 2, 8), headBeamPoolMat);
  pHeadPool.rotation.x = -Math.PI / 2;
  pHeadPool.position.set(0, 0.028, -10.5);
  playerRoot.add(pHeadPool);

  // Player-Only Curved Long-Throw Xenon High-Beam Flash Pool (F / Shift / BEAM!)
  const highBeamTex = (() => {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 512;
    const ctx = c.getContext('2d');
    [82, 174].forEach((hx) => {
      const g = ctx.createRadialGradient(hx, 502, 6, hx, 210, 260);
      g.addColorStop(0.0, 'rgba(230, 246, 255, 0.92)');
      g.addColorStop(0.32, 'rgba(182, 224, 255, 0.42)');
      g.addColorStop(0.75, 'rgba(130, 198, 255, 0.10)');
      g.addColorStop(1.0, 'rgba(130, 198, 255, 0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 256, 512);
    });
    return new THREE.CanvasTexture(c);
  })();
  const highBeamMat = applyRoadCurve(
    new THREE.MeshBasicMaterial({
      map: highBeamTex,
      color: new THREE.Color(1.45, 1.85, 2.45),
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      toneMapped: false,
    })
  );
  const pHighBeamPool = new THREE.Mesh(new THREE.PlaneGeometry(7.2, 68, 4, 16), highBeamMat);
  pHighBeamPool.rotation.x = -Math.PI / 2;
  pHighBeamPool.position.set(0, 0.045, -36);
  pHighBeamPool.frustumCulled = false;
  playerRoot.add(pHighBeamPool);
  const pHeadBaseCol = new THREE.Color(2.6, 2.8, 3.2);
  const pHeadFlashCol = new THREE.Color(11.0, 13.0, 16.0);

  // Burnt-titanium heat-blued exhaust texture + cross-drilled carbon-ceramic brake rotor texture
  const createBurntTitaniumTex = () => {
    const c = document.createElement('canvas');
    c.width = 64;
    c.height = 128;
    const ctx = c.getContext('2d');
    const g = ctx.createLinearGradient(0, 0, 0, 128);
    g.addColorStop(0.0, '#1f2937');
    g.addColorStop(0.1, '#4f46e5');
    g.addColorStop(0.28, '#2563eb');
    g.addColorStop(0.46, '#d97706');
    g.addColorStop(0.68, '#9aa5b4');
    g.addColorStop(1.0, '#4b5563');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 64, 128);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  };

  const makeRotorTex = () => {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#5a6270';
    ctx.fillRect(0, 0, 256, 256);
    for (let r = 46; r < 126; r += 3) {
      ctx.strokeStyle = r % 6 === 0 ? 'rgba(220,230,245,0.22)' : 'rgba(20,24,32,0.25)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(128, 128, r, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.fillStyle = '#12151c';
    for (let a = 0; a < 10; a += 1) {
      const baseA = (a / 10) * Math.PI * 2;
      [66, 84, 102].forEach((r, k) => {
        const ang = baseA + k * 0.09;
        ctx.beginPath();
        ctx.arc(128 + Math.cos(ang) * r, 128 + Math.sin(ang) * r, 3.2, 0, Math.PI * 2);
        ctx.fill();
      });
    }
    ctx.fillStyle = '#1b1f29';
    ctx.beginPath();
    ctx.arc(128, 128, 46, 0, Math.PI * 2);
    ctx.fill();
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  };

  // Materials
  const pPaintMat = new THREE.MeshPhysicalMaterial({
    color: CAR_SPECS[selectedSpec].body,
    roughness: 0.14,
    metalness: 0.72,
    clearcoat: 1.0,
    clearcoatRoughness: 0.05,
    envMapIntensity: 1.65,
  });
  const pTrimMat = new THREE.MeshStandardMaterial({
    color: CAR_SPECS[selectedSpec].trim,
    roughness: 0.36,
    metalness: 0.52,
  });
  const pUnderMat = new THREE.MeshStandardMaterial({ color: 0x06080d, roughness: 0.9, metalness: 0.1 });
  const pGlassMat = new THREE.MeshPhysicalMaterial({
    color: 0x050912,
    roughness: 0.04,
    metalness: 0.95,
    clearcoat: 1.0,
    envMapIntensity: 1.8,
  });
  const pExhaustMat = new THREE.MeshStandardMaterial({
    map: createBurntTitaniumTex(),
    metalness: 0.94,
    roughness: 0.18,
    envMapIntensity: 1.5,
  });
  const pRimBarrelMat = new THREE.MeshStandardMaterial({
    color: 0x222733,
    metalness: 0.9,
    roughness: 0.27,
    envMapIntensity: 1.45,
  });
  const pRimMat = new THREE.MeshStandardMaterial({
    color: CAR_SPECS[selectedSpec].rim,
    metalness: 0.96,
    roughness: 0.14,
    envMapIntensity: 1.75,
  });
  const pRotorMat = new THREE.MeshStandardMaterial({
    map: makeRotorTex(),
    metalness: 0.88,
    roughness: 0.34,
    envMapIntensity: 1.1,
  });
  const pCaliperMat = new THREE.MeshPhysicalMaterial({
    color: CAR_SPECS[selectedSpec].caliper,
    metalness: 0.58,
    roughness: 0.24,
    clearcoat: 1.0,
    clearcoatRoughness: 0.08,
    envMapIntensity: 1.4,
  });
  const pCenterNutMat = new THREE.MeshStandardMaterial({ color: 0x3b4252, metalness: 0.94, roughness: 0.22 });
  const pTailHdrCol = new THREE.Color(2.9, 0.08, 0.16);
  const pTailBridgeCol = new THREE.Color(1.9, 0.05, 0.1);
  const pBrakeHdrCol = new THREE.Color(5.8, 0.16, 0.28);
  const pTailMat = new THREE.MeshBasicMaterial({ color: pTailHdrCol.clone(), toneMapped: false });
  const pTailBridgeMat = new THREE.MeshBasicMaterial({ color: pTailBridgeCol.clone(), toneMapped: false });
  const pSmokedLensMat = new THREE.MeshPhysicalMaterial({
    color: 0x090b12,
    roughness: 0.06,
    metalness: 0.15,
    clearcoat: 1.0,
    transparent: true,
    opacity: 0.36,
    depthWrite: false,
    envMapIntensity: 1.8,
  });
  const pHighBrakeMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.5, 0.06, 0.1), toneMapped: false });
  const pHeadMat = new THREE.MeshBasicMaterial({ color: pHeadBaseCol.clone(), toneMapped: false });
  const wheelRubberMat = new THREE.MeshStandardMaterial({
    color: 0x111318,
    roughness: 0.72,
    metalness: 0.04,
    envMapIntensity: 0.55,
  });

  // 1. Recessed Dark Underbody & Wheel-Well Core (shared across all 4 models)
  const underCore = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.38, 3.84), pUnderMat);
  underCore.position.set(0, 0.42, 0);
  playerBody.add(underCore);

  const wellLinerGeo = new THREE.CylinderGeometry(0.425, 0.425, 0.36, 24, 1, true, 0, Math.PI * 2);
  wellLinerGeo.rotateZ(Math.PI / 2);
  const wellInnerMat = new THREE.MeshStandardMaterial({ color: 0x05060a, roughness: 0.95, side: THREE.BackSide });
  [
    [-0.9, 0.39, -1.3],
    [0.9, 0.39, -1.3],
    [-0.93, 0.39, 1.28],
    [0.93, 0.39, 1.28],
  ].forEach(([wx, wy, wz]) => {
    const liner = new THREE.Mesh(wellLinerGeo, wellInnerMat);
    liner.position.set(wx, wy, wz);
    playerBody.add(liner);
  });

  // Shared Reusable Sub-Geometries & Materials for All 4 Garage Builds
  const tailHaloMat = createCurvedHaloMat(0xff1e38, 0.36);
  const tailHaloGeo = new THREE.PlaneGeometry(0.95, 0.55);
  const exhaustGeo = makeExhaustTipGeo();
  const exhaustInnerGeo = new THREE.CircleGeometry(0.055, 16);
  const ukPlateMat = new THREE.MeshBasicMaterial({ map: createUkPlateTex('M1 GAP') });
  const platePlinthGeo = new THREE.BoxGeometry(0.68, 0.19, 0.026);
  const plateFaceGeo = new THREE.PlaneGeometry(0.64, 0.16);
  const mirrorSphereGeo = new THREE.SphereGeometry(0.11, 10, 8);
  const sideSkirtGeo = new THREE.BoxGeometry(0.14, 0.09, 1.65);

  const finShape = new THREE.Shape();
  finShape.moveTo(-0.14, 0.0);
  finShape.lineTo(0.14, 0.0);
  finShape.lineTo(0.14, 0.18);
  finShape.lineTo(-0.1, 0.08);
  finShape.closePath();
  const diffFinGeo = smoothCreaseNormals(extrudeCarProfile(finShape, 0.018, 0.004), 38);

  const addPlate = (grp, y, z, scale = 1.0) => {
    const plinth = new THREE.Mesh(platePlinthGeo, pUnderMat);
    plinth.position.set(0, y, z);
    plinth.scale.set(scale, scale, 1);
    const face = new THREE.Mesh(plateFaceGeo, ukPlateMat);
    face.position.set(0, y, z + 0.018);
    face.scale.set(scale, scale, 1);
    grp.add(plinth, face);
  };

  const addExhaustTip = (grp, x, y, z, sx = 1, sy = 1, sz = 1) => {
    const tip = new THREE.Mesh(exhaustGeo, pExhaustMat);
    tip.position.set(x, y, z);
    tip.scale.set(sx, sy, sz);
    const soot = new THREE.Mesh(exhaustInnerGeo, pUnderMat);
    soot.position.set(x, y, z + 0.025 * sz);
    soot.scale.set(sx, sy, 1);
    grp.add(tip, soot);
  };

  const addSideMirrors = (grp, xAbs, y, z) => {
    [-xAbs, xAbs].forEach((mx) => {
      const pod = new THREE.Mesh(mirrorSphereGeo, pTrimMat);
      pod.scale.set(1.35, 0.58, 0.92);
      pod.position.set(mx, y, z);
      grp.add(pod);
    });
  };

  const addSplitterAndSkirts = (grp, splitterW, splitterY, splitterZ, splitterD = 0.42, skirtX = 0.94, skirtY = 0.23) => {
    const splitter = new THREE.Mesh(new THREE.BoxGeometry(splitterW, 0.068, splitterD), pTrimMat);
    splitter.position.set(0, splitterY, splitterZ);
    grp.add(splitter);
    [-skirtX, skirtX].forEach((sx) => {
      const skirt = new THREE.Mesh(sideSkirtGeo, pTrimMat);
      skirt.position.set(sx, skirtY, 0);
      grp.add(skirt);
    });
  };

  const makeStations = (spans, endZ) => {
    const out = [];
    for (let s = 0; s < spans.length; s += 1) {
      const [a, b, n] = spans[s];
      for (let i = 0; i < n; i += 1) out.push(a + (b - a) * (i / n));
    }
    out.push(endZ);
    return out;
  };

  const buildLoftedBodyGeo = (zStations, profileAt, frontCapY, rearCapY, creaseDeg = null) => {
    const rings = zStations.map(profileAt);
    const R = rings[0].length;
    const positions = [];
    const indices = [];

    for (let i = 0; i < rings.length; i += 1) {
      for (let j = 0; j < R; j += 1) positions.push(rings[i][j][0], rings[i][j][1], rings[i][j][2]);
    }
    for (let i = 0; i < rings.length - 1; i += 1) {
      for (let j = 0; j < R - 1; j += 1) {
        const a = i * R + j;
        const b = a + 1;
        const d = a + R;
        const c = d + 1;
        indices.push(a, d, c, a, c, b);
      }
    }

    const addCap = (ring, midY, zVal, flip) => {
      const base = positions.length / 3;
      positions.push(0, midY, zVal);
      for (let j = 0; j < R; j += 1) positions.push(ring[j][0], ring[j][1], ring[j][2]);
      for (let j = 0; j < R; j += 1) {
        const jn = (j + 1) % R;
        if (flip) indices.push(base, base + 1 + jn, base + 1 + j);
        else indices.push(base, base + 1 + j, base + 1 + jn);
      }
    };
    addCap(rings[0], frontCapY, zStations[0], false);
    addCap(rings[rings.length - 1], rearCapY, zStations[zStations.length - 1], true);

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.setIndex(indices);
    if (creaseDeg !== null) return smoothCreaseNormals(geo, creaseDeg);
    geo.computeVertexNormals();
    return geo;
  };

  const makeRing = (z, halfW, deckY, centerY, sillY, deckFrac, flankRows, intakeMask) => {
    const span = Math.max(0.05, deckY - sillY);
    const ptsR = [];
    for (let k = 0; k < deckFrac.length; k += 1) {
      const f = deckFrac[k];
      const y =
        centerY +
        (deckY - centerY) * (f * f * 0.65 + f * 0.35) -
        0.018 * Math.pow(Math.max(0, f - 0.62) / 0.28, 2);
      ptsR.push([halfW * f, y]);
    }
    for (let k = 0; k < flankRows.length; k += 1) {
      const [xf, yf, scoop] = flankRows[k];
      ptsR.push([halfW * xf + scoop * intakeMask, sillY + span * yf]);
    }
    const ring = [];
    for (let i = ptsR.length - 1; i >= 1; i -= 1) ring.push([-ptsR[i][0], ptsR[i][1], z]);
    for (let i = 0; i < ptsR.length; i += 1) ring.push([ptsR[i][0], ptsR[i][1], z]);
    return ring;
  };

  const archSill = (z, baseSill, fStart, fRise, rStart, rRise, zMin, zMax) => {
    let sillY = baseSill;
    const dF = Math.abs(z + 1.3);
    if (dF < 0.435) sillY = Math.max(sillY, 0.39 + Math.sqrt(Math.max(0, 0.435 * 0.435 - dF * dF)) * 0.95);
    const dR = Math.abs(z - 1.28);
    if (dR < 0.445) sillY = Math.max(sillY, 0.39 + Math.sqrt(Math.max(0, 0.445 * 0.445 - dR * dR)) * 0.95);
    if (z < fStart) sillY = Math.max(sillY, baseSill + fRise * smoothstep(fStart, zMin, z));
    if (z > rStart) sillY = Math.max(sillY, baseSill + 0.03 + rRise * smoothstep(rStart, zMax, z));
    return sillY;
  };

  const makeWingBladeGeo = (width, chord, thickness, archDrop, bevel = 0.01) => {
    const hc = chord * 0.5;
    const foil = new THREE.Shape();
    foil.moveTo(-hc, 0);
    foil.quadraticCurveTo(0, thickness, hc, thickness * 0.36);
    foil.lineTo(hc, -thickness * 0.25);
    foil.quadraticCurveTo(0, -thickness * 0.12, -hc, -thickness * 0.42);
    foil.closePath();
    const g = new THREE.ExtrudeGeometry(foil, {
      depth: width,
      bevelEnabled: true,
      bevelThickness: bevel,
      bevelSize: bevel * 0.5,
      bevelSegments: 2,
      curveSegments: 12,
    });
    g.translate(0, 0, -width * 0.5);
    g.rotateY(Math.PI / 2);
    if (archDrop !== 0) {
      const wp = g.attributes.position;
      const hw = width * 0.5;
      for (let i = 0; i < wp.count; i += 1) {
        const wx = wp.getX(i);
        wp.setY(i, wp.getY(i) - archDrop * Math.pow(wx / hw, 2));
      }
    }
    return smoothCreaseNormals(g, 42);
  };

  // MODEL 1: M4 GT-R COUPE
  const buildM4Model = () => {
    const g = new THREE.Group();
    const zS = makeStations([[-2.12, -1.78, 5], [-1.78, -0.82, 16], [-0.82, 0.8, 14], [0.8, 1.76, 16], [1.76, 2.1, 7]], 2.1);
    const bodyGeo = buildLoftedBodyGeo(zS, (z) => {
      const noseTaper = smoothstep(-2.12, -1.62, z);
      const tailTaper = 1 - 0.07 * Math.pow(smoothstep(1.62, 2.1, z), 1.6);
      const fFlare = 0.095 * Math.exp(-Math.pow((z + 1.3) / 0.56, 2));
      const rFlare = 0.145 * Math.exp(-Math.pow((z - 1.28) / 0.62, 2));
      const waistTuck = -0.055 * Math.exp(-Math.pow((z + 0.04) / 0.58, 2));
      const halfW = (0.77 + 0.19 * noseTaper + fFlare + rFlare + waistTuck) * tailTaper;

      let deckY;
      if (z < -1.3) deckY = 0.44 + 0.44 * Math.pow(smoothstep(-2.12, -1.3, z), 0.58);
      else if (z < -0.55) {
        const u = smoothstep(-1.3, -0.55, z);
        deckY = 0.88 - 0.035 * Math.sin(u * Math.PI) - 0.005 * u;
      } else if (z < 1.28) deckY = 0.875 + 0.085 * Math.pow(smoothstep(-0.55, 1.28, z), 0.9);
      else {
        const u = smoothstep(1.28, 2.1, z);
        deckY = 0.96 - 0.07 * u + 0.03 * Math.pow(smoothstep(1.72, 2.1, z), 2.0);
      }
      const centerY = deckY - 0.075 * Math.exp(-Math.pow((z + 1.48) / 0.55, 2)) - 0.02 * Math.exp(-Math.pow((z - 1.42) / 0.6, 2));
      const sillY = archSill(z, 0.23, -1.85, 0.07, 1.85, 0.14, -2.12, 2.1);
      const intakeMask = smoothstep(-0.62, -0.15, z) * (1 - smoothstep(0.32, 0.85, z));
      return makeRing(z, halfW, deckY, centerY, sillY, [0, 0.28, 0.56, 0.78, 0.9], [
        [0.975, 0.91, -0.005], [1.0, 0.72, -0.015], [0.992, 0.48, -0.075], [0.968, 0.24, -0.065], [0.935, 0.04, -0.015], [0.865, 0.0, 0.0],
      ], intakeMask);
    }, 0.36, 0.65, null);
    g.add(new THREE.Mesh(bodyGeo, pPaintMat));

    const glassShape = new THREE.Shape();
    glassShape.moveTo(0.86, 0.76);
    glassShape.lineTo(0.24, 1.17);
    glassShape.quadraticCurveTo(-0.24, 1.24, -0.78, 1.14);
    glassShape.quadraticCurveTo(-1.46, 0.96, -1.78, 0.83);
    glassShape.lineTo(-1.78, 0.75);
    glassShape.closePath();
    g.add(new THREE.Mesh(sculptBodyGeometry(extrudeCarProfile(glassShape, 1.18, 0.11), {
      halfW: 0.72, yShoulder: 0.78, yTop: 1.24, tumblehome: 0.25, edgeDrop: 0.04, haunchAmt: 0, taperZ: 1.4, taperAmt: 0.08,
    }), pGlassMat));

    [-0.56, 0.56].forEach((bx) => {
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(bx * 1.15, 0.78, -0.82),
        new THREE.Vector3(bx * 0.96, 1.16, -0.22),
        new THREE.Vector3(bx * 0.98, 1.15, 0.66),
        new THREE.Vector3(bx * 1.22, 0.88, 1.72),
      ]);
      g.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 18, 0.042, 8, false), pPaintMat));
    });
    addSideMirrors(g, 0.96, 0.94, -0.52);
    addSplitterAndSkirts(g, 2.0, 0.23, -2.02);

    const bezel = new THREE.Mesh(new THREE.BoxGeometry(1.66, 0.21, 0.05), pUnderMat);
    bezel.position.set(0, 0.74, 2.095);
    g.add(bezel);
    const bridge = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.56, 0.75, 2.126),
      new THREE.Vector3(0, 0.75, 2.132),
      new THREE.Vector3(0.56, 0.75, 2.126),
    ]);
    g.add(new THREE.Mesh(new THREE.TubeGeometry(bridge, 16, 0.013, 8, false), pTailBridgeMat));
    [-1, 1].forEach((side) => {
      const cHook = new THREE.CatmullRomCurve3([
        new THREE.Vector3(side * 0.56, 0.785, 2.122),
        new THREE.Vector3(side * 0.79, 0.785, 2.105),
        new THREE.Vector3(side * 0.85, 0.735, 2.075),
        new THREE.Vector3(side * 0.79, 0.68, 2.105),
        new THREE.Vector3(side * 0.56, 0.68, 2.122),
      ]);
      g.add(new THREE.Mesh(new THREE.TubeGeometry(cHook, 20, 0.018, 8, false), pTailMat));
      const halo = new THREE.Mesh(tailHaloGeo, tailHaloMat);
      halo.position.set(side * 0.68, 0.73, 2.17);
      g.add(halo);
    });
    const smoked = new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.17, 0.018), pSmokedLensMat);
    smoked.position.set(0, 0.735, 2.136);
    const highBrake = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.035, 0.05), pHighBrakeMat);
    highBrake.position.set(0, 1.15, 0.78);
    g.add(smoked, highBrake);

    const diff = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.18, 0.3), pUnderMat);
    diff.position.set(0, 0.33, 1.98);
    diff.rotation.x = -0.22;
    g.add(diff);
    [-0.36, -0.2, -0.06, 0.06, 0.2, 0.36].forEach((dx) => {
      const fin = new THREE.Mesh(diffFinGeo, pTrimMat);
      fin.position.set(dx, 0.25, 2.02);
      fin.rotation.y = dx * 0.18;
      g.add(fin);
    });
    const rain = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.11, 0.025), pHighBrakeMat);
    rain.position.set(0, 0.34, 2.135);
    g.add(rain);
    [[-0.64, 2.03], [-0.47, 2.07], [0.47, 2.07], [0.64, 2.03]].forEach(([ex, ez]) => addExhaustTip(g, ex, 0.33, ez));
    addPlate(g, 0.54, 2.118);

    const wingBlade = new THREE.Mesh(makeWingBladeGeo(1.84, 0.28, 0.032, 0.036), pTrimMat);
    wingBlade.position.set(0, 1.09, 1.9);
    wingBlade.rotation.x = 0.12;
    g.add(wingBlade);
    const epShape = new THREE.Shape();
    epShape.moveTo(-0.18, -0.055); epShape.lineTo(0.16, -0.072); epShape.lineTo(0.14, 0.068);
    epShape.quadraticCurveTo(0.0, 0.072, -0.15, 0.048); epShape.closePath();
    const epGeo = smoothCreaseNormals(extrudeCarProfile(epShape, 0.016, 0.004), 38);
    [-0.93, 0.93].forEach((ex) => {
      const ep = new THREE.Mesh(epGeo, pTrimMat);
      ep.position.set(ex, 1.06, 1.9);
      g.add(ep);
    });
    [-0.46, 0.46].forEach((sx) => {
      const pylon = new THREE.CatmullRomCurve3([
        new THREE.Vector3(sx, 0.89, 1.72),
        new THREE.Vector3(sx, 1.06, 1.78),
        new THREE.Vector3(sx, 1.15, 1.88),
        new THREE.Vector3(sx, 1.09, 1.94),
      ]);
      g.add(new THREE.Mesh(new THREE.TubeGeometry(pylon, 14, 0.022, 8, false), pTrimMat));
    });

    [-1, 1].forEach((side) => {
      const pod = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.1, 0.06), pUnderMat);
      pod.position.set(side * 0.64, 0.54, -2.01);
      pod.rotation.set(0.32, -side * 0.16, 0);
      const blade = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.05, 0.03), pHeadMat);
      blade.position.set(side * 0.64, 0.545, -2.035);
      blade.rotation.set(0.32, -side * 0.16, 0);
      g.add(pod, blade);
    });
    return g;
  };

  // MODEL 2: 911 GT3 RS
  const buildGT3RSModel = () => {
    const g = new THREE.Group();
    const zS = makeStations([[-2.08, -1.7, 6], [-1.7, -0.78, 16], [-0.78, 0.72, 14], [0.72, 1.7, 16], [1.7, 2.06, 7]], 2.06);
    const bodyGeo = buildLoftedBodyGeo(zS, (z) => {
      const noseTaper = smoothstep(-2.08, -1.55, z);
      const tailTaper = 1 - 0.055 * Math.pow(smoothstep(1.62, 2.06, z), 1.6);
      const fFlare = 0.105 * Math.exp(-Math.pow((z + 1.3) / 0.54, 2));
      const rFlare = 0.168 * Math.exp(-Math.pow((z - 1.28) / 0.64, 2));
      const waistTuck = -0.068 * Math.exp(-Math.pow((z + 0.08) / 0.56, 2));
      const halfW = (0.76 + 0.2 * noseTaper + fFlare + rFlare + waistTuck) * tailTaper;

      let deckY;
      if (z < -1.28) deckY = 0.42 + 0.47 * Math.pow(smoothstep(-2.08, -1.28, z), 0.52);
      else if (z < -0.52) deckY = 0.89 - 0.03 * smoothstep(-1.28, -0.52, z);
      else if (z < 1.24) deckY = 0.86 + 0.095 * Math.pow(smoothstep(-0.52, 1.24, z), 0.85);
      else {
        const u = smoothstep(1.24, 2.06, z);
        deckY = 0.955 - 0.115 * u + 0.055 * Math.pow(smoothstep(1.74, 2.06, z), 2.1);
      }
      const frunkDip = 0.135 * Math.exp(-Math.pow((z + 1.48) / 0.52, 2));
      const centerY = deckY - frunkDip - 0.025 * Math.exp(-Math.pow((z - 1.38) / 0.52, 2));
      const sillY = archSill(z, 0.22, -1.84, 0.08, 1.84, 0.14, -2.08, 2.06);
      const intakeMask = smoothstep(-0.52, 0.05, z) * (1 - smoothstep(0.45, 0.92, z));
      return makeRing(z, halfW, deckY, centerY, sillY, [0, 0.26, 0.54, 0.76, 0.9], [
        [0.978, 0.92, -0.005], [1.0, 0.74, -0.015], [0.99, 0.48, -0.085], [0.962, 0.24, -0.06], [0.93, 0.04, -0.012], [0.86, 0.0, 0.0],
      ], intakeMask);
    }, 0.35, 0.62, null);
    g.add(new THREE.Mesh(bodyGeo, pPaintMat));

    const glassShape = new THREE.Shape();
    glassShape.moveTo(0.84, 0.78);
    glassShape.lineTo(0.18, 1.22);
    glassShape.quadraticCurveTo(-0.32, 1.28, -0.92, 1.12);
    glassShape.quadraticCurveTo(-1.42, 0.97, -1.72, 0.85);
    glassShape.lineTo(-1.72, 0.74);
    glassShape.closePath();
    g.add(new THREE.Mesh(sculptBodyGeometry(extrudeCarProfile(glassShape, 1.16, 0.11), {
      halfW: 0.7, yShoulder: 0.78, yTop: 1.28, tumblehome: 0.27, edgeDrop: 0.04, haunchAmt: 0, taperZ: 1.38, taperAmt: 0.09,
    }), pGlassMat));

    [-0.53, 0.53].forEach((bx) => {
      const arch = new THREE.CatmullRomCurve3([
        new THREE.Vector3(bx * 1.16, 0.79, -0.82),
        new THREE.Vector3(bx * 0.92, 1.2, -0.14),
        new THREE.Vector3(bx * 0.94, 1.13, 0.68),
        new THREE.Vector3(bx * 1.18, 0.86, 1.66),
      ]);
      g.add(new THREE.Mesh(new THREE.TubeGeometry(arch, 20, 0.042, 8, false), pPaintMat));
    });
    [-0.26, 0.26].forEach((nx) => {
      const nostril = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.025, 0.26), pUnderMat);
      nostril.position.set(nx, 0.61, -1.66);
      nostril.rotation.x = 0.42;
      g.add(nostril);
    });
    const engineGrille = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.028, 0.36), pUnderMat);
    engineGrille.position.set(0, 0.89, 1.62);
    engineGrille.rotation.x = -0.14;
    g.add(engineGrille);
    addSideMirrors(g, 0.94, 0.93, -0.5);
    addSplitterAndSkirts(g, 2.04, 0.22, -1.96, 0.46, 0.94, 0.22);

    const bezel = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.11, 0.06), pUnderMat);
    bezel.position.set(0, 0.72, 2.055);
    const barOuter = new THREE.Mesh(new THREE.BoxGeometry(1.74, 0.022, 0.03), pTailMat);
    barOuter.position.set(0, 0.725, 2.088);
    const barCore = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.014, 0.032), pTailBridgeMat);
    barCore.position.set(0, 0.725, 2.092);
    const smoked = new THREE.Mesh(new THREE.BoxGeometry(1.76, 0.075, 0.016), pSmokedLensMat);
    smoked.position.set(0, 0.725, 2.104);
    g.add(bezel, barOuter, barCore, smoked);
    [-1, 1].forEach((side) => {
      const wrap = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.028, 0.12), pTailMat);
      wrap.position.set(side * 0.885, 0.725, 2.04);
      wrap.rotation.y = side * 0.3;
      const halo = new THREE.Mesh(tailHaloGeo, tailHaloMat);
      halo.position.set(side * 0.66, 0.725, 2.14);
      g.add(wrap, halo);
    });
    [-0.06, 0, 0.06].forEach((lx) => {
      const slat = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.08, 0.025), pHighBrakeMat);
      slat.position.set(lx, 0.94, 1.66);
      slat.rotation.x = -0.35;
      g.add(slat);
    });

    const diff = new THREE.Mesh(new THREE.BoxGeometry(1.66, 0.17, 0.28), pUnderMat);
    diff.position.set(0, 0.32, 1.94);
    diff.rotation.x = -0.2;
    const tipBox = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.16, 0.12), pUnderMat);
    tipBox.position.set(0, 0.34, 2.02);
    g.add(diff, tipBox);
    [-0.64, -0.46, 0.46, 0.64].forEach((dx) => {
      const fin = new THREE.Mesh(diffFinGeo, pTrimMat);
      fin.position.set(dx, 0.25, 1.98);
      fin.rotation.y = dx * 0.16;
      g.add(fin);
    });
    [-0.125, 0.125].forEach((ex) => addExhaustTip(g, ex, 0.34, 2.05, 1.12, 1.12, 1.05));
    addPlate(g, 0.52, 2.075, 0.96);

    const mainBlade = new THREE.Mesh(makeWingBladeGeo(2.02, 0.26, 0.036, 0.024), pTrimMat);
    mainBlade.position.set(0, 1.29, 1.94);
    mainBlade.rotation.x = 0.1;
    const drsFlap = new THREE.Mesh(makeWingBladeGeo(1.98, 0.12, 0.022, 0.024, 0.006), pTrimMat);
    drsFlap.position.set(0, 1.355, 2.04);
    drsFlap.rotation.x = 0.26;
    g.add(mainBlade, drsFlap);
    const rsEpShape = new THREE.Shape();
    rsEpShape.moveTo(-0.22, -0.11); rsEpShape.lineTo(0.2, -0.12); rsEpShape.lineTo(0.2, 0.14);
    rsEpShape.quadraticCurveTo(0.02, 0.14, -0.18, 0.08); rsEpShape.closePath();
    const rsEpGeo = smoothCreaseNormals(extrudeCarProfile(rsEpShape, 0.018, 0.004), 38);
    [-1.02, 1.02].forEach((ex) => {
      const ep = new THREE.Mesh(rsEpGeo, pTrimMat);
      ep.position.set(ex, 1.28, 1.96);
      g.add(ep);
    });
    [-0.4, 0.4].forEach((sx) => {
      const pylon = new THREE.CatmullRomCurve3([
        new THREE.Vector3(sx, 0.87, 1.66),
        new THREE.Vector3(sx, 1.18, 1.72),
        new THREE.Vector3(sx, 1.36, 1.85),
        new THREE.Vector3(sx, 1.31, 1.96),
      ]);
      g.add(new THREE.Mesh(new THREE.TubeGeometry(pylon, 16, 0.026, 8, false), pTrimMat));
    });

    const ringGeo = new THREE.TorusGeometry(0.11, 0.016, 10, 24);
    const coreGeo = new THREE.CircleGeometry(0.078, 18);
    const bezelGeo = new THREE.CylinderGeometry(0.128, 0.132, 0.08, 20);
    bezelGeo.rotateX(Math.PI / 2);
    [-1, 1].forEach((side) => {
      const hlGrp = new THREE.Group();
      const housing = new THREE.Mesh(bezelGeo, pUnderMat);
      const ring = new THREE.Mesh(ringGeo, pHeadMat);
      ring.position.z = -0.042;
      const lens = new THREE.Mesh(coreGeo, pHeadMat);
      lens.rotation.y = Math.PI;
      lens.position.z = -0.036;
      hlGrp.add(housing, ring, lens);
      hlGrp.scale.set(0.95, 1.12, 1.0);
      hlGrp.position.set(side * 0.69, 0.665, -1.78);
      hlGrp.rotation.set(0.42, -side * 0.18, 0);
      g.add(hlGrp);
    });
    return g;
  };

  // MODEL 3: HURACÁN SVJ
  const buildSVJModel = () => {
    const g = new THREE.Group();
    const zS = makeStations([[-2.18, -1.78, 5], [-1.78, -0.82, 14], [-0.82, 0.78, 12], [0.78, 1.72, 14], [1.72, 2.08, 6]], 2.08);
    const bodyGeo = buildLoftedBodyGeo(zS, (z) => {
      const noseTaper = smoothstep(-2.18, -1.6, z);
      const tailTaper = 1 - 0.04 * Math.pow(smoothstep(1.68, 2.08, z), 1.4);
      const fFlare = 0.095 * Math.exp(-Math.pow((z + 1.3) / 0.56, 2));
      const rFlare = 0.155 * Math.exp(-Math.pow((z - 1.28) / 0.64, 2));
      const waistTuck = -0.042 * Math.exp(-Math.pow((z + 0.05) / 0.52, 2));
      const halfW = (0.78 + 0.2 * noseTaper + fFlare + rFlare + waistTuck) * tailTaper;

      let deckY;
      if (z < -1.28) deckY = 0.29 + 0.47 * Math.pow(smoothstep(-2.18, -1.28, z), 0.72);
      else if (z < -0.58) deckY = 0.76 + 0.04 * smoothstep(-1.28, -0.58, z);
      else if (z < 1.32) deckY = 0.8 + 0.085 * smoothstep(-0.58, 1.32, z);
      else deckY = 0.885 - 0.075 * smoothstep(1.32, 2.08, z);

      const centerY = deckY - 0.05 * Math.exp(-Math.pow((z + 1.56) / 0.5, 2));
      const sillY = archSill(z, 0.21, -1.86, 0.04, 1.84, 0.1, -2.18, 2.08);
      const intakeMask = smoothstep(-0.48, 0.08, z) * (1 - smoothstep(0.55, 0.94, z));
      return makeRing(z, halfW, deckY, centerY, sillY, [0, 0.34, 0.64, 0.82, 0.92], [
        [0.985, 0.9, -0.01], [1.0, 0.68, -0.04], [0.985, 0.44, -0.105], [0.96, 0.2, -0.075], [0.92, 0.03, -0.01], [0.85, 0.0, 0.0],
      ], intakeMask);
    }, 0.28, 0.56, 30);
    g.add(new THREE.Mesh(bodyGeo, pPaintMat));

    const glassShape = new THREE.Shape();
    glassShape.moveTo(1.26, 0.68);
    glassShape.lineTo(0.28, 1.11);
    glassShape.lineTo(-0.36, 1.1);
    glassShape.lineTo(-0.92, 0.85);
    glassShape.lineTo(-0.92, 0.72);
    glassShape.closePath();
    g.add(new THREE.Mesh(sculptBodyGeometry(extrudeCarProfile(glassShape, 1.24, 0.08), {
      halfW: 0.72, yShoulder: 0.72, yTop: 1.12, tumblehome: 0.26, edgeDrop: 0.025, haunchAmt: 0, taperZ: 1.35, taperAmt: 0.08, creaseDeg: 32,
    }), pGlassMat));

    [-0.56, 0.56].forEach((bx) => {
      const fin = new THREE.CatmullRomCurve3([
        new THREE.Vector3(bx * 1.14, 0.72, -1.04),
        new THREE.Vector3(bx * 0.94, 1.1, -0.24),
        new THREE.Vector3(bx * 0.96, 1.07, 0.44),
        new THREE.Vector3(bx * 1.18, 0.83, 1.72),
      ]);
      g.add(new THREE.Mesh(new THREE.TubeGeometry(fin, 14, 0.044, 6, false), pPaintMat));
    });
    for (let i = 0; i < 6; i += 1) {
      const t = i / 5;
      const louver = new THREE.Mesh(new THREE.BoxGeometry(0.92 - t * 0.08, 0.022, 0.115), pTrimMat);
      louver.position.set(0, 1.01 - t * 0.145, 0.62 + t * 0.86);
      louver.rotation.x = 0.12;
      g.add(louver);
    }
    addSideMirrors(g, 0.98, 0.86, -0.56);
    addSplitterAndSkirts(g, 2.04, 0.2, -2.08, 0.44, 0.96, 0.21);

    const bezel = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.24, 0.06), pUnderMat);
    bezel.position.set(0, 0.68, 2.06);
    g.add(bezel);
    [-1, 1].forEach((side) => {
      const pod = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.15, 0.04), pUnderMat);
      pod.position.set(side * 0.64, 0.69, 2.068);
      g.add(pod);
      const yParts = [
        [side * 0.44, 0.69, 2.095, side * 0.64, 0.69, 2.093],
        [side * 0.64, 0.69, 2.093, side * 0.84, 0.745, 2.078],
        [side * 0.64, 0.69, 2.093, side * 0.84, 0.635, 2.078],
      ];
      yParts.forEach(([x0, y0, z0, x1, y1, z1]) => {
        const seg = new THREE.CatmullRomCurve3([new THREE.Vector3(x0, y0, z0), new THREE.Vector3(x1, y1, z1)]);
        g.add(new THREE.Mesh(new THREE.TubeGeometry(seg, 6, 0.015, 6, false), pTailMat));
      });
      const accent = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.014, 0.022), pTailBridgeMat);
      accent.position.set(side * 0.52, 0.69, 2.092);
      const halo = new THREE.Mesh(tailHaloGeo, tailHaloMat);
      halo.position.set(side * 0.68, 0.69, 2.15);
      g.add(accent, halo);
    });
    const highBrake = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.026, 0.04), pHighBrakeMat);
    highBrake.position.set(0, 1.075, 0.52);
    g.add(highBrake);

    const exSurround = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.2, 0.08), pUnderMat);
    exSurround.position.set(0, 0.61, 2.055);
    g.add(exSurround);
    [-0.21, 0.21].forEach((ex) => addExhaustTip(g, ex, 0.61, 2.085, 1.22, 1.22, 1.12));
    addPlate(g, 0.43, 2.085, 0.86);

    const diff = new THREE.Mesh(new THREE.BoxGeometry(1.74, 0.16, 0.32), pUnderMat);
    diff.position.set(0, 0.27, 1.98);
    diff.rotation.x = -0.24;
    g.add(diff);
    [-0.64, -0.42, -0.18, 0.18, 0.42, 0.64].forEach((dx) => {
      const fin = new THREE.Mesh(diffFinGeo, pTrimMat);
      fin.position.set(dx, 0.22, 2.02);
      fin.rotation.y = dx * 0.18;
      g.add(fin);
    });
    const rain = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.1, 0.024), pHighBrakeMat);
    rain.position.set(0, 0.28, 2.125);
    g.add(rain);

    const wingBlade = new THREE.Mesh(makeWingBladeGeo(1.92, 0.26, 0.028, 0.018), pTrimMat);
    wingBlade.position.set(0, 0.99, 1.96);
    wingBlade.rotation.x = 0.09;
    g.add(wingBlade);
    const svjEpShape = new THREE.Shape();
    svjEpShape.moveTo(-0.2, -0.05); svjEpShape.lineTo(0.18, -0.06); svjEpShape.lineTo(0.14, 0.09); svjEpShape.lineTo(-0.14, 0.06); svjEpShape.closePath();
    const svjEpGeo = smoothCreaseNormals(extrudeCarProfile(svjEpShape, 0.018, 0.004), 32);
    [-0.97, 0.97].forEach((ex) => {
      const ep = new THREE.Mesh(svjEpGeo, pTrimMat);
      ep.position.set(ex, 0.99, 1.96);
      g.add(ep);
    });
    [-0.34, 0.34].forEach((sx) => {
      const pylon = new THREE.CatmullRomCurve3([
        new THREE.Vector3(sx, 0.8, 1.76),
        new THREE.Vector3(sx * 0.96, 0.91, 1.88),
        new THREE.Vector3(sx * 0.92, 0.99, 1.94),
      ]);
      g.add(new THREE.Mesh(new THREE.TubeGeometry(pylon, 8, 0.026, 6, false), pTrimMat));
    });

    [-1, 1].forEach((side) => {
      const pod = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.075, 0.12), pUnderMat);
      pod.position.set(side * 0.63, 0.455, -1.91);
      pod.rotation.set(0.36, -side * 0.22, -side * 0.06);
      const yStem = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.024, 0.03), pHeadMat);
      yStem.position.set(side * 0.62, 0.465, -1.965);
      yStem.rotation.set(0.36, -side * 0.22, -side * 0.06);
      const yFork = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.02, 0.028), pHeadMat);
      yFork.position.set(side * 0.77, 0.482, -1.925);
      yFork.rotation.set(0.36, -side * 0.22, side * 0.48);
      g.add(pod, yStem, yFork);
    });
    return g;
  };

  // MODEL 4: RS6 AVANT CS
  const buildRS6AvantModel = () => {
    const g = new THREE.Group();
    const zS = makeStations([[-2.12, -1.78, 5], [-1.78, -0.82, 16], [-0.82, 0.8, 14], [0.8, 1.76, 16], [1.76, 2.1, 7]], 2.1);
    const bodyGeo = buildLoftedBodyGeo(zS, (z) => {
      const noseTaper = smoothstep(-2.12, -1.66, z);
      const tailTaper = 1 - 0.045 * Math.pow(smoothstep(1.74, 2.1, z), 1.5);
      const fFlare = 0.095 * Math.exp(-Math.pow((z + 1.3) / 0.56, 2));
      const rFlare = 0.125 * Math.exp(-Math.pow((z - 1.28) / 0.62, 2));
      const waistTuck = -0.025 * Math.exp(-Math.pow((z + 0.04) / 0.62, 2));
      const halfW = (0.78 + 0.2 * noseTaper + fFlare + rFlare + waistTuck) * tailTaper;

      let deckY;
      if (z < -1.28) deckY = 0.5 + 0.41 * Math.pow(smoothstep(-2.12, -1.28, z), 0.48);
      else if (z < -0.52) deckY = 0.91 - 0.01 * smoothstep(-1.28, -0.52, z);
      else deckY = 0.9 + 0.09 * smoothstep(-0.52, 2.1, z);

      const centerY = deckY - 0.045 * Math.exp(-Math.pow((z + 1.54) / 0.52, 2));
      const sillY = archSill(z, 0.24, -1.86, 0.06, 1.88, 0.11, -2.12, 2.1);
      const intakeMask = smoothstep(-0.68, -0.2, z) * (1 - smoothstep(0.32, 0.85, z));
      return makeRing(z, halfW, deckY, centerY, sillY, [0, 0.28, 0.56, 0.78, 0.91], [
        [0.985, 0.92, -0.005], [1.0, 0.72, -0.012], [0.992, 0.48, -0.045], [0.972, 0.24, -0.035], [0.94, 0.04, -0.01], [0.87, 0.0, 0.0],
      ], intakeMask);
    }, 0.41, 0.68, 42);
    g.add(new THREE.Mesh(bodyGeo, pPaintMat));

    const glassShape = new THREE.Shape();
    glassShape.moveTo(0.82, 0.86);
    glassShape.lineTo(0.18, 1.32);
    glassShape.lineTo(-1.68, 1.31);
    glassShape.lineTo(-2.04, 0.96);
    glassShape.lineTo(-2.04, 0.82);
    glassShape.closePath();
    g.add(new THREE.Mesh(sculptBodyGeometry(extrudeCarProfile(glassShape, 1.32, 0.1), {
      halfW: 0.76, yShoulder: 0.86, yTop: 1.35, tumblehome: 0.19, edgeDrop: 0.03, haunchAmt: 0, taperZ: 1.85, taperAmt: 0.06, creaseDeg: 40,
    }), pGlassMat));

    const roofCap = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.055, 1.94), pPaintMat);
    roofCap.position.set(0, 1.345, 0.74);
    g.add(roofCap);
    [-0.56, 0.56].forEach((rx) => {
      const aToD = new THREE.CatmullRomCurve3([
        new THREE.Vector3(rx * 1.18, 0.88, -0.82),
        new THREE.Vector3(rx * 1.0, 1.34, -0.18),
        new THREE.Vector3(rx * 1.0, 1.33, 1.66),
        new THREE.Vector3(rx * 1.24, 0.97, 2.02),
      ]);
      g.add(new THREE.Mesh(new THREE.TubeGeometry(aToD, 18, 0.045, 8, false), pPaintMat));

      const rail = new THREE.CatmullRomCurve3([
        new THREE.Vector3(rx * 0.88, 1.365, -0.16),
        new THREE.Vector3(rx * 0.88, 1.4, 0.02),
        new THREE.Vector3(rx * 0.88, 1.395, 1.46),
        new THREE.Vector3(rx * 0.88, 1.36, 1.58),
      ]);
      g.add(new THREE.Mesh(new THREE.TubeGeometry(rail, 14, 0.018, 6, false), pTrimMat));
    });
    const sharkFin = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.08, 0.16), pTrimMat);
    sharkFin.position.set(0, 1.4, 1.24);
    sharkFin.rotation.x = 0.25;
    g.add(sharkFin);

    const lipSpoiler = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.048, 0.24), pPaintMat);
    lipSpoiler.position.set(0, 1.33, 1.8);
    lipSpoiler.rotation.x = 0.08;
    const lipBrake = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.022, 0.026), pHighBrakeMat);
    lipBrake.position.set(0, 1.315, 1.91);
    g.add(lipSpoiler, lipBrake);

    addSideMirrors(g, 0.98, 0.96, -0.5);
    addSplitterAndSkirts(g, 2.02, 0.24, -2.02, 0.36, 0.96, 0.24);

    const grille = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.34, 0.06), pUnderMat);
    grille.position.set(0, 0.44, -2.105);
    g.add(grille);
    [-1, 1].forEach((side) => {
      const pod = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.095, 0.07), pUnderMat);
      pod.position.set(side * 0.66, 0.61, -2.04);
      pod.rotation.set(0.16, -side * 0.12, 0);
      const drl = new THREE.Mesh(new THREE.BoxGeometry(0.39, 0.036, 0.03), pHeadMat);
      drl.position.set(side * 0.66, 0.62, -2.072);
      drl.rotation.set(0.16, -side * 0.12, 0);
      g.add(pod, drl);
    });

    const bezel = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.16, 0.06), pUnderMat);
    bezel.position.set(0, 0.8, 2.095);
    const barBridge = new THREE.Mesh(new THREE.BoxGeometry(1.68, 0.018, 0.025), pTailBridgeMat);
    barBridge.position.set(0, 0.8, 2.126);
    const smoked = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.145, 0.016), pSmokedLensMat);
    smoked.position.set(0, 0.8, 2.142);
    g.add(bezel, barBridge, smoked);
    [-1, 1].forEach((side) => {
      [0.46, 0.56, 0.66, 0.76, 0.86].forEach((ox) => {
        const seg = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.102, 0.024), pTailMat);
        seg.position.set(side * ox, 0.8, 2.13);
        g.add(seg);
      });
      const upBar = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.016, 0.022), pTailMat);
      upBar.position.set(side * 0.66, 0.855, 2.128);
      const loBar = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.016, 0.022), pTailMat);
      loBar.position.set(side * 0.66, 0.745, 2.128);
      const halo = new THREE.Mesh(tailHaloGeo, tailHaloMat);
      halo.position.set(side * 0.68, 0.8, 2.17);
      g.add(upBar, loBar, halo);
    });

    const diff = new THREE.Mesh(new THREE.BoxGeometry(1.64, 0.16, 0.24), pUnderMat);
    diff.position.set(0, 0.33, 2.0);
    diff.rotation.x = -0.18;
    g.add(diff);
    [-0.3, -0.1, 0.1, 0.3].forEach((dx) => {
      const fin = new THREE.Mesh(diffFinGeo, pTrimMat);
      fin.position.set(dx, 0.26, 2.04);
      fin.scale.set(1, 0.78, 1);
      g.add(fin);
    });
    [-0.62, 0.62].forEach((ex) => addExhaustTip(g, ex, 0.34, 2.08, 1.72, 1.05, 1.1));
    addPlate(g, 0.58, 2.118);
    return g;
  };

  // Pre-build ALL 4 chassis once at startup for zero-lag showroom switching!
  const carModelGroups = {
    m4: buildM4Model(),
    gt3: buildGT3RSModel(),
    svj: buildSVJModel(),
    rs6: buildRS6AvantModel(),
  };
  Object.keys(carModelGroups).forEach((key) => {
    carModelGroups[key].visible = key === selectedModel;
    playerBody.add(carModelGroups[key]);
  });

  // 4 Recessed 10-Spoke Y-Split Concave Forged Alloy Wheels + Drilled Rotors + 6-Piston Metallic Calipers
  const makeCaliperGeo = () => {
    const sh = new THREE.Shape();
    sh.absarc(0, 0, 0.232, -0.46, 0.46, false);
    sh.absarc(0, 0, 0.148, 0.46, -0.46, true);
    sh.closePath();
    const g = new THREE.ExtrudeGeometry(sh, {
      depth: 0.072,
      bevelEnabled: true,
      bevelThickness: 0.012,
      bevelSize: 0.01,
      bevelSegments: 2,
      curveSegments: 14,
    });
    g.translate(0, 0, -0.036);
    g.rotateY(Math.PI / 2);
    return smoothCreaseNormals(g, 42);
  };

  const frontTireGeo = makeTireGeo(0.39, 0.3);
  const rearTireGeo = makeTireGeo(0.39, 0.33);
  const frontRimGeo = makeRimBarrelGeo(0.272, 0.27);
  const rearRimGeo = makeRimBarrelGeo(0.272, 0.3);
  const lipRingGeo = new THREE.TorusGeometry(0.268, 0.0085, 8, 36);
  lipRingGeo.rotateY(Math.PI / 2);
  const spokeBodyGeo = new THREE.BoxGeometry(0.022, 0.215, 0.02);
  const spokeFaceGeo = new THREE.BoxGeometry(0.008, 0.212, 0.011);
  const rotorDiscGeo = new THREE.CylinderGeometry(0.215, 0.215, 0.026, 28);
  rotorDiscGeo.rotateZ(Math.PI / 2);
  const rotorSideMats = [pRimBarrelMat, pRotorMat, pRotorMat];
  const caliperGeo = makeCaliperGeo();
  const hubRingGeo = new THREE.CylinderGeometry(0.068, 0.072, 0.036, 24);
  hubRingGeo.rotateZ(Math.PI / 2);
  const centerCapGeo = new THREE.CylinderGeometry(0.036, 0.044, 0.048, 18);
  centerCapGeo.rotateZ(Math.PI / 2);

  const pWheels = [];
  [
    [-0.9, 0.39, -1.3, false],
    [0.9, 0.39, -1.3, false],
    [-0.93, 0.39, 1.28, true],
    [0.93, 0.39, 1.28, true],
  ].forEach(([wx, wy, wz, isRear]) => {
    const side = Math.sign(wx);
    const halfW = isRear ? 0.148 : 0.132;
    const wg = new THREE.Group();
    if (!isRear) wg.rotation.order = 'YXZ';
    wg.add(new THREE.Mesh(isRear ? rearTireGeo : frontTireGeo, wheelRubberMat));
    wg.add(new THREE.Mesh(isRear ? rearRimGeo : frontRimGeo, pRimBarrelMat));

    const lip = new THREE.Mesh(lipRingGeo, pRimMat);
    lip.position.x = side * (halfW - 0.008);
    wg.add(lip);

    // 10 Concave Y-Split Forged Spokes (verified geometry math!)
    for (let p = 0; p < 5; p += 1) {
      const baseAng = (p / 5) * Math.PI * 2;
      const spokeGrp = new THREE.Group();
      spokeGrp.rotation.x = -baseAng;
      for (let k = -1; k <= 1; k += 2) {
        const body = new THREE.Mesh(spokeBodyGeo, pRimBarrelMat);
        body.position.set(side * (halfW - 0.056), 0.155, k * 0.036);
        body.rotation.x = k * 0.22;
        body.rotation.z = -side * 0.22;
        const edge = new THREE.Mesh(spokeFaceGeo, pRimMat);
        edge.position.set(side * (halfW - 0.044), 0.155, k * 0.036);
        edge.rotation.x = k * 0.22;
        edge.rotation.z = -side * 0.22;
        spokeGrp.add(body, edge);
      }
      wg.add(spokeGrp);
    }

    const hubRing = new THREE.Mesh(hubRingGeo, pRimMat);
    hubRing.position.x = side * (halfW - 0.088);
    const cap = new THREE.Mesh(centerCapGeo, pCenterNutMat);
    cap.position.x = side * (halfW - 0.08);
    wg.add(hubRing, cap);

    wg.position.set(wx, wy, wz);
    playerBody.add(wg);
    pWheels.push(wg);

    // Fixed cross-drilled rotor + metallic 6-piston Brembo caliper visible through open barrel!
    const rotor = new THREE.Mesh(rotorDiscGeo, rotorSideMats);
    rotor.position.set(wx + side * (halfW - 0.118), wy, wz);
    const cal = new THREE.Mesh(caliperGeo, pCaliperMat);
    cal.position.set(wx + side * (halfW - 0.106), wy, wz);
    cal.rotation.x = isRear ? 0.45 : Math.PI - 0.45;
    playerBody.add(rotor, cal);
  });

  // Quad Exhaust Layered HDR Cyan-White Nitro Afterburner Cones
  const nitroFlameOuterMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color(0.3, 1.9, 2.8),
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    toneMapped: false,
  });
  const nitroFlameCoreMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color(2.4, 2.6, 3.0),
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    toneMapped: false,
  });
  const nitroFlames = [0, 1, 2, 3].map(() => {
    const fg = new THREE.Group();
    const outer = new THREE.Mesh(new THREE.ConeGeometry(0.11, 1.45, 10), nitroFlameOuterMat);
    outer.rotation.x = Math.PI / 2;
    outer.position.z = 0.68;
    const core = new THREE.Mesh(new THREE.ConeGeometry(0.052, 0.88, 8), nitroFlameCoreMat);
    core.rotation.x = Math.PI / 2;
    core.position.z = 0.44;
    fg.add(outer, core);
    fg.userData.baseScale = 1.0;
    playerBody.add(fg);
    return fg;
  });

  // Zero-GC Taillight Crimson Ribbon Trails (Ring Buffer, 26 segments per side!)
  const TRAIL_SEGS = 26;
  const makeTrailRibbon = (xOff) => {
    const posArr = new Float32Array(TRAIL_SEGS * 2 * 3);
    const colArr = new Float32Array(TRAIL_SEGS * 2 * 3);
    const idxArr = [];
    for (let i = 0; i < TRAIL_SEGS - 1; i += 1) {
      const a = i * 2;
      idxArr.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(posArr, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colArr, 3));
    geo.setIndex(idxArr);
    const mat = applyRoadCurve(
      new THREE.MeshBasicMaterial({
        vertexColors: true,
        transparent: true,
        opacity: 0.72,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide,
        toneMapped: false,
      })
    );
    const mesh = new THREE.Mesh(geo, mat);
    mesh.frustumCulled = false;
    scene.add(mesh);
    const ptsX = new Float32Array(TRAIL_SEGS);
    const ptsZ = new Float32Array(TRAIL_SEGS);
    return { xOff, posArr, colArr, geo, ptsX, ptsZ };
  };
  const tailTrails = [makeTrailRibbon(-0.72), makeTrailRibbon(0.72)];

  const resetTrails = (xStart) => {
    for (let t = 0; t < tailTrails.length; t += 1) {
      const tr = tailTrails[t];
      for (let i = 0; i < TRAIL_SEGS; i += 1) {
        tr.ptsX[i] = xStart + tr.xOff;
        tr.ptsZ[i] = 2.12 + i * 0.2;
      }
    }
  };

  let specFlash = 0;
  const applyCarModel = (modelKey, withFlash = true) => {
    const nextKey = CAR_MODELS[modelKey] ? modelKey : 'm4';
    selectedModel = nextKey;
    const m = CAR_MODELS[nextKey];
    setEngineProfile(nextKey);

    Object.keys(carModelGroups).forEach((k) => {
      carModelGroups[k].visible = k === nextKey;
    });

    for (let i = 0; i < nitroFlames.length; i += 1) {
      const cfg = m.flames[i];
      if (cfg) {
        nitroFlames[i].visible = true;
        nitroFlames[i].position.set(cfg[0], cfg[1], cfg[2]);
        nitroFlames[i].userData.baseScale = cfg[3];
      } else {
        nitroFlames[i].visible = false;
      }
    }

    tailTrails[0].xOff = -m.trailAnchor.x;
    tailTrails[1].xOff = m.trailAnchor.x;
    if (withFlash) {
      resetTrails(px);
      specFlash = 1.0;
    }

    if (carSelectorCardEl) carSelectorCardEl.dataset.car = nextKey;
    if (carSpecClassEl) carSpecClassEl.textContent = m.classLabel;
    if (carSpecVmaxEl) carSpecVmaxEl.textContent = m.vmaxLabel;
    if (carStatSpeedEl) carStatSpeedEl.textContent = String(m.stats.speed);
    if (carStatGripEl) carStatGripEl.textContent = String(m.stats.grip);
    if (carStatNitroEl) carStatNitroEl.textContent = String(m.stats.nitro);

    try {
      window.localStorage.setItem('motorway_gap_model', selectedModel);
    } catch {
      // ignore
    }
    for (let i = 0; i < modelTileEls.length; i += 1) {
      const btn = modelTileEls[i];
      const active = btn.getAttribute('data-car-model') === selectedModel;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', active ? 'true' : 'false');
    }
  };

  const applyCarSpec = (specKey, withFlash = true) => {
    const nextKey = PAINT_SPECS[specKey] ? specKey : 'crimson';
    selectedSpec = nextKey;
    const spec = PAINT_SPECS[nextKey];
    pPaintMat.color.setHex(spec.body);
    pPaintMat.roughness = spec.roughness;
    pPaintMat.metalness = spec.metalness;
    pPaintMat.clearcoat = spec.clearcoat;
    pPaintMat.clearcoatRoughness = spec.clearcoatRoughness;
    pTrimMat.color.setHex(spec.trim);
    pRimMat.color.setHex(spec.rim);
    pCaliperMat.color.setHex(spec.caliper);
    if (garageActiveNameEl) garageActiveNameEl.textContent = spec.label;
    if (withFlash) specFlash = 1.0;

    try {
      window.localStorage.setItem('motorway_gap_spec', selectedSpec);
    } catch {
      // ignore
    }
    for (let i = 0; i < specTileEls.length; i += 1) {
      const btn = specTileEls[i];
      const active = btn.getAttribute('data-car-spec') === selectedSpec;
      btn.classList.toggle('is-active', active);
      if (active && withFlash) {
        btn.classList.remove('is-flash');
        void btn.offsetWidth;
        btn.classList.add('is-flash');
      }
    }
  };
  applyCarModel(selectedModel, false);
  applyCarSpec(selectedSpec, false);

  // =========================================================================
  // SCULPTED POOLED 3D TRAFFIC FACTORY (Zero Runtime Allocations or GC!)
  // =========================================================================
  const trafficTailMat = applyRoadCurve(
    new THREE.MeshBasicMaterial({ color: new THREE.Color(2.6, 0.14, 0.24), toneMapped: false })
  );
  const trafficBrakeMat = applyRoadCurve(
    new THREE.MeshBasicMaterial({ color: new THREE.Color(5.4, 0.18, 0.3), toneMapped: false })
  );
  const blinkerOffMat = applyRoadCurve(new THREE.MeshBasicMaterial({ color: 0x3b2608 }));
  const blinkerOnMat = applyRoadCurve(
    new THREE.MeshBasicMaterial({ color: new THREE.Color(3.6, 2.0, 0.2), toneMapped: false })
  );
  const trafficHeadMat = applyRoadCurve(
    new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 2.35, 2.15), toneMapped: false })
  );
  const trafficGlassMat = applyRoadCurve(
    new THREE.MeshStandardMaterial({ color: 0x090e1a, roughness: 0.08, metalness: 0.92, envMapIntensity: 1.4 })
  );
  const darkBumperMat = applyRoadCurve(
    new THREE.MeshStandardMaterial({ color: 0x131620, roughness: 0.68, metalness: 0.2 })
  );
  const trafficWheelMat = applyRoadCurve(new THREE.MeshStandardMaterial({ color: 0x0b0e14, roughness: 0.85 }));
  const trafficRimMat = applyRoadCurve(
    new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.88, roughness: 0.22 })
  );
  const genericPlateMat = applyRoadCurve(
    new THREE.MeshBasicMaterial({ map: createUkPlateTex('LV74 XKR') })
  );

  // Shared sculpted traffic geometries (built ONCE at startup!)
  const trafficTireGeo = makeTireGeo(0.36, 0.28);
  const trafficRimGeo = makeRimBarrelGeo(0.22, 0.26);
  const trafficHeadConeGeo = new THREE.PlaneGeometry(3.8, 12.0);
  const trafficGlowGeo = new THREE.PlaneGeometry(2.6, 2.2);

  // Sedan sculpted silhouette
  const sedanBodyShape = new THREE.Shape();
  sedanBodyShape.moveTo(-2.08, 0.3);
  sedanBodyShape.lineTo(2.08, 0.26);
  sedanBodyShape.lineTo(2.12, 0.48);
  sedanBodyShape.quadraticCurveTo(1.5, 0.72, 0.84, 0.78);
  sedanBodyShape.lineTo(-1.45, 0.82);
  sedanBodyShape.quadraticCurveTo(-1.95, 0.8, -2.1, 0.56);
  sedanBodyShape.closePath();
  const sedanBodyGeo = sculptBodyGeometry(extrudeCarProfile(sedanBodyShape, 1.62, 0.11), {
    halfW: 0.88,
    yShoulder: 0.66,
    yTop: 0.86,
    tumblehome: 0.1,
    edgeDrop: 0.04,
    haunchAmt: 0.05,
    taperZ: 1.72,
    taperAmt: 0.11,
  });

  const sedanCabShape = new THREE.Shape();
  sedanCabShape.moveTo(0.84, 0.74);
  sedanCabShape.lineTo(0.26, 1.2);
  sedanCabShape.quadraticCurveTo(-0.3, 1.24, -0.82, 1.18);
  sedanCabShape.lineTo(-1.54, 0.78);
  sedanCabShape.closePath();
  const sedanCabGeo = sculptBodyGeometry(extrudeCarProfile(sedanCabShape, 1.26, 0.09), {
    halfW: 0.72,
    yShoulder: 0.76,
    yTop: 1.24,
    tumblehome: 0.22,
    edgeDrop: 0.03,
    haunchAmt: 0,
    taperZ: 1.35,
    taperAmt: 0.07,
  });

  // SUV sculpted silhouette
  const suvBodyShape = new THREE.Shape();
  suvBodyShape.moveTo(-2.22, 0.36);
  suvBodyShape.lineTo(2.22, 0.34);
  suvBodyShape.lineTo(2.26, 0.64);
  suvBodyShape.quadraticCurveTo(1.75, 0.96, 1.05, 1.02);
  suvBodyShape.lineTo(-2.14, 1.04);
  suvBodyShape.lineTo(-2.24, 0.7);
  suvBodyShape.closePath();
  const suvBodyGeo = sculptBodyGeometry(extrudeCarProfile(suvBodyShape, 1.76, 0.11), {
    halfW: 0.96,
    yShoulder: 0.82,
    yTop: 1.06,
    tumblehome: 0.08,
    edgeDrop: 0.035,
    haunchAmt: 0.04,
    taperZ: 1.85,
    taperAmt: 0.09,
  });

  const suvCabShape = new THREE.Shape();
  suvCabShape.moveTo(1.06, 0.96);
  suvCabShape.lineTo(0.54, 1.62);
  suvCabShape.lineTo(-1.74, 1.62);
  suvCabShape.lineTo(-2.12, 1.0);
  suvCabShape.closePath();
  const suvCabGeo = sculptBodyGeometry(extrudeCarProfile(suvCabShape, 1.5, 0.09), {
    halfW: 0.82,
    yShoulder: 0.98,
    yTop: 1.64,
    tumblehome: 0.16,
    edgeDrop: 0.03,
    haunchAmt: 0,
    taperZ: 1.85,
    taperAmt: 0.06,
  });

  // UK Transit LWB Van continuous sloped silhouette
  const vanBodyShape = new THREE.Shape();
  vanBodyShape.moveTo(-2.46, 0.36);
  vanBodyShape.lineTo(2.44, 0.34);
  vanBodyShape.lineTo(2.48, 0.82);
  vanBodyShape.lineTo(1.94, 1.12);
  vanBodyShape.lineTo(1.38, 1.98);
  vanBodyShape.quadraticCurveTo(1.22, 2.1, 0.95, 2.1);
  vanBodyShape.lineTo(-2.42, 2.08);
  vanBodyShape.lineTo(-2.48, 0.72);
  vanBodyShape.closePath();
  const vanBodyGeo = sculptBodyGeometry(extrudeCarProfile(vanBodyShape, 1.82, 0.1), {
    halfW: 0.96,
    yShoulder: 1.2,
    yTop: 2.12,
    tumblehome: 0.09,
    edgeDrop: 0.03,
    haunchAmt: 0,
    taperZ: 2.1,
    taperAmt: 0.05,
  });

  // European HGV Tractor Cab sculpted silhouette
  const cabShape = new THREE.Shape();
  cabShape.moveTo(-1.1, 0.42);
  cabShape.lineTo(1.08, 0.42);
  cabShape.lineTo(1.12, 1.72);
  cabShape.lineTo(0.92, 2.66);
  cabShape.quadraticCurveTo(0.45, 3.16, -1.04, 3.22);
  cabShape.lineTo(-1.1, 0.42);
  cabShape.closePath();
  const lorryCabGeo = smoothCreaseNormals(extrudeCarProfile(cabShape, 1.96, 0.1), 44);
  const lorryTrailerGeo = new THREE.BoxGeometry(2.3, 2.76, 7.0);

  // Lorry Textures (slightly desaturated so white never blows out selective bloom)
  const lorryRearTex = (() => {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#aeb9c8';
    ctx.fillRect(0, 0, 256, 256);
    ctx.fillStyle = '#475569';
    ctx.fillRect(126, 8, 4, 240);
    ctx.fillStyle = '#64748b';
    ctx.fillRect(92, 16, 5, 224);
    ctx.fillRect(159, 16, 5, 224);
    for (let x = 16; x < 240; x += 24) {
      ctx.fillStyle = (x / 24) % 2 === 0 ? '#dc2626' : '#eab308';
      ctx.fillRect(x, 212, 18, 28);
    }
    ctx.strokeStyle = '#d97706';
    ctx.lineWidth = 6;
    ctx.strokeRect(10, 10, 236, 236);
    ctx.fillStyle = '#0f172a';
    ctx.font = '900 22px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('UK FREIGHT', 128, 72);
    ctx.fillStyle = '#991b1b';
    ctx.font = '800 16px system-ui, sans-serif';
    ctx.fillText('KEEP CLEAR · 56 MPH', 128, 102);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  })();

  const lorrySideTex = (() => {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 256;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#b4bfd0';
    ctx.fillRect(0, 0, 512, 256);
    ctx.fillStyle = 'rgba(15, 23, 42, 0.1)';
    for (let x = 20; x < 512; x += 32) ctx.fillRect(x, 0, 4, 256);
    ctx.fillStyle = '#172554';
    ctx.fillRect(0, 164, 512, 54);
    ctx.fillStyle = '#d97706';
    ctx.fillRect(0, 218, 512, 14);
    ctx.fillStyle = '#172554';
    ctx.font = '900 44px system-ui, sans-serif';
    ctx.fillText('NORTHERN EXPRESS', 34, 120);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  })();

  const lorrySideMat = applyRoadCurve(new THREE.MeshStandardMaterial({ map: lorrySideTex, roughness: 0.5, metalness: 0.15 }));
  const lorryRearMat = applyRoadCurve(new THREE.MeshStandardMaterial({ map: lorryRearTex, roughness: 0.48, metalness: 0.15 }));
  const lorryRoofMat = applyRoadCurve(new THREE.MeshStandardMaterial({ color: 0x9aa6b8, roughness: 0.56 }));
  const lorryTrailerMats = [lorrySideMat, lorrySideMat, lorryRoofMat, darkBumperMat, lorryRearMat, lorryRoofMat];

  // Shared AI Paint Materials (Lean MeshStandardMaterial with PMREM envMapIntensity!)
  const makeAiMats = (hexList, rough = 0.24, metal = 0.62) =>
    hexList.map((col) =>
      applyRoadCurve(
        new THREE.MeshStandardMaterial({
          color: col,
          roughness: rough,
          metalness: metal,
          envMapIntensity: 1.45,
        })
      )
    );

  const SEDAN_MATS = makeAiMats([0xcad3e0, 0x2c3546, 0x1e3a7a, 0x5c687c, 0x8f1d2c, 0x0e6b63, 0x3b347a]);
  const SUV_MATS = makeAiMats([0x1d2536, 0xcfd6e2, 0x154c2e, 0x455064, 0x4a1d3a]);
  const VAN_MATS = makeAiMats([0xcfd6e0, 0xb6c7de, 0x2f3a4c, 0xd4c9ae], 0.36, 0.28);
  const CAB_MATS = makeAiMats([0x1d4ed8, 0xa81c28, 0x0f6b60, 0x334155], 0.28, 0.55);

  const trafficCavityMat = applyRoadCurve(
    new THREE.MeshStandardMaterial({ color: 0x090b10, roughness: 0.78, metalness: 0.12 })
  );
  const trafficSmokedMat = applyRoadCurve(
    new THREE.MeshStandardMaterial({ color: 0x160a0e, roughness: 0.18, metalness: 0.45 })
  );
  const trafficMirrorGeo = new THREE.SphereGeometry(0.085, 8, 6);
  trafficMirrorGeo.scale(1.35, 0.62, 0.85);
  const trafficMirrorArmGeo = new THREE.BoxGeometry(0.14, 0.032, 0.045);
  const trafficArchLipGeo = new THREE.TorusGeometry(0.39, 0.032, 6, 18, Math.PI);
  trafficArchLipGeo.rotateY(Math.PI / 2);
  const trafficWellBackGeo = new THREE.CircleGeometry(0.355, 14);
  trafficWellBackGeo.rotateY(Math.PI / 2);
  const trafficSharkFinGeo = new THREE.ConeGeometry(0.055, 0.14, 4);
  trafficSharkFinGeo.scale(0.65, 1, 1.8);
  const trafficPlateFrameGeo = new THREE.BoxGeometry(0.58, 0.15, 0.02);
  const trafficRoofRailGeo = new THREE.BoxGeometry(0.048, 0.055, 1.95);
  const trafficVanBarGeo = new THREE.BoxGeometry(1.56, 0.048, 0.065);
  const trafficMudflapGeo = new THREE.BoxGeometry(0.32, 0.28, 0.028);
  const trafficLorryMirrorGeo = new THREE.BoxGeometry(0.1, 0.42, 0.14);

  const addTrafficMirrors = (grp, halfW, y, z) => {
    [-1, 1].forEach((side) => {
      const arm = new THREE.Mesh(trafficMirrorArmGeo, darkBumperMat);
      arm.position.set(side * (halfW + 0.05), y, z);
      const cap = new THREE.Mesh(trafficMirrorGeo, darkBumperMat);
      cap.position.set(side * (halfW + 0.13), y + 0.015, z + 0.02);
      grp.add(arm, cap);
    });
  };

  const addTrafficWheels = (grp, halfTrack, zPositions, y = 0.36, withFlares = true) => {
    for (let i = 0; i < zPositions.length; i += 1) {
      const wz = zPositions[i];
      [-halfTrack, halfTrack].forEach((wx) => {
        const side = Math.sign(wx);
        const t = new THREE.Mesh(trafficTireGeo, trafficWheelMat);
        t.position.set(wx, y, wz);
        const r = new THREE.Mesh(trafficRimGeo, trafficRimMat);
        r.position.set(wx, y, wz);
        const back = new THREE.Mesh(trafficWellBackGeo, trafficCavityMat);
        back.position.set(wx - side * 0.08, y, wz);
        if (side < 0) back.rotation.y = Math.PI;
        grp.add(t, r, back);
        if (withFlares) {
          const lip = new THREE.Mesh(trafficArchLipGeo, trafficCavityMat);
          lip.position.set(wx + side * 0.03, y + 0.01, wz);
          grp.add(lip);
        }
      });
    }
  };

  // UK High-Vis Battenburg Traffic Police Interceptor Materials & Geometries
  const battenburgTex = (() => {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 96;
    const ctx = c.getContext('2d');
    const cols = 8;
    const cw = 512 / cols;
    for (let row = 0; row < 2; row += 1) {
      for (let col = 0; col < cols; col += 1) {
        ctx.fillStyle = (row + col) % 2 === 0 ? '#facc15' : '#1d4ed8';
        ctx.fillRect(col * cw, row * 48, cw, 48);
      }
    }
    ctx.fillStyle = 'rgba(15, 23, 42, 0.84)';
    ctx.fillRect(142, 22, 228, 52);
    ctx.fillStyle = '#f8fafc';
    ctx.font = '900 34px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('POLICE', 256, 49);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  })();

  const policeChevronTex = (() => {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 48;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#facc15';
    ctx.fillRect(0, 0, 256, 48);
    ctx.fillStyle = '#ea580c';
    for (let x = -32; x < 128; x += 28) {
      ctx.beginPath();
      ctx.moveTo(x, 48);
      ctx.lineTo(x + 14, 48);
      ctx.lineTo(x + 38, 0);
      ctx.lineTo(x + 24, 0);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(256 - x, 48);
      ctx.lineTo(256 - (x + 14), 48);
      ctx.lineTo(256 - (x + 38), 0);
      ctx.lineTo(256 - (x + 24), 0);
      ctx.closePath();
      ctx.fill();
    }
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  })();

  const policeBodyMat = applyRoadCurve(
    new THREE.MeshStandardMaterial({ color: 0xd8dee9, roughness: 0.2, metalness: 0.52, envMapIntensity: 1.55 })
  );
  const policeSideStripMat = applyRoadCurve(
    new THREE.MeshStandardMaterial({ map: battenburgTex, roughness: 0.34, metalness: 0.25 })
  );
  const policeChevronMat = applyRoadCurve(
    new THREE.MeshStandardMaterial({ map: policeChevronTex, roughness: 0.36, metalness: 0.2, emissive: 0x3b2a04 })
  );
  const policeRedOffMat = applyRoadCurve(new THREE.MeshBasicMaterial({ color: 0x440912 }));
  const policeBlueOffMat = applyRoadCurve(new THREE.MeshBasicMaterial({ color: 0x091844 }));
  const policeRedOnMat = applyRoadCurve(
    new THREE.MeshBasicMaterial({ color: new THREE.Color(7.5, 0.18, 0.32), toneMapped: false })
  );
  const policeBlueOnMat = applyRoadCurve(
    new THREE.MeshBasicMaterial({ color: new THREE.Color(0.25, 1.85, 8.2), toneMapped: false })
  );
  const policePoolRedMat = applyRoadCurve(
    new THREE.MeshBasicMaterial({
      map: makeGlowPoolTex('rgba(255, 36, 68, 0.68)', 'rgba(255, 20, 48, 0.18)'),
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  const policePoolBlueMat = applyRoadCurve(
    new THREE.MeshBasicMaterial({
      map: makeGlowPoolTex('rgba(36, 178, 255, 0.72)', 'rgba(24, 110, 255, 0.20)'),
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  const policeSideStripGeo = new THREE.PlaneGeometry(1.84, 0.34);
  const policeRearChevGeo = new THREE.PlaneGeometry(1.66, 0.17);
  const policeSirenPoolGeo = new THREE.PlaneGeometry(7.2, 8.2, 2, 4);
  const policeBarBaseGeo = new THREE.BoxGeometry(1.18, 0.08, 0.26);
  const policeBarPodGeo = new THREE.BoxGeometry(0.42, 0.095, 0.22);

  const createPooledVehicle = (type) => {
    const grp = new THREE.Group();
    grp.visible = false;
    grp.frustumCulled = false;

    const tailMeshes = [];
    let bodyMesh = null;
    let blinkL = null;
    let blinkR = null;
    let glowPool = null;
    let sirenRed = null;
    let sirenBlue = null;
    let sirenPoolR = null;
    let sirenPoolB = null;
    let halfW = 0.86;
    let halfL = 1.98;

    if (type === 'lorry') {
      halfW = 1.08;
      halfL = 4.52;
      const sh = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 10.6), contactShadowMat);
      sh.rotation.x = -Math.PI / 2;
      sh.position.set(0, 0.02, 0.2);
      grp.add(sh);

      glowPool = new THREE.Mesh(new THREE.PlaneGeometry(3.1, 2.5), tailGlowPoolMat);
      glowPool.rotation.x = -Math.PI / 2;
      glowPool.position.set(0, 0.024, 4.95);
      grp.add(glowPool);

      const hCone = new THREE.Mesh(trafficHeadConeGeo, headBeamPoolMat);
      hCone.rotation.x = -Math.PI / 2;
      hCone.position.set(0, 0.024, -10.4);
      grp.add(hCone);

      const trailer = new THREE.Mesh(lorryTrailerGeo, lorryTrailerMats);
      trailer.position.set(0, 2.02, 0.95);
      grp.add(trailer);

      const underrun = new THREE.Mesh(new THREE.BoxGeometry(2.24, 0.22, 0.22), darkBumperMat);
      underrun.position.set(0, 0.52, 4.46);
      grp.add(underrun);

      bodyMesh = new THREE.Mesh(lorryCabGeo, CAB_MATS[0]);
      bodyMesh.position.set(0, 0, -3.72);
      grp.add(bodyMesh);

      const wind = new THREE.Mesh(new THREE.BoxGeometry(1.94, 0.78, 0.1), trafficGlassMat);
      wind.position.set(0, 2.08, -4.84);
      grp.add(wind);

      [-1.04, 1.04].forEach((tx) => {
        const topMark = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.14, 0.08), trafficTailMat);
        topMark.position.set(tx, 3.28, 4.46);
        const tl = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.18, 0.1), trafficTailMat);
        tl.position.set(tx * 0.84, 0.54, 4.58);
        tailMeshes.push(tl);
        grp.add(topMark, tl);
      });

      const lorryPlate = new THREE.Mesh(new THREE.PlaneGeometry(0.54, 0.13), genericPlateMat);
      lorryPlate.position.set(0, 0.54, 4.585);
      grp.add(lorryPlate);

      [-1, 1].forEach((side) => {
        const arm = new THREE.Mesh(trafficMirrorArmGeo, darkBumperMat);
        arm.position.set(side * 1.07, 2.15, -4.45);
        const m = new THREE.Mesh(trafficLorryMirrorGeo, darkBumperMat);
        m.position.set(side * 1.15, 2.15, -4.45);
        const flap = new THREE.Mesh(trafficMudflapGeo, trafficCavityMat);
        flap.position.set(side * 1.02, 0.25, 4.18);
        grp.add(arm, m, flap);
      });

      addTrafficWheels(grp, 1.06, [-3.95, -2.35, 1.65, 2.65, 3.65], 0.38, false);
    } else if (type === 'van') {
      halfW = 0.96;
      halfL = 2.44;
      const sh = new THREE.Mesh(new THREE.PlaneGeometry(2.75, 5.8), contactShadowMat);
      sh.rotation.x = -Math.PI / 2;
      sh.position.set(0, 0.02, 0);
      grp.add(sh);

      glowPool = new THREE.Mesh(trafficGlowGeo, tailGlowPoolMat);
      glowPool.rotation.x = -Math.PI / 2;
      glowPool.position.set(0, 0.024, 2.95);
      grp.add(glowPool);

      const hCone = new THREE.Mesh(trafficHeadConeGeo, headBeamPoolMat);
      hCone.rotation.x = -Math.PI / 2;
      hCone.position.set(0, 0.024, -8.2);
      grp.add(hCone);

      bodyMesh = new THREE.Mesh(vanBodyGeo, VAN_MATS[0]);
      grp.add(bodyMesh);

      const rearBumper = new THREE.Mesh(new THREE.BoxGeometry(2.02, 0.24, 0.2), darkBumperMat);
      rearBumper.position.set(0, 0.42, 2.5);
      const seam = new THREE.Mesh(new THREE.BoxGeometry(0.036, 1.5, 0.03), trafficCavityMat);
      seam.position.set(0, 1.29, 2.535);
      [-0.41, 0.41].forEach((wx) => {
        const bezel = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.56, 0.032), trafficCavityMat);
        bezel.position.set(wx, 1.66, 2.532);
        const pane = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.48, 0.038), trafficGlassMat);
        pane.position.set(wx, 1.66, 2.538);
        grp.add(bezel, pane);
      });
      // Left barn-door plate (never sliced by door seam!)
      const pFrame = new THREE.Mesh(trafficPlateFrameGeo, trafficCavityMat);
      pFrame.position.set(-0.39, 0.86, 2.548);
      const plate = new THREE.Mesh(new THREE.PlaneGeometry(0.54, 0.13), genericPlateMat);
      plate.position.set(-0.39, 0.86, 2.562);
      const chmsl = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.05, 0.04), trafficTailMat);
      chmsl.position.set(0, 2.02, 2.535);
      tailMeshes.push(chmsl);
      [-0.7, 0.4, 1.5].forEach((rz) => {
        const bar = new THREE.Mesh(trafficVanBarGeo, darkBumperMat);
        bar.position.set(0, 2.18, rz);
        grp.add(bar);
      });
      [-0.88, 0.88].forEach((mx) => {
        const flap = new THREE.Mesh(trafficMudflapGeo, trafficCavityMat);
        flap.position.set(mx, 0.22, 1.92);
        grp.add(flap);
      });
      addTrafficMirrors(grp, 0.96, 1.32, -1.55);
      grp.add(rearBumper, seam, pFrame, plate, chmsl);

      [-0.84, 0.84].forEach((tx) => {
        const housing = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.56, 0.04), trafficSmokedMat);
        housing.position.set(tx, 1.06, 2.532);
        const tl = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.44, 0.03), trafficTailMat);
        tl.position.set(tx, 1.12, 2.556);
        tailMeshes.push(tl);
        grp.add(housing, tl);
      });
      blinkL = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.13, 0.03), blinkerOffMat);
      blinkL.position.set(-0.84, 0.82, 2.558);
      blinkR = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.13, 0.03), blinkerOffMat);
      blinkR.position.set(0.84, 0.82, 2.558);
      grp.add(blinkL, blinkR);

      addTrafficWheels(grp, 0.94, [-1.62, 1.52]);
    } else if (type === 'suv') {
      halfW = 0.94;
      halfL = 2.18;
      const sh = new THREE.Mesh(new THREE.PlaneGeometry(2.7, 5.2), contactShadowMat);
      sh.rotation.x = -Math.PI / 2;
      sh.position.set(0, 0.02, 0);
      grp.add(sh);

      glowPool = new THREE.Mesh(trafficGlowGeo, tailGlowPoolMat);
      glowPool.rotation.x = -Math.PI / 2;
      glowPool.position.set(0, 0.024, 2.65);
      grp.add(glowPool);

      const hCone = new THREE.Mesh(trafficHeadConeGeo, headBeamPoolMat);
      hCone.rotation.x = -Math.PI / 2;
      hCone.position.set(0, 0.024, -7.8);
      grp.add(hCone);

      bodyMesh = new THREE.Mesh(suvBodyGeo, SUV_MATS[0]);
      const cab = new THREE.Mesh(suvCabGeo, trafficGlassMat);
      const bumper = new THREE.Mesh(new THREE.BoxGeometry(1.96, 0.22, 0.2), darkBumperMat);
      bumper.position.set(0, 0.42, 2.22);
      const pFrame = new THREE.Mesh(trafficPlateFrameGeo, trafficCavityMat);
      pFrame.position.set(0, 0.66, 2.306);
      const plate = new THREE.Mesh(new THREE.PlaneGeometry(0.54, 0.13), genericPlateMat);
      plate.position.set(0, 0.66, 2.322);
      const bezel = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.15, 0.04), trafficSmokedMat);
      bezel.position.set(0, 0.96, 2.292);
      const bar = new THREE.Mesh(new THREE.BoxGeometry(1.72, 0.09, 0.03), trafficTailMat);
      bar.position.set(0, 0.96, 2.316);
      tailMeshes.push(bar);
      const fin = new THREE.Mesh(trafficSharkFinGeo, darkBumperMat);
      fin.position.set(0, 1.72, 1.18);
      const lipSpoil = new THREE.Mesh(new THREE.BoxGeometry(1.44, 0.06, 0.22), darkBumperMat);
      lipSpoil.position.set(0, 1.64, 1.8);
      [-0.64, 0.64].forEach((rx) => {
        const rail = new THREE.Mesh(trafficRoofRailGeo, darkBumperMat);
        rail.position.set(rx, 1.69, 0.28);
        grp.add(rail);
      });
      addTrafficMirrors(grp, 0.92, 1.06, -0.78);
      grp.add(bodyMesh, cab, bumper, pFrame, plate, bezel, bar, fin, lipSpoil);

      [-0.72, 0.72].forEach((hx) => {
        const hl = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.14, 0.08), trafficHeadMat);
        hl.position.set(hx, 0.84, -2.27);
        grp.add(hl);
      });

      blinkL = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.09, 0.03), blinkerOffMat);
      blinkL.position.set(-0.78, 0.84, 2.316);
      blinkR = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.09, 0.03), blinkerOffMat);
      blinkR.position.set(0.78, 0.84, 2.316);
      grp.add(blinkL, blinkR);

      addTrafficWheels(grp, 0.94, [-1.38, 1.38], 0.39);
    } else {
      const sh = new THREE.Mesh(new THREE.PlaneGeometry(2.55, 4.95), contactShadowMat);
      sh.rotation.x = -Math.PI / 2;
      sh.position.set(0, 0.02, 0);
      grp.add(sh);

      glowPool = new THREE.Mesh(trafficGlowGeo, tailGlowPoolMat);
      glowPool.rotation.x = -Math.PI / 2;
      glowPool.position.set(0, 0.024, 2.5);
      grp.add(glowPool);

      const hCone = new THREE.Mesh(trafficHeadConeGeo, headBeamPoolMat);
      hCone.rotation.x = -Math.PI / 2;
      hCone.position.set(0, 0.024, -7.5);
      grp.add(hCone);

      bodyMesh = new THREE.Mesh(sedanBodyGeo, SEDAN_MATS[0]);
      const cab = new THREE.Mesh(sedanCabGeo, trafficGlassMat);
      const bumper = new THREE.Mesh(new THREE.BoxGeometry(1.84, 0.22, 0.18), darkBumperMat);
      bumper.position.set(0, 0.34, 2.07);
      const pFrame = new THREE.Mesh(trafficPlateFrameGeo, trafficCavityMat);
      pFrame.position.set(0, 0.52, 2.164);
      const plate = new THREE.Mesh(new THREE.PlaneGeometry(0.54, 0.13), genericPlateMat);
      plate.position.set(0, 0.52, 2.178);
      const fin = new THREE.Mesh(trafficSharkFinGeo, darkBumperMat);
      fin.position.set(0, 1.29, 0.75);
      const lipSpoil = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.04, 0.12), darkBumperMat);
      lipSpoil.position.set(0, 0.84, 1.98);
      addTrafficMirrors(grp, 0.84, 0.84, -0.58);
      grp.add(bodyMesh, cab, bumper, pFrame, plate, fin, lipSpoil);

      [-0.65, 0.65].forEach((tx) => {
        const bezel = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.14, 0.04), trafficSmokedMat);
        bezel.position.set(tx, 0.7, 2.152);
        const tl = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.09, 0.03), trafficTailMat);
        tl.position.set(tx, 0.7, 2.174);
        tailMeshes.push(tl);
        const hl = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.11, 0.08), trafficHeadMat);
        hl.position.set(tx, 0.58, -2.12);
        grp.add(bezel, tl, hl);
      });
      blinkL = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.08, 0.03), blinkerOffMat);
      blinkL.position.set(-0.74, 0.58, 2.176);
      blinkR = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.08, 0.03), blinkerOffMat);
      blinkR.position.set(0.74, 0.58, 2.176);
      grp.add(blinkL, blinkR);

      addTrafficWheels(grp, 0.88, [-1.28, 1.28]);

      if (type === 'police') {
        bodyMesh.material = policeBodyMat;
        [-1, 1].forEach((side) => {
          const strip = new THREE.Mesh(policeSideStripGeo, policeSideStripMat);
          strip.position.set(side * 0.935, 0.6, 0.02);
          strip.rotation.y = side * (Math.PI / 2);
          grp.add(strip);
        });
        const rearChev = new THREE.Mesh(policeRearChevGeo, policeChevronMat);
        rearChev.position.set(0, 0.34, 2.166);
        grp.add(rearChev);

        const barBase = new THREE.Mesh(policeBarBaseGeo, darkBumperMat);
        barBase.position.set(0, 1.29, 0.22);
        sirenRed = new THREE.Mesh(policeBarPodGeo, policeRedOffMat);
        sirenRed.position.set(-0.34, 1.305, 0.22);
        sirenBlue = new THREE.Mesh(policeBarPodGeo, policeBlueOffMat);
        sirenBlue.position.set(0.34, 1.305, 0.22);
        grp.add(barBase, sirenRed, sirenBlue);

        sirenPoolR = new THREE.Mesh(policeSirenPoolGeo, policePoolRedMat);
        sirenPoolR.rotation.x = -Math.PI / 2;
        sirenPoolR.position.set(-1.35, 0.032, 0.1);
        sirenPoolR.visible = false;
        sirenPoolB = new THREE.Mesh(policeSirenPoolGeo, policePoolBlueMat);
        sirenPoolB.rotation.x = -Math.PI / 2;
        sirenPoolB.position.set(1.35, 0.032, 0.1);
        sirenPoolB.visible = false;
        grp.add(sirenPoolR, sirenPoolB);
      }
    }

    scene.add(grp);
    return {
      type,
      mesh: grp,
      bodyMesh,
      tailMeshes,
      blinkL,
      blinkR,
      glowPool,
      sirenRed,
      sirenBlue,
      sirenPoolR,
      sirenPoolB,
      halfW,
      halfL,
      laneIdx: 0,
      targetLaneIdx: 0,
      x: 0,
      prevX: 0,
      z: 0,
      prevZ: 0,
      speedMph: 65,
      baseSpeedMph: 65,
      driftPhase: 0,
      braking: false,
      passed: false,
      minDx: 99,
      laneState: 'cruising',
      fromX: 0,
      toX: 0,
      signalTimer: 0,
      changeProgress: 0,
      changeDur: 1.5,
      hasChangedLane: false,
      yieldedToFlash: false,
      yaw: 0,
      prevYaw: 0,
      draftPeak: 0,
      grazed: false,
    };
  };

  // Pre-allocate full zero-GC Traffic Pool at startup (including UK Traffic Police Interceptors)!
  const TRAFFIC_POOL = {
    sedan: Array.from({ length: 14 }, () => createPooledVehicle('sedan')),
    suv: Array.from({ length: 10 }, () => createPooledVehicle('suv')),
    van: Array.from({ length: 8 }, () => createPooledVehicle('van')),
    lorry: Array.from({ length: 6 }, () => createPooledVehicle('lorry')),
    police: Array.from({ length: 4 }, () => createPooledVehicle('police')),
  };

  const acquireVehicle = (type) => {
    const bucket = TRAFFIC_POOL[type] || TRAFFIC_POOL.sedan;
    const car = bucket.pop();
    if (!car) return null;
    if (type !== 'police' && car.bodyMesh) {
      const mats =
        type === 'lorry' ? CAB_MATS : type === 'van' ? VAN_MATS : type === 'suv' ? SUV_MATS : SEDAN_MATS;
      car.bodyMesh.material = mats[Math.floor(Math.random() * mats.length)];
    }
    if (car.sirenRed) car.sirenRed.material = policeRedOffMat;
    if (car.sirenBlue) car.sirenBlue.material = policeBlueOffMat;
    if (car.sirenPoolR) car.sirenPoolR.visible = false;
    if (car.sirenPoolB) car.sirenPoolB.visible = false;
    for (let i = 0; i < car.tailMeshes.length; i += 1) car.tailMeshes[i].material = trafficTailMat;
    if (car.blinkL) car.blinkL.material = blinkerOffMat;
    if (car.blinkR) car.blinkR.material = blinkerOffMat;
    if (car.glowPool) car.glowPool.scale.setScalar(1.0);
    car.mesh.rotation.set(0, 0, 0);
    car.mesh.visible = true;
    car.braking = false;
    car.passed = false;
    car.minDx = 99;
    car.laneState = 'cruising';
    car.hasChangedLane = false;
    car.yieldedToFlash = false;
    car.yaw = 0;
    car.prevYaw = 0;
    car.draftPeak = 0;
    car.grazed = false;
    return car;
  };

  const releaseVehicle = (car) => {
    car.mesh.visible = false;
    const bucket = TRAFFIC_POOL[car.type];
    if (bucket) bucket.push(car);
  };

  // =========================================================================
  // CLOSE-CALL & MIRROR-GRAZE SPARK POOL (240 glowing sparks)
  // =========================================================================
  const SPARK_COUNT = 240;
  const sparkPos = new Float32Array(SPARK_COUNT * 3);
  const sparkCol = new Float32Array(SPARK_COUNT * 3);
  const sparkVel = Array.from({ length: SPARK_COUNT }, () => new THREE.Vector3());
  const sparkLife = new Float32Array(SPARK_COUNT);
  for (let i = 0; i < SPARK_COUNT; i += 1) sparkPos[i * 3 + 1] = -999;

  const sparkGeo = new THREE.BufferGeometry();
  sparkGeo.setAttribute('position', new THREE.BufferAttribute(sparkPos, 3));
  sparkGeo.setAttribute('color', new THREE.BufferAttribute(sparkCol, 3));
  const sparkPoints = new THREE.Points(
    sparkGeo,
    new THREE.PointsMaterial({
      size: 0.34,
      vertexColors: true,
      transparent: true,
      opacity: 0.96,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      toneMapped: false,
    })
  );
  sparkPoints.frustumCulled = false;
  scene.add(sparkPoints);

  const tmpCol = new THREE.Color();
  const spawnSparks = (x, y, z, count, hexColor) => {
    tmpCol.setHex(hexColor);
    let spawned = 0;
    for (let i = 0; i < SPARK_COUNT && spawned < count; i += 1) {
      if (sparkLife[i] <= 0) {
        sparkPos[i * 3] = x + (Math.random() - 0.5) * 0.4;
        sparkPos[i * 3 + 1] = y + Math.random() * 0.5;
        sparkPos[i * 3 + 2] = z + (Math.random() - 0.5) * 0.6;
        sparkCol[i * 3] = tmpCol.r * 2.2;
        sparkCol[i * 3 + 1] = tmpCol.g * 2.2;
        sparkCol[i * 3 + 2] = tmpCol.b * 2.2;
        sparkVel[i].set((Math.random() - 0.5) * 9.5, 2.2 + Math.random() * 5.4, 8 + Math.random() * 15);
        sparkLife[i] = 0.42 + Math.random() * 0.36;
        spawned += 1;
      }
    }
    sparkGeo.attributes.position.needsUpdate = true;
    sparkGeo.attributes.color.needsUpdate = true;
  };

  // =========================================================================
  // GAME STATE, 120Hz ACCUMULATOR, SLIPSTREAM SURGE & D1 LEADERBOARD CACHE
  // =========================================================================
  const FIXED_DT = 1 / 120;
  const MPH_TO_WORLD = 0.56;
  const HARD_CAP_MPH = 258;
  const SURGE_MAX_MPH = 45;
  const COMBO_MAX_TIME = 4.6;
  const HEAT_MULTS = [1.0, 1.15, 1.35, 1.5];
  const CAM_MODES = ['chase', 'bonnet', 'bumper'];
  const CAM_LABELS = ['CHASE', 'BONNET', 'BUMPER'];
  const CRASH_SLOWMO_DUR = 0.65;
  const CRASH_TIMESCALE = 0.18;
  const ARC_CIRCUMFERENCE = 2 * Math.PI * 48;
  const ARC_SWEEP = ARC_CIRCUMFERENCE * 0.74;

  if (speedArcEl) {
    speedArcEl.style.strokeDasharray = `${ARC_SWEEP.toFixed(1)} ${ARC_CIRCUMFERENCE.toFixed(1)}`;
  }

  let state = 'boot'; // 'boot' | 'title' | 'playing' | 'paused' | 'crashing' | 'gameover'
  let score = 0;
  let scoreFloat = 0;
  let closeCalls = 0;
  let combo = 1;
  let maxCombo = 1;
  let comboTimer = 0;
  let lastCloseCallTime = -99;
  let elapsed = 0;
  let distanceMiles = 0;
  let topSpeedMph = 114;
  let nitro = 100;
  let shakeMag = 0;
  let calloutTimer = 0;
  let submitted = false;

  // Police Heat, Slipstream Drafting, Mirror-Graze, Camera & Slow-Mo Crash State
  let heatLevel = 0;
  let heatMeter = 0;
  let policeCooldown = 2.5;
  let draftCharge = 0;
  let isDrafting = false;
  const streakBaseCol = new THREE.Color(1.2, 1.55, 1.9);
  const streakDraftCol = new THREE.Color(2.4, 2.0, 0.72);
  let grazeInvulnTimer = 0;
  let camModeIdx = 0;
  const popZ = () => (camModeIdx === 0 ? 0.2 : camModeIdx === 1 ? -4.8 : -5.6);
  let crashTimer = 0;
  let crashSpinDir = 1;
  let crashVelX = 0;
  let crashVelY = 0;
  let crashPosY = 0;
  let crashSparkBeat = 0;
  let crashStartCamX = 0;
  let crashStartCamY = 2.28;
  let crashStartCamZ = 6.35;

  // Close-Call Slipstream Speed Surge State
  let surgeMph = 0;
  let surgeHoldTimer = 0;
  let surgePulse = 0;
  let slipstreamTimer = 0;
  let surgeUiTimer = 0;

  // Player Lateral, Pitch & Interpolation State
  let px = LANE_CENTERS[2];
  let prevPx = LANE_CENTERS[2];
  let pLatVel = 0;
  let pSpeedMph = 114;
  let pPitch = 0;
  let camRoll = 0;
  let isBoosting = false;
  let isBraking = false;

  // Separate pure damped camera state (zero shake feedback jitter!)
  let camPosX = -3.8;
  let camPosY = 1.45;
  let camPosZ = 4.4;
  let camLookX = 0;
  let camLookY = 0.85;
  let camLookZ = -34;
  let isNarrow = window.innerWidth < 820;

  // Showroom -> Chase Cam Launch Swoop
  let camSwoopT = 1;
  const swoopFromPos = new THREE.Vector3();
  const swoopFromLook = new THREE.Vector3();
  let swoopFromFov = 54;

  // Living Traffic & Deterministic Fisher-Yates Buffer
  const traffic = [];
  const LANE_ORDER = [0, 1, 2, 3];
  let spawnTimer = 0.45;

  // Input Stack + Surgical 90ms Progressive Steering Ramp + High-Beam Flash State
  const keys = { left: false, right: false, nitro: false, brake: false };
  let lastSteerDir = 0;
  const STEER_RAMP_TIME = 0.09;
  let steerHoldTime = 0;
  let prevSteerInput = 0;
  let highBeamTimer = 0;
  let highBeamCooldown = 0;

  // Pre-Allocated 4-Slot 3D-Projected Floating World-Space Near-Miss Popups (Zero GC!)
  const projVec = new THREE.Vector3();
  const worldPopEls = Array.from(document.querySelectorAll('#world-pop-layer .world-pop'));
  const WORLD_POPS = worldPopEls.map((el) => ({
    el,
    tagEl: el.querySelector('.world-pop-tag'),
    mainEl: el.querySelector('.world-pop-main'),
    active: false,
    life: 0,
    maxLife: 0.92,
    wx: 0,
    wy: 1.5,
    wz: 0.2,
  }));
  let worldPopCursor = 0;

  const clearWorldPops = () => {
    for (let i = 0; i < WORLD_POPS.length; i += 1) {
      WORLD_POPS[i].active = false;
      WORLD_POPS[i].el.style.opacity = '0';
    }
  };

  const spawnWorldPop = (wx, wy, wz, tag, main, kind = 'amber') => {
    if (WORLD_POPS.length === 0) return;
    let slot = null;
    for (let i = 0; i < WORLD_POPS.length; i += 1) {
      const idx = (worldPopCursor + i) % WORLD_POPS.length;
      if (!WORLD_POPS[idx].active) {
        slot = WORLD_POPS[idx];
        worldPopCursor = (idx + 1) % WORLD_POPS.length;
        break;
      }
    }
    if (!slot) {
      slot = WORLD_POPS[worldPopCursor];
      worldPopCursor = (worldPopCursor + 1) % WORLD_POPS.length;
    }
    slot.active = true;
    slot.life = 0;
    slot.maxLife = kind === 'cyan' ? 1.05 : 0.88;
    slot.wx = wx;
    slot.wy = wy;
    slot.wz = wz;
    if (slot.tagEl) slot.tagEl.textContent = tag;
    if (slot.mainEl) slot.mainEl.textContent = main;
    slot.el.className = `world-pop is-${kind}`;
  };

  const updateWorldPops = (dt) => {
    for (let i = 0; i < WORLD_POPS.length; i += 1) {
      const p = WORLD_POPS[i];
      if (!p.active) continue;
      p.life += dt;
      if (p.life >= p.maxLife) {
        p.active = false;
        p.el.style.opacity = '0';
        continue;
      }
      const t = p.life / p.maxLife;
      const easeOut = 1 - Math.pow(1 - t, 3);
      projVec.set(p.wx, p.wy + easeOut * 0.65, p.wz);
      projVec.project(camera);
      if (projVec.z < -1 || projVec.z > 1) {
        p.el.style.opacity = '0';
        continue;
      }
      const sx = THREE.MathUtils.clamp((projVec.x * 0.5 + 0.5) * viewW, 92, viewW - 92);
      const sy = THREE.MathUtils.clamp(
        (-projVec.y * 0.5 + 0.5) * viewH - easeOut * (prefersReduced ? 8 : 34),
        78,
        viewH - 104
      );
      const scale = prefersReduced ? 1 : t < 0.14 ? 0.72 + (t / 0.14) * 0.38 : 1.1 - (t - 0.14) * 0.18;
      const alpha = t < 0.12 ? t / 0.12 : t > 0.65 ? (1 - t) / 0.35 : 1;
      p.el.style.transform = `translate3d(${sx.toFixed(1)}px, ${sy.toFixed(1)}px, 0) translate(-50%, -50%) scale(${scale.toFixed(3)})`;
      p.el.style.opacity = alpha.toFixed(3);
    }
  };

  // Cached Cloudflare D1 Leaderboard for #1 WR, Live Rival Overtake & Split Debrief
  let leaderboardEntries = [];
  let totalGlobalRuns = 0;
  let currentRivalId = null;
  let currentRivalScore = 0;
  let rivalOvertakeFlash = 0;

  const setMode = (mode) => {
    state = mode;
    if (shellEl) shellEl.dataset.mode = mode;
  };

  // Dirty-checked HUD cache (zero redundant DOM writes!)
  const hudCache = {
    score: -1,
    combo: -1,
    close: -1,
    dist: '',
    mph: -1,
    gear: -1,
    nitro: -1,
    mult: '',
    litLeds: -1,
    boostLed: false,
    boosting: false,
    surging: false,
    comboFill: '',
    speedArc: '',
    nitroFill: '',
    vignette: '',
    heat: -1,
    drafting: false,
    camIdx: -1,
  };

  const cycleCamera = () => {
    camModeIdx = (camModeIdx + 1) % CAM_MODES.length;
    hudCache.camIdx = -1;
    if (hudCamModeEl) hudCamModeEl.textContent = CAM_LABELS[camModeIdx];
    if (state === 'playing') showCallout(`${CAM_LABELS[camModeIdx]} CAM`, 'cyan');
  };

  const showCallout = (text, kind = 'gold') => {
    if (!calloutEl) return;
    calloutEl.textContent = text;
    calloutEl.className = `hud-callout is-showing is-${kind}`;
    calloutTimer = 1.35;
  };

  let surgeToggle = false;
  const triggerSpeedSurgeBadge = (mphAdd, isDouble) => {
    if (!speedSurgeEl) return;
    surgeToggle = !surgeToggle;
    speedSurgeEl.textContent = isDouble ? `⚡ +${mphAdd} MPH DOUBLE SURGE` : `⚡ +${mphAdd} MPH SURGE`;
    speedSurgeEl.className = `speed-surge ${isDouble ? 'is-cyan ' : ''}${surgeToggle ? 'is-pop-a' : 'is-pop-b'}`;
    surgeUiTimer = 0.65;
  };

  // =========================================================================
  // LIVE CLOUDFLARE D1 LEADERBOARD, #1 WR & MID-RUN RIVAL OVERTAKE
  // =========================================================================
  const updateShowroomRecord = () => {
    if (srTotalRunsEl) {
      srTotalRunsEl.textContent =
        totalGlobalRuns > 0
          ? `${totalGlobalRuns.toLocaleString('en-GB')} LIVE RUNS ON CLOUDFLARE D1`
          : 'LIVE CLOUDFLARE D1 GRID';
    }
    const top = leaderboardEntries[0];
    if (!top) {
      if (wrNameEl) wrNameEl.textContent = 'CLAIM #1';
      if (wrScoreEl) wrScoreEl.textContent = '—';
      if (wrSpeedEl) wrSpeedEl.textContent = '';
      return;
    }
    if (wrNameEl) wrNameEl.textContent = top.player_name;
    if (wrScoreEl) wrScoreEl.textContent = Number(top.score).toLocaleString('en-GB');
    if (wrSpeedEl) wrSpeedEl.textContent = `${top.top_speed_mph} MPH`;
    if (wrSpecDotEl) {
      wrSpecDotEl.className = `spec-dot spec-dot--${CAR_SPECS[top.car_spec] ? top.car_spec : 'crimson'}`;
    }
  };

  const renderLeaderboardRows = (tbody, entries, opts = {}) => {
    if (!tbody) return;
    tbody.replaceChildren();
    const { highlightId = null, previewScore = null, previewName = 'YOU (UNSAVED)', previewSpec = getActivePaint().dbSpec } = opts;

    const list = entries.map((e) => ({ ...e, isPreview: false }));
    if (previewScore !== null && !highlightId && previewScore > 0) {
      let insertAt = list.length;
      for (let i = 0; i < list.length; i += 1) {
        if (previewScore > Number(list[i].score)) {
          insertAt = i;
          break;
        }
      }
      if (insertAt < 15) {
        list.splice(insertAt, 0, {
          id: '__preview__',
          player_name: previewName,
          score: previewScore,
          close_calls: closeCalls,
          top_speed_mph: Math.round(topSpeedMph),
          distance_tenths: Math.round(distanceMiles * 10),
          car_spec: previewSpec,
          isPreview: true,
        });
      }
    }

    const capped = list.slice(0, 15);
    if (capped.length === 0) {
      const tr = document.createElement('tr');
      const td = document.createElement('td');
      td.colSpan = 7;
      td.textContent = 'No runs yet — claim #1 worldwide!';
      tr.appendChild(td);
      tbody.appendChild(tr);
      return;
    }

    let focusRow = null;
    for (let idx = 0; idx < capped.length; idx += 1) {
      const e = capped[idx];
      const tr = document.createElement('tr');
      if (e.isPreview) {
        tr.className = 'is-preview';
        focusRow = tr;
      } else if (highlightId && e.id === highlightId) {
        tr.className = 'is-you';
        focusRow = tr;
      }

      // Col 0: Rank
      const tdRank = document.createElement('td');
      tdRank.textContent = `#${idx + 1}`;
      tr.appendChild(tdRank);

      // Col 1: Paint Spec Dot
      const tdSpec = document.createElement('td');
      const dot = document.createElement('span');
      dot.className = `spec-dot spec-dot--${CAR_SPECS[e.car_spec] ? e.car_spec : 'crimson'}`;
      tdSpec.appendChild(dot);
      tr.appendChild(tdSpec);

      // Cols 2..6: Driver, Score, Gap, MPH, Dist
      const vals = [
        e.player_name,
        Number(e.score).toLocaleString('en-GB'),
        String(e.close_calls),
        `${e.top_speed_mph}`,
        `${(Number(e.distance_tenths || 0) / 10).toFixed(1)}`,
      ];
      for (let cIdx = 0; cIdx < vals.length; cIdx += 1) {
        const td = document.createElement('td');
        if (cIdx === 0 || cIdx === 1) {
          const s = document.createElement('strong');
          s.textContent = vals[cIdx];
          td.appendChild(s);
        } else {
          td.textContent = vals[cIdx];
        }
        tr.appendChild(td);
      }
      tbody.appendChild(tr);
    }
    if (focusRow && focusRow.scrollIntoView) {
      focusRow.scrollIntoView({ block: 'nearest' });
    }
  };

  const fetchLeaderboard = async (highlightId = null) => {
    try {
      const res = await fetch('/api/leaderboard');
      if (!res.ok) throw new Error('HTTP error');
      const data = await res.json();
      leaderboardEntries = Array.isArray(data.entries) ? data.entries : [];
      totalGlobalRuns = Number(data.totalRuns || leaderboardEntries.length);
      updateShowroomRecord();
      const metaText = `${totalGlobalRuns.toLocaleString('en-GB')} RUNS LOGGED ON D1`;
      if (lbMetaEl) lbMetaEl.textContent = metaText;
      if (goLbMetaEl) goLbMetaEl.textContent = metaText;
      renderLeaderboardRows(lbBodyEl, leaderboardEntries, { highlightId });
      if (state === 'gameover') {
        renderLeaderboardRows(goLbBodyEl, leaderboardEntries, {
          highlightId,
          previewScore: submitted ? null : Math.floor(score),
        });
      }
    } catch {
      if (lbMetaEl) lbMetaEl.textContent = 'Offline — rankings will sync shortly.';
    }
  };

  const updateRivalTracker = (allowChime) => {
    if (!rivalTrackerEl || leaderboardEntries.length === 0) return;
    rivalTrackerEl.hidden = false;

    // Walk from bottom (#15) upward to find the next rival directly ahead of current score
    let targetIdx = -1;
    for (let i = leaderboardEntries.length - 1; i >= 0; i -= 1) {
      if (Number(leaderboardEntries[i].score) > score) {
        targetIdx = i;
        break;
      }
    }

    if (targetIdx === -1) {
      // Player is beating #1 World Record!
      const top = leaderboardEntries[0];
      if (allowChime && currentRivalId && currentRivalId !== '__P1__') {
        rivalOvertakeFlash = 1.6;
        showCallout(`NEW #1 RECORD!! PASSED ${top.player_name}!`, 'ok');
        sfxOvertake();
      }
      currentRivalId = '__P1__';
      currentRivalScore = Number(top.score);
      if (rivalRankEl) rivalRankEl.textContent = 'P1 LEADER';
      if (rivalNameEl) rivalNameEl.textContent = 'WORLD RECORD';
      if (rivalDeltaEl) rivalDeltaEl.textContent = `+${(score - top.score).toLocaleString('en-GB')}`;
      if (rivalFillEl) rivalFillEl.style.transform = 'scaleX(1)';
      rivalTrackerEl.classList.add('is-leader');
      rivalTrackerEl.classList.toggle('is-overtake', rivalOvertakeFlash > 0);
      return;
    }

    const rival = leaderboardEntries[targetIdx];
    const prevFloor =
      targetIdx + 1 < leaderboardEntries.length ? Number(leaderboardEntries[targetIdx + 1].score) : 0;

    if (allowChime && currentRivalId && currentRivalId !== rival.id && score >= currentRivalScore) {
      rivalOvertakeFlash = 1.4;
      showCallout(`OVERTAKE! PASSED #${targetIdx + 2}!`, 'ok');
      sfxOvertake();
    }
    currentRivalId = rival.id;
    currentRivalScore = Number(rival.score);

    const span = Math.max(1, Number(rival.score) - prevFloor);
    const pct = THREE.MathUtils.clamp((score - prevFloor) / span, 0, 1);

    if (rivalRankEl) rivalRankEl.textContent = `NEXT #${targetIdx + 1}`;
    if (rivalNameEl) rivalNameEl.textContent = rival.player_name;
    if (rivalDeltaEl) rivalDeltaEl.textContent = `-${(Number(rival.score) - score).toLocaleString('en-GB')}`;
    if (rivalFillEl) rivalFillEl.style.transform = `scaleX(${pct.toFixed(3)})`;
    rivalTrackerEl.classList.remove('is-leader');
    rivalTrackerEl.classList.toggle('is-overtake', rivalOvertakeFlash > 0);
  };

  const openBoard = (highlightId = null) => {
    if (boardModal) boardModal.hidden = false;
    fetchLeaderboard(highlightId);
  };
  const closeBoard = () => {
    if (boardModal) boardModal.hidden = true;
  };

  // =========================================================================
  // DIRTY-CHECKED GPU-ACCELERATED HUD UPDATE
  // =========================================================================
  const updateHud = () => {
    const speedMult =
      pSpeedMph >= 215 ? 3.0 : pSpeedMph >= 185 ? 2.5 : pSpeedMph >= 150 ? 1.8 : pSpeedMph >= 125 ? 1.3 : 1.0;
    const { gear, rpm } = computeGearAndRpm(pSpeedMph);
    const sInt = Math.floor(score);
    const mphInt = Math.round(pSpeedMph);
    const nitroInt = Math.round(nitro);
    const distStr = `${distanceMiles.toFixed(1)} mi`;
    const multStr =
      surgeMph >= 2 ? `+${Math.round(surgeMph)} MPH SURGE` : `${speedMult.toFixed(1)}× PACE`;

    if (sInt !== hudCache.score) {
      hudCache.score = sInt;
      if (scoreEl) scoreEl.textContent = sInt.toLocaleString('en-GB');
      if (state === 'playing') updateRivalTracker(true);
    }
    if (combo !== hudCache.combo) {
      hudCache.combo = combo;
      if (comboEl) comboEl.textContent = `x${combo}`;
    }
    if (comboFillEl) {
      const cFrac = combo > 1 ? THREE.MathUtils.clamp(comboTimer / COMBO_MAX_TIME, 0, 1) : 0;
      const cStr = `scaleX(${cFrac.toFixed(3)})`;
      if (cStr !== hudCache.comboFill) {
        hudCache.comboFill = cStr;
        comboFillEl.style.transform = cStr;
      }
    }
    if (closeCalls !== hudCache.close) {
      hudCache.close = closeCalls;
      if (closeEl) closeEl.textContent = String(closeCalls);
    }
    if (distStr !== hudCache.dist) {
      hudCache.dist = distStr;
      if (distEl) distEl.textContent = distStr;
    }
    if (mphInt !== hudCache.mph) {
      hudCache.mph = mphInt;
      if (mphEl) mphEl.textContent = String(mphInt);
    }
    if (gear !== hudCache.gear) {
      hudCache.gear = gear;
      if (gearEl) gearEl.textContent = `G${gear}`;
    }
    if (speedArcEl) {
      const topCap = getActiveModel().phys.topSpeedMph;
      const frac = THREE.MathUtils.clamp((pSpeedMph - 60) / Math.max(120, topCap - 60), 0.04, 1);
      const aStr = (ARC_SWEEP * (1 - frac)).toFixed(1);
      if (aStr !== hudCache.speedArc) {
        hudCache.speedArc = aStr;
        speedArcEl.style.strokeDashoffset = aStr;
      }
    }
    if (nitroInt !== hudCache.nitro) {
      hudCache.nitro = nitroInt;
      if (nitroPctEl) nitroPctEl.textContent = `${nitroInt}%`;
    }
    if (nitroFillEl) {
      const nStr = `scaleX(${THREE.MathUtils.clamp(nitro / 100, 0, 1).toFixed(3)})`;
      if (nStr !== hudCache.nitroFill) {
        hudCache.nitroFill = nStr;
        nitroFillEl.style.transform = nStr;
      }
      if (isBoosting !== hudCache.boosting) {
        hudCache.boosting = isBoosting;
        nitroFillEl.classList.toggle('is-active', isBoosting);
      }
    }
    if (multStr !== hudCache.mult) {
      hudCache.mult = multStr;
      if (multNoteEl) multNoteEl.textContent = multStr;
    }

    // 10-LED F1 Shift Light Strip
    const litCount = Math.min(10, Math.max(0, Math.round(rpm * 10)));
    if (litCount !== hudCache.litLeds || isBoosting !== hudCache.boostLed) {
      hudCache.litLeds = litCount;
      hudCache.boostLed = isBoosting;
      for (let i = 0; i < shiftLedEls.length; i += 1) {
        const el = shiftLedEls[i];
        if (i < litCount) {
          el.className = isBoosting
            ? 'shift-led is-lit-cyan'
            : i >= 8
              ? 'shift-led is-lit-red'
              : i >= 5
                ? 'shift-led is-lit-mid'
                : 'shift-led is-lit-low';
        } else {
          el.className = 'shift-led';
        }
      }
    }

    const surgingNow = surgeUiTimer > 0;
    if (clusterCardEl && (surgingNow !== hudCache.surging || isBoosting !== hudCache.boosting)) {
      hudCache.surging = surgingNow;
      clusterCardEl.classList.toggle('is-surge', surgingNow);
      clusterCardEl.classList.toggle('is-boost', isBoosting && !surgingNow);
    }

    if (speedVignetteEl) {
      const rush = state === 'playing' ? THREE.MathUtils.clamp((pSpeedMph - 155) / 85, 0, 1) : 0;
      const vStr = (rush * (isBoosting ? 0.85 : 0.45) + surgePulse * 0.25).toFixed(2);
      if (vStr !== hudCache.vignette) {
        hudCache.vignette = vStr;
        speedVignetteEl.style.opacity = vStr;
      }
    }

    if (heatLevel !== hudCache.heat) {
      hudCache.heat = heatLevel;
      if (heatBadgeEl) {
        heatBadgeEl.hidden = heatLevel === 0;
        if (heatLevel > 0) heatBadgeEl.dataset.heat = String(heatLevel);
      }
      if (heatLabelEl && heatLevel > 0) heatLabelEl.textContent = `HEAT ${heatLevel}`;
      if (heatStatusEl && heatLevel > 0) {
        heatStatusEl.textContent = heatLevel >= 3 ? 'INTERCEPT' : heatLevel === 2 ? 'PURSUIT' : 'ALERT';
      }
      if (radarPanelEl) radarPanelEl.classList.toggle('is-heat', heatLevel > 0);
    }

    const showDraft = isDrafting || draftCharge > 0.08;
    if (showDraft !== hudCache.drafting) {
      hudCache.drafting = showDraft;
      if (clusterCardEl) clusterCardEl.classList.toggle('is-drafting', showDraft);
      if (hudDraftLabelEl) hudDraftLabelEl.textContent = draftCharge > 0.55 ? 'SLINGSHOT READY' : 'DRAFTING';
    } else if (showDraft && hudDraftLabelEl) {
      const nextLbl = draftCharge > 0.55 ? 'SLINGSHOT READY' : 'DRAFTING';
      if (hudDraftLabelEl.textContent !== nextLbl) hudDraftLabelEl.textContent = nextLbl;
    }

    if (camModeIdx !== hudCache.camIdx) {
      hudCache.camIdx = camModeIdx;
      if (hudCamModeEl) hudCamModeEl.textContent = CAM_LABELS[camModeIdx];
    }
  };

  // Live 250m 4-Lane Tactical Traffic Radar (58x186 canvas, zero-GC!)
  const renderRadar = (renderPx, nowSec) => {
    if (!radarCtx) return;
    const W = 58;
    const H = 186;
    const PAD = 4;
    const RW = 50;
    const PY = 164;
    const SZ = 0.62;
    const mapX = (wx) => PAD + ((wx + 6.8) / 13.6) * RW;

    radarCtx.clearRect(0, 0, W, H);
    radarCtx.fillStyle = 'rgba(8, 10, 16, 0.72)';
    radarCtx.fillRect(0, 0, W, H);

    const pLane = THREE.MathUtils.clamp(Math.round((renderPx + 5.1) / 3.4), 0, 3);
    radarCtx.fillStyle = isDrafting ? 'rgba(56, 214, 255, 0.16)' : 'rgba(255, 255, 255, 0.06)';
    radarCtx.fillRect(PAD + pLane * 12.5, 0, 12.5, H);

    radarCtx.fillStyle = 'rgba(255, 255, 255, 0.12)';
    radarCtx.fillRect(PAD, PY - 100 * SZ, RW, 1);
    radarCtx.fillRect(PAD, PY - 200 * SZ, RW, 1);

    const copBlue = (Math.floor(nowSec * 10) & 1) === 0;
    for (let i = 0; i < traffic.length; i += 1) {
      const car = traffic[i];
      if (car.z < -252 || car.z > 28) continue;
      const cx = mapX(car.x);
      const cy = PY + car.z * SZ;

      if (car.type === 'lorry') {
        radarCtx.fillStyle = car.braking ? '#ff5a1f' : '#94a3b8';
        radarCtx.fillRect(cx - 4, cy - 6, 8, 12);
        radarCtx.fillStyle = '#f59e0b';
        radarCtx.fillRect(cx - 4, cy + 4, 8, 2);
      } else if (car.type === 'van') {
        radarCtx.fillStyle = car.braking ? '#ff5a1f' : '#cbd5e1';
        radarCtx.fillRect(cx - 3.5, cy - 3.5, 7, 7);
      } else if (car.type === 'police') {
        radarCtx.fillStyle = copBlue ? 'rgba(56, 214, 255, 0.36)' : 'rgba(255, 46, 76, 0.36)';
        radarCtx.fillRect(cx - 5.5, cy - 5.5, 11, 11);
        radarCtx.fillStyle = copBlue ? '#38d6ff' : '#ff2e4c';
        radarCtx.fillRect(cx - 3.5, cy - 3.5, 7, 7);
      } else {
        radarCtx.fillStyle = car.braking ? '#ff5a1f' : '#94a3b8';
        radarCtx.fillRect(cx - 3, cy - 2.5, 6, 5);
      }

      if (car.laneState === 'signaling' || car.laneState === 'changing') {
        const dir = car.toX > car.fromX ? 1 : -1;
        radarCtx.fillStyle = '#ffb830';
        radarCtx.beginPath();
        radarCtx.moveTo(cx + dir * 4, cy - 3);
        radarCtx.lineTo(cx + dir * 9.5, cy);
        radarCtx.lineTo(cx + dir * 4, cy + 3);
        radarCtx.closePath();
        radarCtx.fill();
      }
    }

    const pxr = mapX(renderPx);
    if (draftCharge > 0.08) {
      radarCtx.fillStyle = 'rgba(255, 200, 61, 0.4)';
      radarCtx.fillRect(pxr - 3, PY - 16 * draftCharge - 4, 6, 16 * draftCharge);
    }
    radarCtx.fillStyle = isBoosting ? '#38d6ff' : grazeInvulnTimer > 0 ? '#ffb830' : '#ff5a1f';
    radarCtx.beginPath();
    radarCtx.moveTo(pxr, PY - 5);
    radarCtx.lineTo(pxr + 4.5, PY + 4);
    radarCtx.lineTo(pxr, PY + 2);
    radarCtx.lineTo(pxr - 4.5, PY + 4);
    radarCtx.closePath();
    radarCtx.fill();
  };

  // =========================================================================
  // TRAFFIC SPAWNER & RUN LIFECYCLE
  // =========================================================================
  const clearTraffic = () => {
    while (traffic.length > 0) {
      releaseVehicle(traffic.pop());
    }
  };

  const shuffleLanesInPlace = () => {
    for (let i = LANE_ORDER.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = LANE_ORDER[i];
      LANE_ORDER[i] = LANE_ORDER[j];
      LANE_ORDER[j] = tmp;
    }
  };

  const spawnTrafficWave = () => {
    const spawnZ = -248;
    const difficulty = Math.min(1, elapsed / 75);
    const r = Math.random();
    let count = 1;
    if (r > 0.22) count = 2;
    if (r > 0.74 - difficulty * 0.25) count = 3;

    shuffleLanesInPlace();

    for (let c = 0; c < count; c += 1) {
      const laneIdx = LANE_ORDER[c];
      const laneX = LANE_CENTERS[laneIdx];

      let blocked = false;
      for (let i = 0; i < traffic.length; i += 1) {
        const other = traffic[i];
        const minGap = other.type === 'lorry' ? 32 : 26;
        if ((other.laneIdx === laneIdx || other.targetLaneIdx === laneIdx) && Math.abs(other.z - spawnZ) < minGap) {
          blocked = true;
          break;
        }
      }
      if (blocked) continue;

      let activeCops = 0;
      for (let k = 0; k < traffic.length; k += 1) {
        if (traffic[k].type === 'police') activeCops += 1;
      }

      let type = 'sedan';
      const tr = Math.random();
      if (
        heatLevel > 0 &&
        policeCooldown <= 0 &&
        activeCops < heatLevel &&
        laneIdx >= 2 &&
        tr < 0.22 + heatLevel * 0.1
      ) {
        type = 'police';
        policeCooldown = Math.max(4.2, 9.0 - heatLevel * 1.6);
      } else if (laneIdx === 0 && tr < 0.44) type = 'lorry';
      else if (laneIdx <= 1 && tr < 0.65) type = 'van';
      else if (tr < 0.42) type = 'suv';

      const car = acquireVehicle(type);
      if (!car) continue;

      const laneMph =
        type === 'police'
          ? 105 + Math.random() * 20
          : laneIdx === 0
            ? type === 'lorry'
              ? 54 + Math.random() * 6
              : 60 + Math.random() * 6
            : laneIdx === 1
              ? type === 'van'
                ? 64 + Math.random() * 8
                : 68 + Math.random() * 8
              : laneIdx === 2
                ? 76 + Math.random() * 12
                : 88 + Math.random() * 14;

      const zPos = spawnZ + (Math.random() - 0.5) * 12;
      car.laneIdx = laneIdx;
      car.targetLaneIdx = laneIdx;
      car.x = laneX;
      car.prevX = laneX;
      car.z = zPos;
      car.prevZ = zPos;
      car.speedMph = laneMph;
      car.baseSpeedMph = laneMph;
      car.driftPhase = Math.random() * Math.PI * 2;
      car.mesh.position.set(laneX, 0, zPos);
      traffic.push(car);
    }
  };

  let activeDriverName = '';
  const NAME_VALID_RE = /^[A-Za-z0-9 _-]+$/;

  const validateAndLockDriverName = () => {
    const raw = String(driverInput ? driverInput.value : activeDriverName)
      .trim()
      .replace(/\s+/g, ' ');
    if (raw.length < 2 || raw.length > 20 || !NAME_VALID_RE.test(raw)) {
      if (nameErrorEl) {
        nameErrorEl.textContent =
          raw.length < 2
            ? 'Enter your name (2–20 chars) before driving!'
            : 'Use letters, numbers, spaces, _ or - only.';
      }
      if (driverInput) {
        driverInput.classList.remove('is-error');
        void driverInput.offsetWidth;
        driverInput.classList.add('is-error');
        driverInput.focus();
      }
      return false;
    }
    activeDriverName = raw;
    if (driverInput) {
      driverInput.value = raw;
      driverInput.classList.remove('is-error');
    }
    if (nameErrorEl) nameErrorEl.textContent = '';
    if (hudDriverTagEl) hudDriverTagEl.textContent = raw.toUpperCase();
    try {
      window.localStorage.setItem('motorway_gap_tag', raw);
    } catch {
      // ignore
    }
    return true;
  };

  const autoSubmitScore = async (finalScore) => {
    if (submitted || finalScore < 1 || !activeDriverName) return;
    submitted = true;
    if (goRankBadgeEl) {
      goRankBadgeEl.textContent = `SAVING AS ${activeDriverName.toUpperCase()}…`;
      goRankBadgeEl.className = 'rank-badge';
    }
    if (submitStatusEl) {
      submitStatusEl.textContent = 'Syncing your run to the live Cloudflare D1 leaderboard…';
      submitStatusEl.className = 'submit-status';
    }

    try {
      const res = await fetch('/api/scores', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          playerName: activeDriverName,
          score: finalScore,
          closeCalls,
          topSpeedMph: Math.round(topSpeedMph),
          distanceTenths: Math.round(distanceMiles * 10),
          maxCombo,
          carSpec: getActivePaint().dbSpec,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not save score.');
      leaderboardEntries = Array.isArray(data.entries) ? data.entries : leaderboardEntries;
      totalGlobalRuns += 1;
      updateShowroomRecord();
      if (goRankBadgeEl) {
        goRankBadgeEl.textContent =
          Number(data.rank) === 1
            ? `★ NEW #1 BEST SCORE · ${activeDriverName.toUpperCase()}`
            : `✓ SAVED · RANKED #${data.rank} OVERALL`;
        goRankBadgeEl.className = Number(data.rank) === 1 ? 'rank-badge is-wr' : 'rank-badge is-saved';
      }
      if (submitStatusEl) {
        submitStatusEl.textContent = `Saved automatically as ${activeDriverName} — everyone with the link can see your rank!`;
        submitStatusEl.className = 'submit-status is-ok';
      }
      renderLeaderboardRows(goLbBodyEl, leaderboardEntries, { highlightId: data.id });
      renderLeaderboardRows(lbBodyEl, leaderboardEntries, { highlightId: data.id });
    } catch (err) {
      submitted = false;
      if (goRankBadgeEl) {
        goRankBadgeEl.textContent = 'COULD NOT SAVE SCORE';
        goRankBadgeEl.className = 'rank-badge';
      }
      if (submitStatusEl) {
        submitStatusEl.textContent = err instanceof Error ? err.message : 'Network error saving score.';
        submitStatusEl.className = 'submit-status is-err';
      }
    }
  };

  const flashHighBeams = () => {
    if ((state !== 'playing' && state !== 'title') || highBeamCooldown > 0) return;
    highBeamTimer = 0.44;
    highBeamCooldown = 0.65;

    let yielded = false;
    if (state === 'playing') {
      let target = null;
      let bestDist = 155;
      for (let i = 0; i < traffic.length; i += 1) {
        const car = traffic[i];
        if (car.type === 'lorry' || car.laneState !== 'cruising') continue;
        if (car.z > -18 || -car.z >= bestDist) continue;
        if (Math.abs(car.x - px) < car.halfW + PLAYER_HALF_W + 0.65) {
          bestDist = -car.z;
          target = car;
        }
      }
      if (target) {
        const relClosing = Math.max(8, (pSpeedMph - target.speedMph) * MPH_TO_WORLD);
        const ttc = Math.abs(target.z) / relClosing;
        if (ttc >= 1.45) {
          const cands = [];
          if (target.laneIdx > 0) cands.push(target.laneIdx - 1);
          if (target.laneIdx < 3) cands.push(target.laneIdx + 1);
          for (let c = 0; c < cands.length; c += 1) {
            const candLane = cands[c];
            let destClear = true;
            let occupiedMask = 0;
            for (let j = 0; j < traffic.length; j += 1) {
              const other = traffic[j];
              if (other === target) continue;
              if (Math.abs(other.z - target.z) < 22) {
                occupiedMask |= (1 << other.laneIdx) | (1 << other.targetLaneIdx);
              }
              if (
                (other.laneIdx === candLane || other.targetLaneIdx === candLane) &&
                Math.abs(other.z - target.z) < target.halfL + other.halfL + 16
              ) {
                destClear = false;
                break;
              }
            }
            if (destClear && (occupiedMask | (1 << candLane)) !== 15) {
              target.laneState = 'signaling';
              target.targetLaneIdx = candLane;
              target.fromX = target.x;
              target.toX = LANE_CENTERS[candLane];
              target.signalTimer = 0.55;
              target.yieldedToFlash = true;
              yielded = true;
              break;
            }
          }
        }
      }
    }
    sfxHighBeam(yielded);
  };

  const enterShowroom = () => {
    clearTraffic();
    clearWorldPops();
    closeBoard();
    keys.left = false;
    keys.right = false;
    keys.nitro = false;
    keys.brake = false;
    steerHoldTime = 0;
    prevSteerInput = 0;
    surgeMph = 0;
    surgePulse = 0;
    isBoosting = false;
    isBraking = false;
    heatLevel = 0;
    heatMeter = 0;
    policeCooldown = 2.5;
    draftCharge = 0;
    isDrafting = false;
    grazeInvulnTimer = 0;
    crashTimer = 0;
    crashVelX = 0;
    crashVelY = 0;
    crashPosY = 0;
    playerBody.position.y = 0;
    tunnelActive = false;
    inTunnel = false;
    tunnelFactor = 0;
    tunnelDistSinceLast = 0;
    tunnelGroup.visible = false;
    clearSpray();
    for (let i = 0; i < lampPairs.length; i += 1) lampPairs[i].visible = true;
    for (let i = 0; i < gantries.length; i += 1) gantries[i].visible = true;
    syncPbUi();
    setMode('title');
    updateEngineAudio(0, false, false, 0, 0, FIXED_DT, false, currentWeather, false);
    if (driverInput) {
      window.setTimeout(() => driverInput.focus(), 120);
    }
  };

  const startRun = () => {
    if (!validateAndLockDriverName()) return;
    if (document.activeElement && document.activeElement.blur) {
      document.activeElement.blur();
    }
    ensureAudio();
    sfxEngineStart();
    clearTraffic();
    clearWorldPops();
    closeBoard();

    // Capture current showroom camera pose for smooth 0.88s easeInOutCubic launch swoop!
    swoopFromPos.set(camPosX, camPosY, camPosZ);
    swoopFromLook.set(camLookX, camLookY, camLookZ);
    swoopFromFov = camera.fov;
    camSwoopT = state === 'title' && !prefersReduced ? 0 : 1;

    score = 0;
    scoreFloat = 0;
    closeCalls = 0;
    combo = 1;
    maxCombo = 1;
    comboTimer = 0;
    lastCloseCallTime = -99;
    elapsed = 0;
    distanceMiles = 0;
    pSpeedMph = 114;
    topSpeedMph = 114;
    nitro = 100;
    surgeMph = 0;
    surgeHoldTimer = 0;
    surgePulse = 0;
    slipstreamTimer = 0;
    surgeUiTimer = 0;
    px = LANE_CENTERS[2];
    prevPx = px;
    pLatVel = 0;
    steerHoldTime = 0;
    prevSteerInput = 0;
    pPitch = 0;
    camRoll = 0;
    submitted = false;
    spawnTimer = 0.5;
    currentRivalId = null;
    currentRivalScore = 0;
    rivalOvertakeFlash = 0;
    hudCache.score = -1;
    hudCache.heat = -1;
    hudCache.drafting = false;
    hudCache.camIdx = -1;
    heatLevel = 0;
    heatMeter = 0;
    policeCooldown = 2.5;
    draftCharge = 0;
    isDrafting = false;
    grazeInvulnTimer = 0;
    crashTimer = 0;
    crashVelX = 0;
    crashVelY = 0;
    crashPosY = 0;
    crashSparkBeat = 0;
    playerBody.position.y = 0;
    tunnelActive = false;
    inTunnel = false;
    tunnelFactor = 0;
    tunnelDistSinceLast = TUNNEL_INTERVAL_WORLD * 0.55;
    tunnelGroup.visible = false;
    clearSpray();
    for (let i = 0; i < lampPairs.length; i += 1) lampPairs[i].visible = true;
    for (let i = 0; i < gantries.length; i += 1) gantries[i].visible = true;
    trailSampleAccum = 0;
    resetTrails(px);

    setMode('playing');
    if (btnPause) {
      btnPause.textContent = 'Pause';
      btnPause.setAttribute('aria-pressed', 'false');
    }

    // Stagger 4 realistic vehicles far enough ahead for the cinematic launch swoop
    const starters = [
      ['lorry', 0, -86, 58],
      ['suv', 3, -118, 84],
      ['sedan', 1, -152, 74],
      ['van', 2, -196, 68],
    ];
    for (let i = 0; i < starters.length; i += 1) {
      const [t, laneIdx, zPos, spd] = starters[i];
      const car = acquireVehicle(t);
      if (!car) continue;
      car.laneIdx = laneIdx;
      car.targetLaneIdx = laneIdx;
      car.x = LANE_CENTERS[laneIdx];
      car.prevX = car.x;
      car.z = zPos;
      car.prevZ = zPos;
      car.speedMph = spd;
      car.baseSpeedMph = spd;
      car.mesh.position.set(car.x, 0, zPos);
      traffic.push(car);
    }

    updateRivalTracker(false);
    updateHud();
    showCallout(`GO ${activeDriverName.toUpperCase()}! GAP CLOSE FOR SPEED SURGE!`, 'cyan');
  };

  const togglePause = () => {
    if (state === 'playing') {
      setMode('paused');
      if (btnPause) {
        btnPause.textContent = 'Resume';
        btnPause.setAttribute('aria-pressed', 'true');
      }
      updateEngineAudio(0, false, false, 0, 0, FIXED_DT);
    } else if (state === 'paused') {
      setMode('playing');
      if (btnPause) {
        btnPause.textContent = 'Pause';
        btnPause.setAttribute('aria-pressed', 'false');
      }
    }
  };

  const triggerCrash = (hitCar) => {
    setMode('crashing');
    crashTimer = 0;
    crashSparkBeat = 0;
    crashSpinDir = hitCar && px < hitCar.x ? -1 : 1;
    crashVelX = crashSpinDir * 4.8;
    crashVelY = 2.8;
    crashPosY = 0;
    crashStartCamX = camera.position.x;
    crashStartCamY = camera.position.y;
    crashStartCamZ = camera.position.z;
    shakeMag = 1.25;
    sfxCrash();
    spawnSparks(px, 0.85, -1.5, 65, 0xff5a1f);
    spawnSparks(px, 0.95, -1.5, 45, 0xff2e4c);
    spawnSparks(px, 0.8, -1.2, 30, 0xfff3c4);
    updateEngineAudio(0, false, false, 0, 0, FIXED_DT, false, currentWeather, false);
  };

  const finalizeGameOver = () => {
    setMode('gameover');
    const finalScore = Math.floor(score);
    const prevPb = personalBest;
    const isNewPb = finalScore > prevPb && finalScore > 0;
    if (isNewPb) {
      personalBest = finalScore;
      try {
        window.localStorage.setItem('motorway_gap_pb', String(personalBest));
      } catch {
        // ignore
      }
      syncPbUi();
    }

    if (goDriverPillEl) goDriverPillEl.textContent = activeDriverName.toUpperCase() || 'DRIVER';
    if (goEnvTagEl) goEnvTagEl.textContent = weatherCfg.label;
    if (goCarTagEl) goCarTagEl.textContent = getActiveModel().shortLabel;
    if (goScoreEl) goScoreEl.textContent = finalScore.toLocaleString('en-GB');
    if (goCloseEl) goCloseEl.textContent = String(closeCalls);
    if (goMphEl) goMphEl.textContent = `${Math.round(topSpeedMph)} MPH`;
    if (goComboEl) goComboEl.textContent = `x${maxCombo}`;
    if (goDistEl) goDistEl.textContent = `${distanceMiles.toFixed(1)} mi`;

    if (goPbBadgeEl && goPbValEl) {
      goPbBadgeEl.classList.toggle('is-new-pb', isNewPb);
      goPbValEl.textContent = isNewPb
        ? 'NEW PB!'
        : personalBest > 0
          ? personalBest.toLocaleString('en-GB')
          : finalScore.toLocaleString('en-GB');
    }
    if (goWrBadgeEl && goWrValEl) {
      const topScore = leaderboardEntries[0] ? Number(leaderboardEntries[0].score) : 0;
      const isWr = topScore === 0 || finalScore > topScore;
      goWrBadgeEl.classList.toggle('is-wr-leader', isWr);
      goWrValEl.textContent = isWr
        ? 'NEW #1!'
        : `-${(topScore - finalScore).toLocaleString('en-GB')}`;
    }

    renderLeaderboardRows(goLbBodyEl, leaderboardEntries, {
      previewScore: finalScore,
      previewName: activeDriverName || 'YOU',
      previewSpec: getActivePaint().dbSpec,
    });
    autoSubmitScore(finalScore);
  };

  // =========================================================================
  // 120Hz FIXED-TIMESTEP PHYSICS & LIVING TRAFFIC AI
  // =========================================================================
  const updatePhysics = (dt) => {
    if (state !== 'playing') return;

    elapsed += dt;
    prevPx = px;

    if (calloutTimer > 0) {
      calloutTimer -= dt;
      if (calloutTimer <= 0 && calloutEl) calloutEl.classList.remove('is-showing');
    }
    if (comboTimer > 0) {
      comboTimer -= dt;
      if (comboTimer <= 0 && combo > 1) combo = 1;
    }
    if (rivalOvertakeFlash > 0) rivalOvertakeFlash -= dt;
    if (slipstreamTimer > 0) slipstreamTimer -= dt;
    if (surgeUiTimer > 0) surgeUiTimer -= dt;
    if (grazeInvulnTimer > 0) grazeInvulnTimer = Math.max(0, grazeInvulnTimer - dt);
    if (policeCooldown > 0) policeCooldown = Math.max(0, policeCooldown - dt);

    // Police Heat Escalation (HEAT 0 -> 3)
    const prevHeat = heatLevel;
    if (pSpeedMph >= 232 || combo >= 10) heatMeter = Math.max(heatMeter, 225);
    else if (pSpeedMph >= 205 || combo >= 7) heatMeter = Math.max(heatMeter, 115);
    else if (pSpeedMph >= 175 || combo >= 4) heatMeter = Math.max(heatMeter, 30);

    if (pSpeedMph >= 175 || combo >= 4) {
      heatMeter = Math.min(300, heatMeter + (6 + Math.max(0, pSpeedMph - 175) * 0.14) * dt);
    } else if (pSpeedMph < 138 && combo <= 2) {
      heatMeter = Math.max(0, heatMeter - 9 * dt);
    }
    heatLevel = heatMeter >= 220 ? 3 : heatMeter >= 110 ? 2 : heatMeter >= 1 ? 1 : 0;
    if (heatLevel > prevHeat) {
      sfxHeatUp(heatLevel);
      showCallout(`HEAT ${heatLevel} · INTERCEPTORS DEPLOYED`, 'crimson');
      spawnWorldPop(px, 1.8, popZ(), `HEAT ${heatLevel}`, `${HEAT_MULTS[heatLevel].toFixed(2)}× SCORE`, 'gold');
    }
    const heatMult = HEAT_MULTS[heatLevel];
    const mp = getActiveModel().phys;

    // 1. Speed, Drafting, Slipstream Surge Decay, Nitro Boost & Braking
    isBraking = keys.brake;
    isBoosting = keys.nitro && !isBraking && nitro > 1;

    if (isBraking) {
      surgeHoldTimer = 0;
      surgeMph = THREE.MathUtils.damp(surgeMph, 0, 3.8, dt);
      nitro = Math.min(100, nitro + 8 * dt);
    } else {
      if (surgeHoldTimer > 0) surgeHoldTimer -= dt;
      else {
        surgeMph *= Math.exp(-0.24 * dt);
        if (surgeMph < 0.15) surgeMph = 0;
      }
      if (isBoosting) nitro = Math.max(0, nitro - mp.nitroDrain * dt);
      else nitro = Math.min(100, nitro + mp.nitroRegen * dt);
    }
    if (isDrafting) nitro = Math.min(100, nitro + 18 * dt);
    surgePulse = THREE.MathUtils.damp(surgePulse, 0, 4.5, dt);

    const draftSpeedBonus = isDrafting || draftCharge > 0.05 ? draftCharge * 10 : 0;
    const baseCruiseMph = Math.min(168, 114 + elapsed * 0.65);
    const effectiveCruiseMph = Math.min(223, baseCruiseMph + surgeMph + draftSpeedBonus);
    let targetMph = effectiveCruiseMph;
    if (isBoosting) targetMph = Math.min(mp.topSpeedMph, effectiveCruiseMph + mp.boostBonus);
    else if (isBraking) targetMph = Math.max(76, baseCruiseMph - 44);

    const speedDamp = isBoosting ? 5.6 : isBraking ? 7.6 : surgePulse > 0.2 ? 6.4 : 3.2;
    pSpeedMph = THREE.MathUtils.damp(pSpeedMph, targetMph, speedDamp, dt);
    if (pSpeedMph > topSpeedMph) topSpeedMph = pSpeedMph;

    // 2. Surgical Progressive Steering Curve (scaled by selected car handling!)
    let steerInput = 0;
    if (keys.left && keys.right) steerInput = lastSteerDir;
    else if (keys.left) steerInput = -1;
    else if (keys.right) steerInput = 1;

    const counterSteering = steerInput !== 0 && pLatVel !== 0 && Math.sign(steerInput) !== Math.sign(pLatVel);
    if (steerInput === 0) {
      steerHoldTime = 0;
    } else if (steerInput !== prevSteerInput) {
      steerHoldTime = counterSteering ? STEER_RAMP_TIME * 0.48 : 0;
    } else {
      steerHoldTime = Math.min(STEER_RAMP_TIME, steerHoldTime + dt);
    }
    prevSteerInput = steerInput;

    const u = steerHoldTime / STEER_RAMP_TIME;
    const steerCurve = steerInput === 0 ? 0 : 0.2 + 0.8 * (u * u * (3 - 2 * u));

    const speedFactor = THREE.MathUtils.clamp((pSpeedMph - 110) / 145, 0, 1);
    const maxLatSpeed = (14.6 + speedFactor * 7.8) * mp.latMult + (surgeMph / SURGE_MAX_MPH) * 1.8;
    const steerResponse =
      (steerInput === 0
        ? 18.5 + speedFactor * 3.5
        : counterSteering
          ? 23.5 + speedFactor * 4.5
          : 15.0 + speedFactor * 3.0) * mp.steerMult;
    pLatVel = THREE.MathUtils.damp(pLatVel, steerInput * maxLatSpeed * steerCurve, steerResponse, dt);
    if (steerInput === 0 && Math.abs(pLatVel) < 0.03) pLatVel = 0;

    px += pLatVel * dt;
    if (px < -ROAD_HALF_DRIVE) {
      px = -ROAD_HALF_DRIVE;
      if (pLatVel < 0) pLatVel = 0;
    } else if (px > ROAD_HALF_DRIVE) {
      px = ROAD_HALF_DRIVE;
      if (pLatVel > 0) pLatVel = 0;
    }

    // 3. Survival Distance & Speed + Heat Multiplier Score
    distanceMiles += (pSpeedMph / 3600) * dt;
    const speedMult =
      pSpeedMph >= 215 ? 3.0 : pSpeedMph >= 185 ? 2.5 : pSpeedMph >= 150 ? 1.8 : pSpeedMph >= 125 ? 1.3 : 1.0;
    scoreFloat += pSpeedMph * 0.56 * speedMult * heatMult * dt;
    score = Math.floor(scoreFloat);

    // 4. Spawn Traffic Waves
    spawnTimer -= dt;
    if (spawnTimer <= 0) {
      spawnTrafficWave();
      const cadence = Math.max(0.45, 1.08 - Math.min(0.54, elapsed * 0.007) - (isBoosting ? 0.14 : 0));
      spawnTimer = cadence * (0.85 + Math.random() * 0.3);
    }

    // Count currently active lane-changers (max 2) + track slipstream draft target
    let activeChangers = 0;
    let draftTarget = null;
    for (let i = 0; i < traffic.length; i += 1) {
      if (traffic[i].laneState !== 'cruising') activeChangers += 1;
    }

    const blinkOn = Math.floor(elapsed * 6) % 2 === 0;

    // 5. Update Traffic AI (Car-following brake lights, TTC-safe blinkers, collision & Close-Call Surge!)
    for (let i = traffic.length - 1; i >= 0; i -= 1) {
      const car = traffic[i];
      car.prevX = car.x;
      car.prevZ = car.z;
      car.prevYaw = car.yaw;

      // Nearest car ahead in same lane
      let aheadGap = 999;
      let aheadSpd = car.baseSpeedMph;
      for (let j = 0; j < traffic.length; j += 1) {
        if (i === j) continue;
        const other = traffic[j];
        if (other.z < car.z && (other.laneIdx === car.laneIdx || other.targetLaneIdx === car.laneIdx)) {
          const g = car.z - car.halfL - (other.z + other.halfL);
          if (g > -2 && g < aheadGap) {
            aheadGap = g;
            aheadSpd = other.speedMph;
          }
        }
      }

      const desiredSpd = car.baseSpeedMph + Math.sin(elapsed * 0.4 + car.driftPhase) * 2.5;
      let brakingNow = false;
      if (aheadGap < 28 && car.speedMph > aheadSpd) {
        const tgt = aheadGap < 11 ? Math.max(48, aheadSpd - 8) : aheadSpd;
        car.speedMph = THREE.MathUtils.damp(car.speedMph, tgt, aheadGap < 11 ? 5.5 : 3.2, dt);
        brakingNow = tgt < car.speedMph - 1.8 || (aheadGap < 14 && car.speedMph > aheadSpd + 3);
      } else {
        car.speedMph = THREE.MathUtils.damp(car.speedMph, desiredSpd, 1.4, dt);
      }

      if (brakingNow !== car.braking) {
        car.braking = brakingNow;
        const tMat = brakingNow ? trafficBrakeMat : trafficTailMat;
        for (let t = 0; t < car.tailMeshes.length; t += 1) car.tailMeshes[t].material = tMat;
        if (car.glowPool) car.glowPool.scale.setScalar(brakingNow ? 1.45 : 1.0);
      }

      // TTC-gated fair telegraphed lane changes (sedans/SUVs/vans overtaking slower vehicles far ahead)
      const relClosing = Math.max(8, (pSpeedMph - car.speedMph) * MPH_TO_WORLD);
      const ttc = Math.abs(car.z) / relClosing;

      if (
        car.laneState === 'cruising' &&
        !car.hasChangedLane &&
        car.type !== 'lorry' &&
        activeChangers < 2 &&
        car.z < -95 &&
        ttc >= 2.7 &&
        aheadGap < 28 &&
        aheadSpd < car.baseSpeedMph - 7
      ) {
        const candLane = car.laneIdx < 3 ? car.laneIdx + 1 : car.laneIdx - 1;
        let destClear = true;
        let occupiedMask = 0;
        for (let j = 0; j < traffic.length; j += 1) {
          const other = traffic[j];
          if (Math.abs(other.z - car.z) < 22) {
            occupiedMask |= 1 << other.laneIdx;
            occupiedMask |= 1 << other.targetLaneIdx;
          }
          if (
            j !== i &&
            (other.laneIdx === candLane || other.targetLaneIdx === candLane) &&
            Math.abs(other.z - car.z) < car.halfL + other.halfL + 15
          ) {
            destClear = false;
            break;
          }
        }
        // Guarantee at least 1 of the 4 lanes remains completely open!
        const nextMask = occupiedMask | (1 << candLane);
        if (destClear && nextMask !== 15) {
          car.laneState = 'signaling';
          car.targetLaneIdx = candLane;
          car.fromX = car.x;
          car.toX = LANE_CENTERS[candLane];
          car.signalTimer = 1.15;
          activeChangers += 1;
        }
      } else if (car.laneState === 'signaling') {
        car.signalTimer -= dt;
        const movingRight = car.targetLaneIdx > car.laneIdx;
        if (car.blinkL) car.blinkL.material = !movingRight && blinkOn ? blinkerOnMat : blinkerOffMat;
        if (car.blinkR) car.blinkR.material = movingRight && blinkOn ? blinkerOnMat : blinkerOffMat;

        // Abort if TTC shrinks below safe window (allow tighter margin if yielding to high-beam flash)
        const abortTtc = car.yieldedToFlash ? 0.85 : 1.35;
        if (ttc < abortTtc) {
          car.laneState = 'cruising';
          car.targetLaneIdx = car.laneIdx;
          car.yieldedToFlash = false;
          if (car.blinkL) car.blinkL.material = blinkerOffMat;
          if (car.blinkR) car.blinkR.material = blinkerOffMat;
        } else if (car.signalTimer <= 0) {
          car.laneState = 'changing';
          car.changeProgress = 0;
          car.changeDur = car.yieldedToFlash ? 1.05 : 1.45;
        }
      } else if (car.laneState === 'changing') {
        car.changeProgress = Math.min(1, car.changeProgress + dt / car.changeDur);
        const s = car.changeProgress * car.changeProgress * (3 - 2 * car.changeProgress);
        const dir = Math.sign(car.toX - car.fromX);
        car.x = car.fromX + (car.toX - car.fromX) * s;
        car.yaw = -dir * Math.sin(car.changeProgress * Math.PI) * 0.085;
        if (car.blinkL) car.blinkL.material = dir < 0 && blinkOn ? blinkerOnMat : blinkerOffMat;
        if (car.blinkR) car.blinkR.material = dir > 0 && blinkOn ? blinkerOnMat : blinkerOffMat;

        if (car.changeProgress >= 1) {
          car.x = car.toX;
          car.laneIdx = car.targetLaneIdx;
          car.laneState = 'cruising';
          car.hasChangedLane = true;
          car.yieldedToFlash = false;
          car.yaw = 0;
          if (car.blinkL) car.blinkL.material = blinkerOffMat;
          if (car.blinkR) car.blinkR.material = blinkerOffMat;
        }
      }

      // Advance relative Z
      const relMph = Math.max(10, pSpeedMph - car.speedMph);
      car.z += relMph * MPH_TO_WORLD * dt;

      // Exact AABB collision, Slipstream Drafting, Mirror-Graze Forgiveness, Slingshot & COP GAP!!
      const dx = Math.abs(car.x - px);
      const dz = Math.abs(car.z);

      if (dx < car.halfW + 0.35 && car.z < -4 && car.z > -26) {
        if (!draftTarget || car.z > draftTarget.z) draftTarget = car;
      }

      if (dz < car.halfL + PLAYER_HALF_L + 0.4 && dx < car.minDx) {
        car.minDx = dx;
      }

      const hitW = car.halfW + PLAYER_HALF_W - 0.17;
      const hitL = car.halfL + PLAYER_HALF_L - 0.25;
      if (dx < hitW && dz < hitL) {
        const penX = hitW - dx;
        const sideDir = px >= car.x ? 1 : -1;
        const movingAwayOrParallel = pLatVel * sideDir >= -1.8;

        if (grazeInvulnTimer > 0 && penX <= 0.44) {
          px = THREE.MathUtils.clamp(car.x + sideDir * (hitW + 0.03), -ROAD_HALF_DRIVE, ROAD_HALF_DRIVE);
          pLatVel = sideDir * Math.max(Math.abs(pLatVel), 4.5);
        } else if (!car.grazed && penX <= 0.24 && movingAwayOrParallel) {
          car.grazed = true;
          car.passed = true;
          grazeInvulnTimer = 0.55;
          px = THREE.MathUtils.clamp(car.x + sideDir * (hitW + 0.04), -ROAD_HALF_DRIVE, ROAD_HALF_DRIVE);
          pLatVel = sideDir * Math.max(Math.abs(pLatVel), 6.2);
          pSpeedMph = Math.max(78, pSpeedMph - 14);
          surgeMph = Math.max(0, surgeMph - 8);
          comboTimer = COMBO_MAX_TIME;
          shakeMag = Math.max(shakeMag, 0.58);

          const grazeBonus = Math.round(350 * heatMult);
          scoreFloat += grazeBonus;
          score = Math.floor(scoreFloat);

          const sparkX = (px + car.x) * 0.5;
          const sparkZ = camModeIdx === 0 ? 0.35 : -2.6;
          spawnSparks(sparkX, 0.86, sparkZ, 44, 0xffd060);
          spawnWorldPop(sparkX, 1.55, popZ(), 'MIRROR GRAZE!', `+${grazeBonus.toLocaleString('en-GB')}`, 'amber');
          sfxMirrorGraze(THREE.MathUtils.clamp((car.x - px) / 2.2, -1, 1));
          showCallout(`MIRROR GRAZE! -14 MPH · +${grazeBonus.toLocaleString('en-GB')}`, 'amber');
        } else {
          triggerCrash(car);
          return;
        }
      }

      // CLOSE-CALL SLIPSTREAM SPEED SURGE, SLINGSHOT & COP GAP!!
      if (!car.passed && car.z > car.halfL + 0.25) {
        car.passed = true;

        if (car.draftPeak > 0.45) {
          car.draftPeak = 0;
          const slingBonus = Math.round(600 * heatMult);
          scoreFloat += slingBonus;
          score = Math.floor(scoreFloat);
          pSpeedMph = Math.min(mp.topSpeedMph, pSpeedMph + 8);
          if (pSpeedMph > topSpeedMph) topSpeedMph = pSpeedMph;
          surgePulse = Math.max(surgePulse, 0.78);
          slipstreamTimer = Math.max(slipstreamTimer, 0.65);
          sfxSlingshot();
          spawnWorldPop(px, 1.72, popZ(), 'SLINGSHOT!!', `+${slingBonus.toLocaleString('en-GB')}`, 'cyan');
          showCallout(`SLINGSHOT!! +${slingBonus.toLocaleString('en-GB')}`, 'cyan');
        }

        const bestDx = Math.min(dx, car.minDx);
        const edgeGap = bestDx - (car.halfW + PLAYER_HALF_W);
        if (edgeGap < 1.54) {
          closeCalls += 1;
          const isCop = car.type === 'police';
          const isDouble = elapsed - lastCloseCallTime < 0.6;
          const isRazor = edgeGap < 0.62;
          lastCloseCallTime = elapsed;
          comboTimer = COMBO_MAX_TIME;
          combo += 1;
          if (combo > maxCombo) maxCombo = combo;

          const surgeAdd = isCop ? 18 : isDouble ? 16 : isRazor ? 12 : 8;
          const instantKick = isCop ? 11.0 : isDouble ? 9.5 : isRazor ? 7.0 : 4.5;
          surgeMph = Math.min(SURGE_MAX_MPH, surgeMph + surgeAdd);
          pSpeedMph = Math.min(mp.topSpeedMph, pSpeedMph + instantKick);
          if (pSpeedMph > topSpeedMph) topSpeedMph = pSpeedMph;
          surgeHoldTimer = Math.max(surgeHoldTimer, isCop ? 1.25 : isDouble ? 1.1 : isRazor ? 0.9 : 0.7);
          surgePulse = Math.max(surgePulse, isCop || isDouble ? 1.0 : isRazor ? 0.9 : 0.68);
          slipstreamTimer = 0.65;

          const baseBonus = isDouble ? 420 : isRazor ? 260 : 150;
          const surgeBonus = Math.min(200, Math.round(surgeMph * 4));
          const gained = isCop
            ? Math.round(2500 * heatMult)
            : Math.round((baseBonus * combo + surgeBonus) * speedMult * heatMult);
          scoreFloat += gained;
          score = Math.floor(scoreFloat);

          if (isCop) heatMeter = Math.min(300, heatMeter + 45);
          nitro = Math.min(100, nitro + (isCop ? 40 : isDouble ? 36 : isRazor ? 28 : 20) * mp.nitroGainMult);
          shakeMag = Math.max(shakeMag, isCop ? 0.42 : isDouble ? 0.32 : 0.16);

          const sparkX = (px + car.x) * 0.5;
          const sparkZ = camModeIdx === 0 ? 0.5 : -2.4;
          if (isCop) {
            spawnSparks(sparkX, 0.85, sparkZ, 24, 0xff2e4c);
            spawnSparks(sparkX, 0.85, sparkZ, 24, 0x38d6ff);
          } else {
            spawnSparks(sparkX, 0.78, sparkZ, isDouble ? 32 : 18, isDouble ? 0x38d6ff : 0xffb830);
          }
          spawnWorldPop(
            sparkX,
            1.5,
            popZ(),
            isCop ? 'COP GAP!!' : isDouble ? 'DOUBLE GAP' : isRazor ? 'RAZOR PASS' : 'CLOSE CALL',
            `+${surgeAdd} MPH · +${gained.toLocaleString('en-GB')}`,
            isCop || isDouble ? 'cyan' : isRazor ? 'gold' : 'amber'
          );

          const pan = THREE.MathUtils.clamp((car.x - px) / 2.8, -1, 1);
          const intensity = THREE.MathUtils.clamp(1 - edgeGap / 1.55, 0.35, 1.0);
          const relFactor = THREE.MathUtils.clamp((pSpeedMph - car.speedMph) / 140, 0.6, 1.5);
          if (isCop) {
            sfxPolicePass(pan, relFactor);
          } else {
            sfxCloseCall(
              combo,
              isDouble,
              isRazor,
              pan,
              intensity,
              relFactor,
              car.type === 'lorry' || car.type === 'van',
              surgeMph
            );
          }

          triggerSpeedSurgeBadge(surgeAdd, isCop || isDouble);
          showCallout(
            isCop
              ? `COP GAP!! +18 MPH · +${gained.toLocaleString('en-GB')}`
              : isDouble
                ? `DOUBLE GAP!! +${surgeAdd} MPH · +${gained.toLocaleString('en-GB')} (x${combo})`
                : isRazor
                  ? `RAZOR PASS! +${surgeAdd} MPH · +${gained.toLocaleString('en-GB')} (x${combo})`
                  : `CLOSE CALL! +${surgeAdd} MPH · +${gained.toLocaleString('en-GB')} (x${combo})`,
            isCop || isDouble ? 'cyan' : isRazor ? 'gold' : 'amber'
          );
        }
      }

      if (car.z > 26) {
        releaseVehicle(car);
        traffic.splice(i, 1);
      }
    }

    if (draftTarget) {
      isDrafting = true;
      draftCharge = Math.min(1, draftCharge + dt * 0.72);
      if (draftCharge > draftTarget.draftPeak) draftTarget.draftPeak = draftCharge;
    } else {
      isDrafting = false;
      draftCharge = Math.max(0, draftCharge - dt * 0.55);
    }
  };

  // =========================================================================
  // INTERPOLATED RENDER LOOP (Zero Stutter on 60 / 120 / 144 / 240Hz!)
  // =========================================================================
  const ROAD_TEX_SCROLL = 20 / 390; // exact match to road length 390m & repeat 20
  let trailSampleAccum = 0;
  const TRAIL_SAMPLE_DT = 1 / 60;

  const drawFrame = (dt, nowSec, alpha) => {
    skyDomeUniforms.uTime.value = nowSec;

    // Gentle living motorway curve & rolling horizon crest (0 collision complexity!)
    const curvePhase = state === 'playing' ? elapsed : nowSec * 0.45;
    const targetCurveX = Math.sin(curvePhase * 0.14) * 0.00042 + Math.sin(curvePhase * 0.055) * 0.00018;
    const targetCurveY = Math.sin(curvePhase * 0.11 + 1.1) * 0.00009;
    curveUniforms.uCurveX.value = THREE.MathUtils.damp(curveUniforms.uCurveX.value, targetCurveX, 1.6, dt);
    curveUniforms.uCurveY.value = THREE.MathUtils.damp(curveUniforms.uCurveY.value, targetCurveY, 1.6, dt);

    // Smooth live 3-atmosphere weather transitions (zero GC, zero shader recompile!)
    rainStrength = THREE.MathUtils.damp(rainStrength, weatherCfg.rain, 3.8, dt);
    neonStrength = THREE.MathUtils.damp(neonStrength, weatherCfg.neon, 3.8, dt);
    const kW = 1 - Math.exp(-3.6 * dt);
    const kA = 1 - Math.exp(-4.0 * dt);
    scene.background.lerp(wTargetBg, kW);
    scene.fog.color.lerp(wTargetFog, kW);
    scene.fog.density = THREE.MathUtils.damp(scene.fog.density, weatherCfg.fogDensity, 3.4, dt);
    hemiLight.color.lerp(wTargetHemiSky, kW);
    hemiLight.groundColor.lerp(wTargetHemiGnd, kW);
    sunsetKey.color.lerp(wTargetKeyCol, kW);
    rimFill.color.lerp(wTargetRimCol, kW);
    roadMat.color.lerp(wTargetRoadCol, kW);
    roadMat.roughness = THREE.MathUtils.damp(roadMat.roughness, weatherCfg.roadRoughness, 3.4, dt);
    roadMat.metalness = THREE.MathUtils.damp(roadMat.metalness, weatherCfg.roadMetalness, 3.4, dt);
    roadMat.envMapIntensity = THREE.MathUtils.damp(roadMat.envMapIntensity, weatherCfg.roadEnvInt, 3.4, dt);
    roadMat.bumpScale = THREE.MathUtils.damp(roadMat.bumpScale, weatherCfg.roadBump, 3.4, dt);
    groundMat.color.lerp(wTargetGndCol, kW);
    catEyeMat.color.lerp(wTargetCatEye, kA);
    bulbMat.color.lerp(wTargetBulb, kA);
    lampHaloMat.uniforms.uColor.value.lerp(wTargetHalo, kA);
    lampHaloMat.uniforms.uOpacity.value = THREE.MathUtils.damp(lampHaloMat.uniforms.uOpacity.value, weatherCfg.haloOp, 4.0, dt);
    roadPoolMat.color.lerp(wTargetPool, kA);
    roadPoolMat.opacity = THREE.MathUtils.damp(roadPoolMat.opacity, weatherCfg.poolOp, 4.0, dt);
    gantryGreenMat.color.lerp(wTargetGantryA, kA);
    gantryAmberMat.color.lerp(wTargetGantryB, kA);
    for (let i = 0; i < gantrySignMats.length; i += 1) gantrySignMats[i].color.lerp(wTargetGantrySign, kA);
    bridgeCoronaMat.uniforms.uColor.value.lerp(wTargetBridgeCol, kW);
    bridgeCoronaMat.uniforms.uOpacity.value = THREE.MathUtils.damp(
      bridgeCoronaMat.uniforms.uOpacity.value,
      weatherCfg.bridgeCoronaOp + lightningVal * 0.25,
      5.0,
      dt
    );
    bridgePylonMat.color.lerp(wTargetBridgePylon, kW);
    bridgeBeaconMat.color.lerp(wTargetBridgeBeacon, kW);
    bridgeCableMat.color.lerp(wTargetBridgeCable, kW);
    bridgeDeckLightMat.color.lerp(wTargetBridgeDeck, kW);
    skyDomeUniforms.uZenith.value.lerp(wTargetZenith, kW);
    skyDomeUniforms.uUpper.value.lerp(wTargetUpper, kW);
    skyDomeUniforms.uMid.value.lerp(wTargetMid, kW);
    skyDomeUniforms.uHorizon.value.lerp(wTargetHorizon, kW);
    skyDomeUniforms.uSunBand.value.lerp(wTargetSunBand, kW);
    skyDomeUniforms.uSunGlow.value.lerp(wTargetSunGlow, kW);
    skyDomeUniforms.uSunDisc.value.lerp(wTargetSunDisc, kW);
    skyDomeUniforms.uCloudDark.value.lerp(wTargetCloudDark, kW);
    skyDomeUniforms.uCloudLit.value.lerp(wTargetCloudLit, kW);
    skyDomeUniforms.uSunVis.value = THREE.MathUtils.damp(skyDomeUniforms.uSunVis.value, weatherCfg.sunVis, 3.6, dt);
    skyDomeUniforms.uStarVis.value = THREE.MathUtils.damp(skyDomeUniforms.uStarVis.value, weatherCfg.starVis, 3.6, dt);
    skyDomeUniforms.uCloudCover.value = THREE.MathUtils.damp(skyDomeUniforms.uCloudCover.value, weatherCfg.cloudCover, 3.6, dt);
    skyDomeUniforms.uCloudSpeed.value = THREE.MathUtils.damp(skyDomeUniforms.uCloudSpeed.value, weatherCfg.cloudSpeed, 3.6, dt);
    skyDomeUniforms.uCloudMaxY.value = THREE.MathUtils.damp(skyDomeUniforms.uCloudMaxY.value, weatherCfg.cloudMaxY, 3.6, dt);
    skyDomeUniforms.uNeonBand.value = neonStrength;
    atmosUniforms.uMistTint.value.lerp(wTargetMist, kW);
    atmosUniforms.uRidgeDark.value.lerp(wTargetRidgeDark, kW);
    atmosUniforms.uRidgeLit.value.lerp(wTargetRidgeLit, kW);
    atmosUniforms.uRidgeRim.value.lerp(wTargetRidgeRim, kW);

    neonEdgeGroup.visible = neonStrength > 0.01;
    if (neonEdgeGroup.visible) {
      neonCyanStripMat.opacity = neonStrength;
      neonMagStripMat.opacity = neonStrength;
      neonCyanWashMat.opacity = neonStrength * 0.28;
      neonMagWashMat.opacity = neonStrength * 0.28;
    }
    for (let i = 0; i < gantryNeonBars.length; i += 1) gantryNeonBars[i].visible = neonEdgeGroup.visible;

    if (bloomPass) {
      bloomPass.strength = THREE.MathUtils.damp(bloomPass.strength, weatherCfg.bloomStrength, 3.8, dt);
      bloomPass.radius = THREE.MathUtils.damp(bloomPass.radius, weatherCfg.bloomRadius, 3.8, dt);
      bloomPass.threshold = THREE.MathUtils.damp(bloomPass.threshold, weatherCfg.bloomThreshold, 3.8, dt);
    }

    const simDt = state === 'crashing' ? dt * CRASH_TIMESCALE : dt;
    const activeCruise = state === 'playing' || state === 'title' || state === 'boot' || state === 'crashing';
    if (state === 'title' || state === 'boot') {
      px = 1.7 + Math.sin(nowSec * 0.42) * 0.3;
      prevPx = px;
      pLatVel = Math.cos(nowSec * 0.42) * 0.126;
      pSpeedMph = 116;
    }

    const renderPx = state === 'playing' ? THREE.MathUtils.lerp(prevPx, px, alpha) : px;

    // Scroll Road (exact lock + mod 1 wrap!), Streetlamps, Cat's-Eyes, Woodland, Gantries, Skyline & Tunnels
    const scrollMph = activeCruise ? pSpeedMph : 0;
    const worldDz = scrollMph * MPH_TO_WORLD * simDt;
    if (worldDz > 0) {
      roadTex.offset.y = (((roadTex.offset.y - worldDz * ROAD_TEX_SCROLL) % 1) + 1) % 1;
      roadRoughTex.offset.y = roadTex.offset.y;
      roadBumpTex.offset.y = roadTex.offset.y;

      catScrollOffset = (catScrollOffset + worldDz) % CAT_SPACING;
      updateCatEyes();
      updateTrees(worldDz);

      for (let i = 0; i < lampPairs.length; i += 1) {
        const l = lampPairs[i];
        l.position.z += worldDz;
        if (l.position.z > 28) l.position.z -= LAMP_COUNT * LAMP_SPACING;
      }
      for (let i = 0; i < gantries.length; i += 1) {
        const g = gantries[i];
        g.position.z += worldDz;
        if (g.position.z > 28) g.position.z -= 108 * gantries.length;
      }
      for (let i = 0; i < buildings.length; i += 1) {
        const b = buildings[i];
        b.position.z += worldDz * 0.55;
        if (b.position.z > 34) b.position.z -= 30 * 12;
      }

      if (state === 'playing' && !tunnelActive) {
        tunnelDistSinceLast += worldDz;
        if (tunnelDistSinceLast >= TUNNEL_INTERVAL_WORLD) {
          tunnelDistSinceLast -= TUNNEL_INTERVAL_WORLD;
          tunnelActive = true;
          tunnelGroup.position.z = TUNNEL_SPAWN_Z;
          tunnelGroup.visible = true;
        }
      }
      if (tunnelActive) {
        tunnelGroup.position.z += worldDz;
        const tz = tunnelGroup.position.z;
        for (let i = 0; i < lampPairs.length; i += 1) {
          const lz = lampPairs[i].position.z;
          lampPairs[i].visible = !(lz > tz - 75 && lz < tz + 75);
        }
        for (let i = 0; i < gantries.length; i += 1) {
          const gz = gantries[i].position.z;
          gantries[i].visible = !(gz > tz - 78 && gz < tz + 78);
        }
        if (tz > TUNNEL_EXIT_Z) {
          tunnelActive = false;
          tunnelGroup.visible = false;
          for (let i = 0; i < lampPairs.length; i += 1) lampPairs[i].visible = true;
          for (let i = 0; i < gantries.length; i += 1) gantries[i].visible = true;
        }
      }
    }

    inTunnel = tunnelActive && tunnelGroup.position.z > -70 && tunnelGroup.position.z < 75;
    tunnelFactor = THREE.MathUtils.damp(tunnelFactor, inTunnel ? 1.0 : 0.0, inTunnel ? 11.0 : 6.0, dt);

    if (rainStrength > 0.35 && state !== 'paused') {
      lightningTimer -= dt;
      if (lightningTimer <= 0) {
        lightningAge = 0;
        lightningTimer = 9.0 + Math.random() * 9.5;
        if (audioCtx && !muted && state === 'playing' && !inTunnel) {
          sfxThunder((Math.random() - 0.5) * 1.4, 0.25 + Math.random() * 0.65);
        }
      }
    }
    if (lightningAge < 0.75) {
      lightningAge += dt;
      const e1 = lightningAge < 0.07 ? lightningAge / 0.07 : Math.exp(-(lightningAge - 0.07) * 9.5);
      const e2 = lightningAge > 0.16 && lightningAge < 0.24 ? 0.78 * Math.sin(((lightningAge - 0.16) / 0.08) * Math.PI) : 0;
      lightningVal = Math.min(1, e1 + e2) * rainStrength * (1 - tunnelFactor * 0.85) * (prefersReduced ? 0.18 : 1.0);
    } else {
      lightningVal = 0;
    }

    skyDomeUniforms.uLightning.value = lightningVal;
    skyDomeUniforms.uTunnelDim.value = tunnelFactor;
    hemiLight.intensity = weatherCfg.hemiInt * (1 - tunnelFactor * 0.48) + lightningVal * 1.55;
    sunsetKey.intensity = weatherCfg.keyInt * (1 - tunnelFactor * 0.72) + lightningVal * 0.85;
    rimFill.intensity = weatherCfg.rimInt * (1 - tunnelFactor * 0.35) + lightningVal * 2.1;
    renderer.toneMappingExposure = THREE.MathUtils.damp(
      renderer.toneMappingExposure,
      weatherCfg.exposure + tunnelFactor * 0.09,
      6.0,
      dt
    );
    if (lightningVal > 0.005) {
      scene.fog.color.lerp(lightningFogTint, lightningVal * 0.38);
    }

    // Interpolate all pooled traffic positions, yaw & Police HDR wig-wag lightbars!
    for (let i = 0; i < traffic.length; i += 1) {
      const car = traffic[i];
      if (state === 'crashing') {
        car.z += Math.max(10, pSpeedMph - car.speedMph) * MPH_TO_WORLD * simDt;
      }
      const rx = state === 'playing' ? THREE.MathUtils.lerp(car.prevX, car.x, alpha) : car.x;
      const rz = state === 'playing' ? THREE.MathUtils.lerp(car.prevZ, car.z, alpha) : car.z;
      const ryaw = state === 'playing' ? THREE.MathUtils.lerp(car.prevYaw, car.yaw, alpha) : car.yaw;
      car.mesh.position.set(rx, 0, rz);
      car.mesh.rotation.y = ryaw;
      car.mesh.rotation.z = -ryaw * 0.45;
      if (car.type === 'police') {
        const phase = Math.floor((nowSec + car.driftPhase) * 10.5) & 7;
        const redOn = phase === 0 || phase === 2;
        const blueOn = phase === 4 || phase === 6;
        if (car.sirenRed) car.sirenRed.material = redOn ? policeRedOnMat : policeRedOffMat;
        if (car.sirenBlue) car.sirenBlue.material = blueOn ? policeBlueOnMat : policeBlueOffMat;
        if (car.sirenPoolR) car.sirenPoolR.visible = redOn;
        if (car.sirenPoolB) car.sirenPoolB.visible = blueOn;
      }
    }

    // Hero Car Suspension Physics (skipped during crashing spin)
    if (state !== 'crashing') {
      playerRoot.position.x = renderPx;
      playerBody.position.y = 0;
      const targetYaw = THREE.MathUtils.clamp(-pLatVel * 0.018, -0.22, 0.22);
      const targetRoll = THREE.MathUtils.clamp(pLatVel * 0.012, -0.14, 0.14);
      const targetPitch = isBoosting ? 0.035 : isBraking ? -0.042 : surgePulse * 0.024;
      playerBody.rotation.y = THREE.MathUtils.damp(playerBody.rotation.y, targetYaw, 13, dt);
      playerBody.rotation.z = THREE.MathUtils.damp(playerBody.rotation.z, targetRoll, 11, dt);
      pPitch = THREE.MathUtils.damp(pPitch, targetPitch, 9, dt);
      playerBody.rotation.x = pPitch;
    }

    // Live 3D Specular Sheen Flash when swapping Paint Specs or Car Models!
    if (specFlash > 0) {
      specFlash = Math.max(0, specFlash - dt * 2.1);
      const p = 1 - specFlash;
      specFlashLight.position.set(-2.4 + p * 4.8, 2.15, -2.2 + p * 4.4);
      specFlashLight.intensity = Math.sin(p * Math.PI) * 28;
      pPaintMat.emissive.setHex(getActivePaint().body);
      pPaintMat.emissiveIntensity = Math.sin(p * Math.PI) * 0.38;
    } else {
      specFlashLight.intensity = 0;
      pPaintMat.emissiveIntensity = 0;
    }

    // Spin forged alloy wheels + front wheel steering toe!
    if (scrollMph > 0) {
      for (let i = 0; i < pWheels.length; i += 1) {
        pWheels[i].rotation.x -= scrollMph * simDt * 0.26;
      }
    }
    const frontSteerAng = THREE.MathUtils.clamp(-pLatVel * 0.014, -0.22, 0.22);
    pWheels[0].rotation.y = frontSteerAng;
    pWheels[1].rotation.y = frontSteerAng;

    // High-Beam Double-Flash Envelope (F / Shift / BEAM)
    if (highBeamCooldown > 0) highBeamCooldown = Math.max(0, highBeamCooldown - dt);
    if (highBeamTimer > 0) {
      highBeamTimer = Math.max(0, highBeamTimer - dt);
      const t = 0.44 - highBeamTimer;
      let env = 0;
      if (t < 0.11) env = Math.sin((t / 0.11) * Math.PI);
      else if (t >= 0.18 && t < 0.31) env = Math.sin(((t - 0.18) / 0.13) * Math.PI);
      else if (t >= 0.31) env = Math.max(0, 1 - (t - 0.31) / 0.13) * 0.25;
      highBeamMat.opacity = env * 0.88;
      pHeadMat.color.copy(pHeadBaseCol).lerp(pHeadFlashCol, env);
    } else if (highBeamMat.opacity !== 0) {
      highBeamMat.opacity = 0;
      pHeadMat.color.copy(pHeadBaseCol);
    }

    // HDR Taillights, Full-Width Brake Flare & Car-Specific Nitro Flames
    pTailMat.color.copy(isBraking ? pBrakeHdrCol : pTailHdrCol);
    pTailBridgeMat.color.setRGB(isBraking ? 4.2 : 1.9, isBraking ? 0.12 : 0.05, isBraking ? 0.2 : 0.1);
    pTailGlow.scale.setScalar(isBraking ? 1.45 : 1.0);
    pHighBrakeMat.color.setRGB(isBraking ? 4.8 : 0.45, isBraking ? 0.16 : 0.05, isBraking ? 0.28 : 0.09);

    const flameActive = isBoosting || surgePulse > 0.28;
    const targetFlame = isBoosting ? 0.94 : surgePulse > 0.28 ? surgePulse * 0.78 : 0;
    nitroFlameOuterMat.opacity = THREE.MathUtils.damp(nitroFlameOuterMat.opacity, targetFlame, 16, dt);
    nitroFlameCoreMat.opacity = THREE.MathUtils.damp(nitroFlameCoreMat.opacity, targetFlame, 16, dt);
    nitroGroundPoolMat.opacity = THREE.MathUtils.damp(nitroGroundPoolMat.opacity, flameActive ? 0.72 : 0, 14, dt);
    const fScale = 0.85 + Math.sin(nowSec * 52) * 0.3;
    for (let i = 0; i < nitroFlames.length; i += 1) {
      const bs = nitroFlames[i].userData.baseScale || 1;
      nitroFlames[i].scale.set(bs, bs, bs * fScale);
    }

    // Frame-Rate-Independent Taillight Ribbon Trails
    const ta = getActiveModel().trailAnchor;
    const trailVis =
      state === 'playing'
        ? THREE.MathUtils.clamp((pSpeedMph - 115) / 90, 0.18, 1.0)
        : 0.22;
    const trR = isBoosting ? 0.35 : 2.1;
    const trG = isBoosting ? 1.45 : 0.12;
    const trB = isBoosting ? 2.4 : 0.24;
    trailSampleAccum += simDt;
    const shiftTrail = trailSampleAccum >= TRAIL_SAMPLE_DT;
    if (shiftTrail) trailSampleAccum %= TRAIL_SAMPLE_DT;

    for (let t = 0; t < tailTrails.length; t += 1) {
      const tr = tailTrails[t];
      if (shiftTrail) {
        for (let i = TRAIL_SEGS - 1; i > 0; i -= 1) {
          tr.ptsX[i] = tr.ptsX[i - 1];
          tr.ptsZ[i] = tr.ptsZ[i - 1] + Math.max(0.16, worldDz * 0.88);
        }
      } else {
        for (let i = 1; i < TRAIL_SEGS; i += 1) {
          tr.ptsZ[i] += worldDz * 0.88;
        }
      }
      tr.ptsX[0] = renderPx + tr.xOff;
      tr.ptsZ[0] = ta.z;

      for (let i = 0; i < TRAIL_SEGS; i += 1) {
        const fade = Math.pow(1 - i / (TRAIL_SEGS - 1), 1.8) * trailVis;
        const hw = 0.042 * (1 - i / (TRAIL_SEGS * 1.3));
        const vi = i * 6;
        tr.posArr[vi] = tr.ptsX[i] - hw;
        tr.posArr[vi + 1] = ta.y;
        tr.posArr[vi + 2] = tr.ptsZ[i];
        tr.posArr[vi + 3] = tr.ptsX[i] + hw;
        tr.posArr[vi + 4] = ta.y;
        tr.posArr[vi + 5] = tr.ptsZ[i];

        tr.colArr[vi] = trR * fade;
        tr.colArr[vi + 1] = trG * fade;
        tr.colArr[vi + 2] = trB * fade;
        tr.colArr[vi + 3] = trR * fade;
        tr.colArr[vi + 4] = trG * fade;
        tr.colArr[vi + 5] = trB * fade;
      }
      tr.geo.attributes.position.needsUpdate = true;
      tr.geo.attributes.color.needsUpdate = true;
    }

    // Instanced Wind & Slipstream Speed Streaks (shifts golden-cyan while drafting!)
    const streakIntensity =
      state === 'playing'
        ? Math.max(
            THREE.MathUtils.clamp((pSpeedMph - 132) / 80, 0, 1),
            slipstreamTimer > 0 ? 0.85 : 0,
            draftCharge * 0.95
          )
        : 0;
    streakMat.color.copy(streakBaseCol).lerp(streakDraftCol, Math.min(1, draftCharge * 1.15));
    streakMat.opacity = streakIntensity * 0.56;
    if (streakMat.opacity > 0.01) {
      const sz = pSpeedMph * MPH_TO_WORLD * 1.45 * simDt;
      const zScale = 1 + surgePulse * 1.35 + (isBoosting ? 0.55 : 0);
      for (let i = 0; i < STREAK_COUNT; i += 1) {
        const s = streakData[i];
        s.z += sz;
        if (s.z > 10) s.z = -90 - Math.random() * 20;
        const sxPos = s.slip ? renderPx + s.x : s.x;
        catDummy.position.set(sxPos, s.y, s.z);
        catDummy.scale.set(1, 1, zScale);
        catDummy.updateMatrix();
        streakMesh.setMatrixAt(i, catDummy.matrix);
      }
      catDummy.scale.set(1, 1, 1);
      streakMesh.instanceMatrix.needsUpdate = true;
    }

    // Spark Particles (only touch GPU buffer when sparks are live!)
    let dirtySparks = false;
    for (let i = 0; i < SPARK_COUNT; i += 1) {
      if (sparkLife[i] > 0) {
        sparkLife[i] -= simDt * 1.9;
        if (sparkLife[i] <= 0) {
          sparkLife[i] = 0;
          sparkPos[i * 3 + 1] = -999;
        } else {
          sparkVel[i].y -= 16 * simDt;
          sparkPos[i * 3] += sparkVel[i].x * simDt;
          sparkPos[i * 3 + 1] += sparkVel[i].y * simDt;
          sparkPos[i * 3 + 2] += sparkVel[i].z * simDt;
        }
        dirtySparks = true;
      }
    }
    if (dirtySparks) sparkGeo.attributes.position.needsUpdate = true;

    // =========================================================================
    // CAMERA: SHOWROOM ORBIT <-> SLOW-MO CRASH ORBIT <-> CHASE / BONNET / BUMPER
    // =========================================================================
    shakeMag *= Math.exp(-7.5 * dt);
    if (shakeMag < 0.002) shakeMag = 0;

    if (state === 'title' || state === 'boot') {
      const orbit = Math.sin(nowSec * 0.24);
      const rigX = isNarrow
        ? renderPx - 2.6
        : THREE.MathUtils.clamp(renderPx - 3.35 - orbit * 0.85, -6.2, -1.6);
      const rigY = isNarrow ? 1.85 : 1.62 + Math.sin(nowSec * 0.36) * 0.1;
      const rigZ = isNarrow ? 6.2 : 5.65 + orbit * 1.1;
      const lX = isNarrow ? renderPx : renderPx - 0.52;
      const lY = isNarrow ? 0.28 : 0.62;
      const lZ = -1.1;

      camPosX = THREE.MathUtils.damp(camPosX, rigX, 5.5, dt);
      camPosY = THREE.MathUtils.damp(camPosY, rigY, 5.5, dt);
      camPosZ = THREE.MathUtils.damp(camPosZ, rigZ, 5.5, dt);
      camLookX = THREE.MathUtils.damp(camLookX, lX, 5.5, dt);
      camLookY = THREE.MathUtils.damp(camLookY, lY, 5.5, dt);
      camLookZ = THREE.MathUtils.damp(camLookZ, lZ, 5.5, dt);

      const showroomFov = isNarrow ? 50 : 45;
      if (Math.abs(camera.fov - showroomFov) > 0.04) {
        camera.fov = THREE.MathUtils.damp(camera.fov, showroomFov, 5, dt);
        camera.updateProjectionMatrix();
      }
      camera.position.set(camPosX, camPosY, camPosZ);
      camera.lookAt(camLookX, camLookY, camLookZ);
    } else if (state === 'crashing') {
      crashVelY -= 12 * simDt;
      crashPosY = Math.max(0, crashPosY + crashVelY * simDt);
      playerRoot.position.x = THREE.MathUtils.clamp(
        playerRoot.position.x + crashVelX * simDt,
        -ROAD_HALF_DRIVE,
        ROAD_HALF_DRIVE
      );
      playerBody.position.y = crashPosY;
      playerBody.rotation.y += crashSpinDir * 5.2 * simDt;
      playerBody.rotation.z += crashSpinDir * 1.45 * simDt;
      if (crashTimer > crashSparkBeat + 0.2) {
        crashSparkBeat = crashTimer;
        spawnSparks(playerRoot.position.x, 0.45 + crashPosY, -0.6, 28, 0xffb830);
      }
      const t = Math.min(1, crashTimer / CRASH_SLOWMO_DUR);
      const ease = 1 - Math.pow(1 - t, 3);
      const ang = crashSpinDir * ease * 1.35;
      const rad = THREE.MathUtils.lerp(6.4, 5.1, ease);
      const orbitX = playerRoot.position.x + Math.sin(ang) * rad;
      const orbitY = THREE.MathUtils.lerp(Math.max(1.5, crashStartCamY), 2.35, ease);
      const orbitZ = Math.cos(ang) * rad;
      const trauma = shakeMag * shakeMag;
      const sx =
        trauma > 0 && !prefersReduced
          ? (Math.sin(nowSec * 68) * 0.6 + (Math.random() - 0.5) * 0.4) * trauma * 0.52
          : 0;
      const sy =
        trauma > 0 && !prefersReduced
          ? (Math.cos(nowSec * 57) * 0.6 + (Math.random() - 0.5) * 0.4) * trauma * 0.42
          : 0;
      camera.position.set(
        THREE.MathUtils.lerp(crashStartCamX, orbitX, Math.min(1, ease * 1.6)) + sx,
        orbitY + sy,
        THREE.MathUtils.lerp(crashStartCamZ, orbitZ, Math.min(1, ease * 1.6))
      );
      camera.lookAt(playerRoot.position.x, 0.78 + crashPosY * 0.5, 0);
      if (Math.abs(camera.fov - 58) > 0.1) {
        camera.fov = THREE.MathUtils.damp(camera.fov, 58, 6, dt);
        camera.updateProjectionMatrix();
      }
    } else {
      const speedNorm = THREE.MathUtils.clamp((pSpeedMph - 95) / 163, 0, 1);
      const targetFov =
        (camModeIdx === 0 ? 56 : camModeIdx === 1 ? 64 : 68) +
        speedNorm * (camModeIdx === 0 ? 21 : camModeIdx === 1 ? 24 : 26) +
        surgePulse * 6.5;
      const targetCamX = camModeIdx === 0 ? renderPx * 0.8 : renderPx;
      const targetCamY =
        camModeIdx === 0 ? (isNarrow ? 2.75 : 2.28) : camModeIdx === 1 ? 1.03 : 0.44;
      const targetCamZ =
        camModeIdx === 0
          ? (isNarrow ? 7.6 : 6.35) + surgePulse * 0.44 + (isBoosting ? 0.56 : isBraking ? -0.32 : 0)
          : camModeIdx === 1
            ? -0.98
            : -2.26;
      const targetLookX =
        (camModeIdx === 0 ? renderPx * 0.88 : renderPx) + curveUniforms.uCurveX.value * 900;
      const targetLookY = camModeIdx === 0 ? 1.02 : camModeIdx === 1 ? 0.66 : 0.56;
      const targetLookZ = camModeIdx === 0 ? -36 : camModeIdx === 1 ? -34 : -42;

      if (camSwoopT < 1) {
        camSwoopT = Math.min(1, camSwoopT + dt / 0.88);
        const e =
          camSwoopT < 0.5
            ? 4 * camSwoopT * camSwoopT * camSwoopT
            : 1 - Math.pow(-2 * camSwoopT + 2, 3) / 2;
        camPosX = THREE.MathUtils.lerp(swoopFromPos.x, targetCamX, e);
        camPosY = THREE.MathUtils.lerp(swoopFromPos.y, targetCamY, e);
        camPosZ = THREE.MathUtils.lerp(swoopFromPos.z, targetCamZ, e);
        camLookX = THREE.MathUtils.lerp(swoopFromLook.x, targetLookX, e);
        camLookY = THREE.MathUtils.lerp(swoopFromLook.y, targetLookY, e);
        camLookZ = THREE.MathUtils.lerp(swoopFromLook.z, targetLookZ, e);
        camera.fov = THREE.MathUtils.lerp(swoopFromFov, targetFov, e);
        camera.updateProjectionMatrix();
      } else if (camModeIdx === 0) {
        const fovDamp = targetFov > camera.fov ? 11.0 : 5.5;
        if (Math.abs(camera.fov - targetFov) > 0.04) {
          camera.fov = THREE.MathUtils.damp(camera.fov, targetFov, fovDamp, dt);
          camera.updateProjectionMatrix();
        }
        camPosX = THREE.MathUtils.damp(camPosX, targetCamX, 10.5, dt);
        camPosY = THREE.MathUtils.damp(camPosY, targetCamY, 7.5, dt);
        camPosZ = THREE.MathUtils.damp(camPosZ, targetCamZ, 7.5, dt);
        camLookX = THREE.MathUtils.damp(camLookX, targetLookX, 13.0, dt);
        camLookY = THREE.MathUtils.damp(camLookY, targetLookY, 7.5, dt);
        camLookZ = THREE.MathUtils.damp(camLookZ, targetLookZ, 7.5, dt);
      } else {
        if (Math.abs(camera.fov - targetFov) > 0.04) {
          camera.fov = THREE.MathUtils.damp(camera.fov, targetFov, targetFov > camera.fov ? 11.0 : 5.5, dt);
          camera.updateProjectionMatrix();
        }
        camPosX = targetCamX;
        camPosY = targetCamY + (isBoosting ? 0.015 : isBraking ? -0.025 : 0);
        camPosZ = targetCamZ;
        camLookX = THREE.MathUtils.damp(camLookX, targetLookX, 22, dt);
        camLookY = targetLookY;
        camLookZ = targetLookZ;
      }

      const trauma = shakeMag * shakeMag;
      const sx =
        trauma > 0 && !prefersReduced
          ? (Math.sin(nowSec * 68) * 0.6 + (Math.random() - 0.5) * 0.4) * trauma * (camModeIdx === 0 ? 0.52 : 0.24)
          : 0;
      const sy =
        trauma > 0 && !prefersReduced
          ? (Math.cos(nowSec * 57) * 0.6 + (Math.random() - 0.5) * 0.4) * trauma * (camModeIdx === 0 ? 0.42 : 0.18)
          : 0;

      camera.position.set(camPosX + sx, camPosY + sy, camPosZ);
      camera.lookAt(camLookX, camLookY, camLookZ);

      if (!prefersReduced) {
        const targetCamRoll = THREE.MathUtils.clamp(
          -pLatVel * (camModeIdx === 0 ? 0.0022 : 0.0038),
          -0.048,
          0.048
        );
        camRoll = THREE.MathUtils.damp(camRoll, targetCamRoll, 9.5, dt);
        camera.rotation.z += camRoll;
      }
    }

    curveUniforms.uCamZ.value = camera.position.z;
    camera.updateMatrixWorld();

    // Instanced 3D Rain Streaks & Wheel Water-Spray Plumes (billboard-locked after camera update!)
    const rainVis = rainStrength * (1 - tunnelFactor);
    rainMesh.visible = rainVis > 0.02;
    if (rainMesh.visible) {
      rainMat.opacity = rainVis * 0.42;
      const spdNorm = THREE.MathUtils.clamp((scrollMph - 70) / 188, 0, 1);
      const streakLen = 1.9 + spdNorm * 4.4;
      const pitchX = THREE.MathUtils.lerp(0.68, 0.19, spdNorm);
      const crossX = Math.sin(nowSec * 0.7) * 0.06;
      const advZ = Math.max(8, scrollMph * MPH_TO_WORLD * 1.18) * simDt;
      for (let i = 0; i < RAIN_COUNT; i += 1) {
        rainY[i] -= rainSpd[i] * simDt;
        rainZ[i] += advZ;
        if (rainY[i] < -0.5 || rainZ[i] > 10) {
          rainX[i] = renderPx + (Math.random() - 0.5) * 32;
          rainY[i] = 9 + Math.random() * 6;
          rainZ[i] = -78 + Math.random() * 62;
        }
        weatherDummy.position.set(rainX[i], rainY[i], rainZ[i]);
        weatherDummy.rotation.set(pitchX, crossX, 0);
        weatherDummy.scale.set(1, 1, streakLen);
        weatherDummy.updateMatrix();
        rainMesh.setMatrixAt(i, weatherDummy.matrix);
      }
      rainMesh.instanceMatrix.needsUpdate = true;
    }

    sprayMesh.visible = rainStrength > 0.04;
    if (sprayMesh.visible) {
      if (scrollMph > 40) {
        spraySpawnAccum += simDt * (46 + (scrollMph / 245) * 44) * rainStrength;
        while (spraySpawnAccum >= 1) {
          spraySpawnAccum -= 1;
          const side = Math.random() < 0.5 ? -1 : 1;
          emitSpray(
            renderPx + side * (0.93 + Math.random() * 0.14),
            0.16 + Math.random() * 0.14,
            1.78 + Math.random() * 0.35,
            side * (0.65 + Math.random() * 1.0),
            0.65 + Math.random() * 1.15,
            14 + (scrollMph / 245) * 16,
            0.85 + Math.random() * 0.65,
            0.34 + Math.random() * 0.22,
            0.46,
            0.34,
            0.52
          );
        }
        for (let t = 0; t < traffic.length; t += 1) {
          const car = traffic[t];
          if (car.z < -115 || car.z > 10 || Math.random() > 0.42 * rainStrength) continue;
          const track = car.type === 'lorry' ? 1.06 : car.type === 'sedan' || car.type === 'police' ? 0.88 : 0.94;
          const rearZ = car.type === 'lorry' ? 3.65 : car.type === 'van' ? 1.52 : car.type === 'suv' ? 1.38 : 1.28;
          const side = Math.random() < 0.5 ? -1 : 1;
          const big = car.type === 'lorry';
          emitSpray(
            car.x + side * track,
            big ? 0.28 : 0.18,
            car.z + rearZ + 0.35,
            side * (0.5 + Math.random() * 0.9),
            big ? 1.1 + Math.random() * 1.3 : 0.55 + Math.random() * 0.8,
            10 + Math.random() * 9,
            big ? 1.85 + Math.random() * 1.1 : 0.9 + Math.random() * 0.55,
            big ? 0.48 : 0.32,
            0.36,
            0.3,
            0.44
          );
        }
      }

      const cx = curveUniforms.uCurveX.value;
      const cy = curveUniforms.uCurveY.value;
      const cz = camera.position.z;
      weatherDummy.quaternion.copy(camera.quaternion);
      for (let i = 0; i < SPRAY_COUNT; i += 1) {
        if (sprayLife[i] <= 0) continue;
        sprayLife[i] -= simDt;
        if (sprayLife[i] <= 0) {
          sprayLife[i] = 0;
          weatherDummy.position.set(0, -100, 0);
          weatherDummy.scale.setScalar(0);
          weatherDummy.updateMatrix();
          sprayMesh.setMatrixAt(i, weatherDummy.matrix);
          weatherTmpCol.setRGB(0, 0, 0);
          sprayMesh.setColorAt(i, weatherTmpCol);
          continue;
        }
        sprayX[i] += sprayVX[i] * simDt;
        sprayY[i] += sprayVY[i] * simDt;
        sprayZ[i] += sprayVZ[i] * simDt;
        const u = 1 - sprayLife[i] / sprayMax[i];
        const dz = Math.min(0, sprayZ[i] - cz);
        const d2 = dz * dz;
        const distFade = Math.max(0, 1 - Math.abs(sprayZ[i]) / 98);
        const alpha = Math.sin(u * Math.PI) * (1 - u * 0.45) * distFade * rainStrength * 0.46;
        weatherDummy.position.set(sprayX[i] + cx * d2, sprayY[i] + cy * d2, sprayZ[i]);
        weatherDummy.scale.setScalar(spraySz[i] * (0.65 + u * 1.55));
        weatherDummy.updateMatrix();
        sprayMesh.setMatrixAt(i, weatherDummy.matrix);
        weatherTmpCol.setRGB(sprayR[i] * alpha, sprayG[i] * alpha, sprayB[i] * alpha);
        sprayMesh.setColorAt(i, weatherTmpCol);
      }
      sprayMesh.instanceMatrix.needsUpdate = true;
      if (sprayMesh.instanceColor) sprayMesh.instanceColor.needsUpdate = true;
    }

    updateWorldPops(dt);

    if (state === 'playing') {
      updateEngineAudio(pSpeedMph, isBoosting, true, surgeMph, surgePulse, dt, inTunnel, currentWeather, isBraking);
      updateHud();
      renderRadar(renderPx, nowSec);
    } else {
      updateEngineAudio(0, false, false, 0, 0, dt, false, currentWeather, false);
    }

    if (composer) composer.render();
    else renderer.render(scene, camera);
  };

  // =========================================================================
  // CINEMATIC IGNITION SPLASH SEQUENCE (#boot-screen)
  // =========================================================================
  let bootProgress = 0;
  let bootFinished = false;

  const finishBoot = () => {
    if (bootFinished) return;
    bootFinished = true;
    setMode('title');
    if (bootScreenEl) {
      bootScreenEl.classList.add('is-done');
      window.setTimeout(() => {
        if (bootScreenEl) bootScreenEl.hidden = true;
        if (driverInput && !driverInput.value.trim() && state === 'title') {
          driverInput.focus();
        }
      }, 620);
    }
  };

  const updateBoot = (dt) => {
    if (bootFinished) return;
    const dur = prefersReduced ? 0.25 : 1.35;
    bootProgress = Math.min(1, bootProgress + dt / dur);
    // Slight 1st->2nd gear rev dip around 55% for authentic supercar ignition feel
    const revCurve =
      bootProgress < 0.55
        ? Math.pow(bootProgress / 0.55, 0.78) * 0.68
        : 0.52 + Math.pow((bootProgress - 0.55) / 0.45, 0.75) * 0.48;
    const rpmVal = Math.round(850 + revCurve * 8350);

    if (bootBarEl) bootBarEl.style.transform = `scaleX(${Math.min(1, revCurve).toFixed(3)})`;
    if (bootRpmEl) bootRpmEl.textContent = `${rpmVal.toLocaleString('en-GB')} RPM`;
    if (bootStatusEl) {
      bootStatusEl.textContent =
        bootProgress < 0.35
          ? '01 // CALIBRATING SHADERS & PMREM'
          : bootProgress < 0.68
            ? '02 // MAPPING M1 WET ASPHALT'
            : bootProgress < 0.92
              ? '03 // SYNCING CLOUDFLARE D1 GRID'
              : '04 // IGNITION READY';
    }
    if (bootProgress >= 1) finishBoot();
  };

  // =========================================================================
  // RESIZE, INPUTS, AUDIO TOGGLE & LIVE SCORE SUBMISSION
  // =========================================================================
  let viewW = Math.max(300, mount.clientWidth || window.innerWidth);
  let viewH = Math.max(400, mount.clientHeight || window.innerHeight);

  const onResize = () => {
    viewW = Math.max(300, mount.clientWidth || window.innerWidth);
    viewH = Math.max(400, mount.clientHeight || window.innerHeight);
    isNarrow = viewW < 820;
    camera.aspect = viewW / viewH;
    camera.updateProjectionMatrix();
    renderer.setSize(viewW, viewH);
    const bw = Math.max(128, Math.floor(viewW * 0.5));
    const bh = Math.max(128, Math.floor(viewH * 0.5));
    if (!composer) setupComposer(viewW, viewH);
    else {
      composer.setSize(viewW, viewH);
      // CRITICAL: call bloomPass.setSize (NOT .resolution.set!) so HalfFloat mip FBOs stay half-res!
      if (bloomPass) bloomPass.setSize(bw, bh);
    }
  };
  onResize();
  window.addEventListener('resize', onResize, { passive: true });

  // Force-compile ALL 42 pooled vehicles (incl. Police), all 4 player chassis, tunnels, rain, spray & Bloom FBOs behind #boot-screen!
  try {
    const savedVis = [];
    const savedPos = [];
    const savedMats = [];
    Object.values(carModelGroups).forEach((grp) => {
      savedVis.push([grp, grp.visible]);
      grp.visible = true;
    });
    const poolGroups = Object.values(TRAFFIC_POOL);
    for (let g = 0; g < poolGroups.length; g += 1) {
      const bucket = poolGroups[g];
      for (let i = 0; i < bucket.length; i += 1) {
        const car = bucket[i];
        savedVis.push([car.mesh, car.mesh.visible]);
        car.mesh.visible = true;
        if (i === 0) {
          savedPos.push([car.mesh, car.mesh.position.x, car.mesh.position.y, car.mesh.position.z]);
          car.mesh.position.set((g - (poolGroups.length - 1) * 0.5) * 3.0, 0, -32);
          if (car.tailMeshes.length > 0) {
            savedMats.push([car.tailMeshes[0], car.tailMeshes[0].material]);
            car.tailMeshes[0].material = trafficBrakeMat;
          }
          if (car.blinkL) {
            savedMats.push([car.blinkL, car.blinkL.material]);
            car.blinkL.material = blinkerOnMat;
          }
          if (car.blinkR) {
            savedMats.push([car.blinkR, car.blinkR.material]);
            car.blinkR.material = blinkerOnMat;
          }
          if (car.sirenRed) {
            savedMats.push([car.sirenRed, car.sirenRed.material]);
            car.sirenRed.material = policeRedOnMat;
          }
          if (car.sirenBlue) {
            savedMats.push([car.sirenBlue, car.sirenBlue.material]);
            car.sirenBlue.material = policeBlueOnMat;
          }
          if (car.sirenPoolR) {
            savedVis.push([car.sirenPoolR, car.sirenPoolR.visible]);
            car.sirenPoolR.visible = true;
          }
          if (car.sirenPoolB) {
            savedVis.push([car.sirenPoolB, car.sirenPoolB.visible]);
            car.sirenPoolB.visible = true;
          }
        }
      }
    }
    const prevFlameO = nitroFlameOuterMat.opacity;
    const prevFlameC = nitroFlameCoreMat.opacity;
    const prevNitroP = nitroGroundPoolMat.opacity;
    const prevHighBeam = highBeamMat.opacity;
    const prevStreakOp = streakMat.opacity;
    const prevTunnelV = tunnelGroup.visible;
    const prevRainV = rainMesh.visible;
    const prevSprayV = sprayMesh.visible;
    const prevNeonV = neonEdgeGroup.visible;
    nitroFlameOuterMat.opacity = 0.01;
    nitroFlameCoreMat.opacity = 0.01;
    nitroGroundPoolMat.opacity = 0.01;
    highBeamMat.opacity = 0.01;
    streakMat.opacity = 0.01;
    tunnelGroup.visible = true;
    rainMesh.visible = true;
    sprayMesh.visible = true;
    neonEdgeGroup.visible = true;

    renderer.compile(scene, camera);
    if (composer) composer.render();
    else renderer.render(scene, camera);

    nitroFlameOuterMat.opacity = prevFlameO;
    nitroFlameCoreMat.opacity = prevFlameC;
    nitroGroundPoolMat.opacity = prevNitroP;
    highBeamMat.opacity = prevHighBeam;
    streakMat.opacity = prevStreakOp;
    tunnelGroup.visible = prevTunnelV;
    rainMesh.visible = prevRainV;
    sprayMesh.visible = prevSprayV;
    neonEdgeGroup.visible = prevNeonV;
    for (let i = 0; i < savedMats.length; i += 1) savedMats[i][0].material = savedMats[i][1];
    for (let i = 0; i < savedPos.length; i += 1) {
      savedPos[i][0].position.set(savedPos[i][1], savedPos[i][2], savedPos[i][3]);
    }
    for (let i = 0; i < savedVis.length; i += 1) savedVis[i][0].visible = savedVis[i][1];
  } catch {
    // ignore fallback
  }

  const toggleMute = () => {
    muted = !muted;
    if (btnMute) {
      btnMute.textContent = muted ? 'MUTED' : 'SFX';
      btnMute.setAttribute('aria-pressed', muted ? 'true' : 'false');
    }
    if (btnShowroomMute) {
      btnShowroomMute.textContent = muted ? 'SFX OFF' : 'SFX ON';
      btnShowroomMute.setAttribute('aria-pressed', muted ? 'true' : 'false');
    }
    if (muted) updateEngineAudio(0, false, false, 0, 0, FIXED_DT);
  };

  window.addEventListener('keydown', (ev) => {
    if (state === 'boot' && bootProgress > 0.3) {
      finishBoot();
      return;
    }
    if (document.activeElement && document.activeElement.tagName === 'INPUT') return;

    if (ev.code === 'ArrowLeft' || ev.code === 'KeyA') {
      keys.left = true;
      lastSteerDir = -1;
      if (state === 'playing') ev.preventDefault();
    } else if (ev.code === 'ArrowRight' || ev.code === 'KeyD') {
      keys.right = true;
      lastSteerDir = 1;
      if (state === 'playing') ev.preventDefault();
    } else if (ev.code === 'ArrowUp' || ev.code === 'KeyW' || ev.code === 'Space') {
      ev.preventDefault();
      if (state === 'title') startRun();
      else if (state === 'playing') keys.nitro = true;
    } else if (ev.code === 'ArrowDown' || ev.code === 'KeyS') {
      keys.brake = true;
      if (state === 'playing') ev.preventDefault();
    } else if (ev.code === 'KeyR' && (state === 'gameover' || state === 'paused' || state === 'crashing')) {
      ev.preventDefault();
      startRun();
    } else if (ev.code === 'Escape' || ev.code === 'KeyP') {
      if (boardModal && !boardModal.hidden) closeBoard();
      else if (state === 'playing' || state === 'paused') {
        ev.preventDefault();
        togglePause();
      }
    } else if ((ev.code === 'KeyF' || ev.code === 'ShiftLeft' || ev.code === 'ShiftRight') && !ev.repeat) {
      flashHighBeams();
    } else if (ev.code === 'KeyC' && !ev.repeat) {
      cycleCamera();
    } else if (ev.code === 'KeyV' && !ev.repeat) {
      cycleWeather();
    } else if (ev.code === 'KeyM' && !ev.repeat) {
      toggleMute();
    }
  });

  window.addEventListener('blur', () => {
    keys.left = false;
    keys.right = false;
    keys.nitro = false;
    keys.brake = false;
    steerHoldTime = 0;
    prevSteerInput = 0;
  });

  window.addEventListener('keyup', (ev) => {
    if (ev.code === 'ArrowLeft' || ev.code === 'KeyA') keys.left = false;
    else if (ev.code === 'ArrowRight' || ev.code === 'KeyD') keys.right = false;
    else if (ev.code === 'ArrowUp' || ev.code === 'KeyW' || ev.code === 'Space') keys.nitro = false;
    else if (ev.code === 'ArrowDown' || ev.code === 'KeyS') keys.brake = false;
  });

  const bindHold = (el, keyName, dir = 0) => {
    if (!el) return;
    el.addEventListener('pointerdown', (ev) => {
      ev.preventDefault();
      keys[keyName] = true;
      if (dir !== 0) lastSteerDir = dir;
    });
    const stop = () => {
      keys[keyName] = false;
    };
    el.addEventListener('pointerup', stop);
    el.addEventListener('pointerleave', stop);
    el.addEventListener('pointercancel', stop);
  };
  bindHold(touchLeft, 'left', -1);
  bindHold(touchRight, 'right', 1);
  bindHold(touchNitro, 'nitro', 0);
  bindHold(touchBrake, 'brake', 0);
  if (touchBeam) {
    touchBeam.addEventListener('pointerdown', (ev) => {
      ev.preventDefault();
      flashHighBeams();
    });
  }

  if (bootScreenEl) {
    bootScreenEl.addEventListener('click', () => {
      if (bootProgress > 0.25) finishBoot();
    });
  }

  for (let i = 0; i < specTileEls.length; i += 1) {
    specTileEls[i].addEventListener('click', () => {
      applyCarSpec(specTileEls[i].getAttribute('data-car-spec') || 'crimson', true);
    });
  }
  for (let i = 0; i < modelTileEls.length; i += 1) {
    modelTileEls[i].addEventListener('click', () => {
      applyCarModel(modelTileEls[i].getAttribute('data-car-model') || 'm4', true);
    });
  }
  for (let i = 0; i < weatherTileEls.length; i += 1) {
    weatherTileEls[i].addEventListener('click', () => {
      applyWeather(weatherTileEls[i].getAttribute('data-weather') || 'dusk', false);
    });
  }
  if (btnCam) btnCam.addEventListener('click', cycleCamera);

  if (launchForm) {
    launchForm.addEventListener('submit', (ev) => {
      ev.preventDefault();
      startRun();
    });
  }
  if (driverInput) {
    driverInput.addEventListener('input', () => {
      driverInput.classList.remove('is-error');
      if (nameErrorEl) nameErrorEl.textContent = '';
    });
  }
  if (btnRetry) btnRetry.addEventListener('click', startRun);
  if (btnPause) btnPause.addEventListener('click', togglePause);
  if (btnResume) btnResume.addEventListener('click', togglePause);
  if (btnPauseRestart) btnPauseRestart.addEventListener('click', startRun);
  if (btnPauseShowroom) btnPauseShowroom.addEventListener('click', enterShowroom);
  if (btnShowroom) btnShowroom.addEventListener('click', enterShowroom);
  if (btnMute) btnMute.addEventListener('click', toggleMute);
  if (btnShowroomMute) btnShowroomMute.addEventListener('click', toggleMute);
  if (btnBoard) btnBoard.addEventListener('click', () => openBoard());
  if (btnOvBoard) btnOvBoard.addEventListener('click', () => openBoard());
  if (wrPillEl) wrPillEl.addEventListener('click', () => openBoard());
  if (btnCloseBoard) btnCloseBoard.addEventListener('click', closeBoard);

  // =========================================================================
  // MAIN 120Hz ACCUMULATOR + NATIVE-REFRESH INTERPOLATION LOOP
  // =========================================================================
  let accum = 0;
  let lastTs = performance.now();
  resetTrails(px);
  fetchLeaderboard();

  const loop = (now) => {
    const frameDt = Math.min(0.05, Math.max(0.001, (now - lastTs) / 1000));
    lastTs = now;
    const nowSec = now * 0.001;

    if (!document.hidden) {
      if (state === 'boot') {
        updateBoot(frameDt);
      } else if (state === 'playing') {
        accum += frameDt;
        let steps = 0;
        while (accum >= FIXED_DT && steps < 6) {
          updatePhysics(FIXED_DT);
          accum -= FIXED_DT;
          steps += 1;
        }
        if (steps === 6) accum = 0;
      } else if (state === 'crashing') {
        accum = 0;
        crashTimer += frameDt;
        if (crashTimer >= CRASH_SLOWMO_DUR) finalizeGameOver();
      } else {
        accum = 0;
      }
      drawFrame(frameDt, nowSec, accum / FIXED_DT);
    } else {
      updateEngineAudio(0, false, false, 0, 0, FIXED_DT);
    }
    window.requestAnimationFrame(loop);
  };
  window.requestAnimationFrame(loop);
})();
