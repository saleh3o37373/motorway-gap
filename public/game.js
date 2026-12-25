// MOTORWAY GAP — 3D High-Speed 4-Lane Motorway Cut-Up & Close-Call Arcade
// Low 3rd-person chase cam, dynamic FOV speed warp, guaranteed-passable multi-vehicle traffic,
// Close Call / Razor Gap / Double Gap combo physics, Nitro Boost, Web Audio & Live D1 Leaderboard
(() => {
  const mount = document.getElementById('stage-mount');
  if (!mount || typeof window.THREE === 'undefined') return;

  const THREE = window.THREE;
  const prefersReduced =
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // HUD DOM elements
  const scoreEl = document.getElementById('hud-score');
  const comboEl = document.getElementById('hud-combo');
  const closeEl = document.getElementById('hud-close');
  const distEl = document.getElementById('hud-dist');
  const mphEl = document.getElementById('hud-mph');
  const nitroPctEl = document.getElementById('hud-nitro-pct');
  const nitroFillEl = document.getElementById('hud-nitro-fill');
  const multNoteEl = document.getElementById('hud-multiplier-note');
  const calloutEl = document.getElementById('hud-callout');

  const btnPlay = document.getElementById('btn-play');
  const btnPause = document.getElementById('btn-pause');
  const btnMute = document.getElementById('btn-mute');
  const btnBoard = document.getElementById('btn-board');
  const btnOvBoard = document.getElementById('btn-ov-board');
  const btnCloseBoard = document.getElementById('btn-close-board');

  const touchLeft = document.getElementById('touch-left');
  const touchRight = document.getElementById('touch-right');
  const touchNitro = document.getElementById('touch-nitro');
  const touchBrake = document.getElementById('touch-brake');

  const overlayEl = document.getElementById('screen-overlay');
  const ovEyebrowEl = document.getElementById('ov-eyebrow');
  const ovTitleEl = document.getElementById('ov-title');
  const ovDescEl = document.getElementById('ov-desc');
  const ovSpecWrap = document.getElementById('ov-spec-wrap');
  const ovGameOverBox = document.getElementById('ov-gameover-box');
  const goScoreEl = document.getElementById('go-score');
  const goCloseEl = document.getElementById('go-close');
  const goMphEl = document.getElementById('go-mph');
  const goDistEl = document.getElementById('go-dist');
  const scoreForm = document.getElementById('score-form');
  const driverInput = document.getElementById('driver-name');
  const btnSubmit = document.getElementById('btn-submit');
  const submitStatusEl = document.getElementById('submit-status');

  const boardModal = document.getElementById('board-modal');
  const lbMetaEl = document.getElementById('lb-meta');
  const lbBodyEl = document.getElementById('lb-body');

  // Player Car Specs
  const CAR_SPECS = {
    crimson: { body: 0xdc2626, trim: 0x111827, accent: 0xf87171 },
    midnight: { body: 0x1d4ed8, trim: 0x0f172a, accent: 0x38bdf8 },
    emerald: { body: 0x059669, trim: 0x0f172a, accent: 0x34d399 },
    sunset: { body: 0xd97706, trim: 0x18181b, accent: 0xfbbf24 },
  };
  let selectedSpec = 'crimson';

  try {
    const savedTag = window.localStorage.getItem('motorway_gap_tag');
    if (savedTag && driverInput) driverInput.value = savedTag;
    const savedSpec = window.localStorage.getItem('motorway_gap_spec');
    if (savedSpec && CAR_SPECS[savedSpec]) selectedSpec = savedSpec;
  } catch {
    // ignore storage errors
  }

  // =========================================================================
  // SYNTHESIZED WEB AUDIO (Live Engine Pitch + Doppler Near-Miss Whoosh + Crash)
  // =========================================================================
  let audioCtx = null;
  let engineOsc = null;
  let engineOsc2 = null;
  let engineGain = null;
  let muted = false;

  const ensureAudio = () => {
    if (muted) return null;
    if (!audioCtx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (Ctx) audioCtx = new Ctx();
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
    if (audioCtx && !engineOsc) {
      engineOsc = audioCtx.createOscillator();
      engineOsc2 = audioCtx.createOscillator();
      const filter = audioCtx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 340;
      engineGain = audioCtx.createGain();
      engineGain.gain.value = 0.0001;

      engineOsc.type = 'sawtooth';
      engineOsc2.type = 'triangle';
      engineOsc.frequency.value = 72;
      engineOsc2.frequency.value = 144;

      engineOsc.connect(filter);
      engineOsc2.connect(filter);
      filter.connect(engineGain);
      engineGain.connect(audioCtx.destination);
      engineOsc.start();
      engineOsc2.start();
    }
    return audioCtx;
  };

  const updateEngineAudio = (mph, boosting, active) => {
    if (!audioCtx || !engineOsc || !engineOsc2 || !engineGain) return;
    const now = audioCtx.currentTime;
    if (!active || muted) {
      engineGain.gain.setTargetAtTime(0.0001, now, 0.08);
      return;
    }
    const baseFreq = 58 + (mph - 75) * 0.78 + (boosting ? 26 : 0);
    engineOsc.frequency.setTargetAtTime(Math.max(46, baseFreq), now, 0.05);
    engineOsc2.frequency.setTargetAtTime(Math.max(92, baseFreq * 2.01), now, 0.05);
    engineGain.gain.setTargetAtTime(boosting ? 0.055 : 0.036, now, 0.06);
  };

  const playTone = (freq, dur, type = 'triangle', vol = 0.12, endFreq = null, delay = 0) => {
    const ctx = ensureAudio();
    if (!ctx) return;
    const t = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (endFreq) osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  };

  const playWhoosh = (dur = 0.22, vol = 0.16, startFreq = 1800, endFreq = 320) => {
    const ctx = ensureAudio();
    if (!ctx) return;
    const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const ch = buf.getChannelData(0);
    for (let i = 0; i < len; i += 1) {
      const env = Math.sin((i / len) * Math.PI);
      ch[i] = (Math.random() * 2 - 1) * env;
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    const now = ctx.currentTime;
    filter.frequency.setValueAtTime(startFreq, now);
    filter.frequency.exponentialRampToValueAtTime(endFreq, now + dur);
    filter.Q.value = 1.4;
    const g = ctx.createGain();
    g.gain.value = vol;
    src.connect(filter);
    filter.connect(g);
    g.connect(ctx.destination);
    src.start(now);
  };

  const sfxCloseCall = (comboCount, isDouble, isRazor) => {
    playWhoosh(0.22, isDouble ? 0.22 : 0.16, 2200, 300);
    const pitch = 440 * Math.pow(1.07, Math.min(comboCount, 12));
    playTone(pitch, 0.15, 'triangle', 0.11, pitch * 1.15);
    if (isRazor || isDouble) {
      playTone(pitch * 1.25, 0.18, 'sine', 0.11, pitch * 1.5, 0.04);
    }
    if (isDouble) {
      playTone(pitch * 1.5, 0.24, 'triangle', 0.12, pitch * 2.0, 0.08);
    }
  };

  const sfxCrash = () => {
    playWhoosh(0.45, 0.34, 900, 120);
    playTone(135, 0.38, 'sawtooth', 0.2, 34);
    playTone(95, 0.32, 'square', 0.12, 28, 0.03);
  };

  // =========================================================================
  // THREE.JS SCENE, NIGHT/DUSK MOTORWAY SKY, LIGHTING & BLOOM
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

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.domElement.className = 'game-canvas';
  mount.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x0b1022);
  scene.fog = new THREE.FogExp2(0x0b1022, 0.0062);

  // Low aggressive 3rd-person chase cam looking down the motorway!
  const camera = new THREE.PerspectiveCamera(60, 16 / 9, 0.15, 290);
  camera.position.set(0, 2.7, 7.0);
  camera.lookAt(0, 1.1, -35);

  const hemiLight = new THREE.HemisphereLight(0x93c5fd, 0x1e1b2e, 1.05);
  scene.add(hemiLight);

  const moonSun = new THREE.DirectionalLight(0xffe7c7, 2.0);
  moonSun.position.set(16, 36, 18);
  moonSun.castShadow = true;
  moonSun.shadow.mapSize.set(1024, 1024);
  moonSun.shadow.camera.left = -22;
  moonSun.shadow.camera.right = 22;
  moonSun.shadow.camera.top = 28;
  moonSun.shadow.camera.bottom = -45;
  scene.add(moonSun);

  // Subtle horizon sunset glow backdrop plane far down the motorway
  const createSkyBackdrop = () => {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 256;
    const ctx = c.getContext('2d');
    const g = ctx.createLinearGradient(0, 0, 0, 256);
    g.addColorStop(0, '#070b18');
    g.addColorStop(0.58, '#151c38');
    g.addColorStop(0.84, '#43203d');
    g.addColorStop(1, '#c2410c');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 512, 256);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  };
  const skyPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(420, 135),
    new THREE.MeshBasicMaterial({ map: createSkyBackdrop(), fog: false, depthWrite: false })
  );
  skyPlane.position.set(0, 54, -245);
  scene.add(skyPlane);

  let composer = null;
  let bloomPass = null;
  const setupComposer = (w, h) => {
    if (THREE.EffectComposer && THREE.RenderPass && THREE.UnrealBloomPass && THREE.OutputPass) {
      composer = new THREE.EffectComposer(renderer);
      composer.addPass(new THREE.RenderPass(scene, camera));
      bloomPass = new THREE.UnrealBloomPass(new THREE.Vector2(w, h), 0.28, 0.42, 0.8);
      composer.addPass(bloomPass);
      composer.addPass(new THREE.OutputPass());
    }
  };

  // =========================================================================
  // ENDLESS 4-LANE UK MOTORWAY (Road, Guardrails, Streetlights, Gantries)
  // =========================================================================
  const LANE_CENTERS = [-5.1, -1.7, 1.7, 5.1]; // 4 generous motorway lanes (width 3.4 each)
  const ROAD_WIDTH = 14.8;
  const ROAD_HALF_DRIVE = 6.35; // player steer limit inside guardrails

  const createRoadTexture = () => {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 512;
    const ctx = c.getContext('2d');

    // Deep dark wet motorway tarmac
    ctx.fillStyle = '#181e2c';
    ctx.fillRect(0, 0, 512, 512);

    // Fine asphalt grain
    for (let i = 0; i < 1600; i += 1) {
      const gx = Math.random() * 512;
      const gy = Math.random() * 512;
      ctx.fillStyle = Math.random() > 0.5 ? 'rgba(255,255,255,0.035)' : 'rgba(0,0,0,0.08)';
      ctx.fillRect(gx, gy, 2, 4);
    }

    // Hard shoulder solid lines (amber right, crisp white left)
    ctx.fillStyle = '#f59e0b';
    ctx.fillRect(14, 0, 7, 512);
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(491, 0, 7, 512);

    // 3 dashed white lane dividers separating the 4 lanes
    ctx.fillStyle = '#f8fafc';
    const divXs = [135, 256, 377];
    divXs.forEach((dx) => {
      for (let y = 24; y < 512; y += 128) {
        ctx.fillRect(dx - 3, y, 6, 56);
      }
      // Subtle reflective cat's-eye studs
      ctx.fillStyle = '#fbbf24';
      for (let y = 96; y < 512; y += 128) {
        ctx.fillRect(dx - 2, y, 4, 6);
      }
      ctx.fillStyle = '#f8fafc';
    });

    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(1, 22);
    tex.anisotropy = 8;
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  };

  const roadTex = createRoadTexture();
  const roadMat = new THREE.MeshStandardMaterial({
    map: roadTex,
    roughness: 0.58,
    metalness: 0.14,
  });
  const roadMesh = new THREE.Mesh(new THREE.PlaneGeometry(ROAD_WIDTH, 320), roadMat);
  roadMesh.rotation.x = -Math.PI / 2;
  roadMesh.position.set(0, 0, -135);
  roadMesh.receiveShadow = true;
  scene.add(roadMesh);

  // Dark verge / embankment ground flanking the motorway
  const groundMat = new THREE.MeshStandardMaterial({ color: 0x0b1220, roughness: 0.95 });
  const groundMesh = new THREE.Mesh(new THREE.PlaneGeometry(240, 320), groundMat);
  groundMesh.rotation.x = -Math.PI / 2;
  groundMesh.position.set(0, -0.06, -135);
  scene.add(groundMesh);

  // Continuous Armco steel guardrails on both shoulders
  const railMat = new THREE.MeshStandardMaterial({
    color: 0x94a3b8,
    roughness: 0.38,
    metalness: 0.82,
  });
  [-7.7, 7.7].forEach((rx) => {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.52, 320), railMat);
    rail.position.set(rx, 0.52, -135);
    scene.add(rail);
  });

  // Scrolling Streetlight Poles + Roadside Silhouettes (recycled endlessly!)
  const poleMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.75, roughness: 0.35 });
  const bulbMat = new THREE.MeshBasicMaterial({ color: 0xffe4b5 });
  const lampPairs = [];
  const LAMP_SPACING = 26;
  const LAMP_COUNT = 12;

  for (let i = 0; i < LAMP_COUNT; i += 1) {
    const grp = new THREE.Group();
    [-8.6, 8.6].forEach((lx) => {
      const side = Math.sign(lx);
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.15, 8.8, 8), poleMat);
      pole.position.set(lx, 4.4, 0);
      grp.add(pole);

      const arm = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.14, 0.14), poleMat);
      arm.position.set(lx - side * 1.05, 8.7, 0);
      grp.add(arm);

      const lamp = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.12, 0.36), bulbMat);
      lamp.position.set(lx - side * 1.9, 8.58, 0);
      grp.add(lamp);
    });
    grp.position.z = 20 - i * LAMP_SPACING;
    scene.add(grp);
    lampPairs.push(grp);
  }

  // Overhead UK Motorway Blue Gantries (recycled endlessly!)
  const createGantrySignTexture = (textTop, textBottom) => {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 128;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#0c4a8c';
    ctx.fillRect(0, 0, 512, 128);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 6;
    ctx.strokeRect(6, 6, 500, 116);
    ctx.fillStyle = '#ffffff';
    ctx.font = '800 34px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(textTop, 256, 52);
    ctx.fillStyle = '#fbbf24';
    ctx.font = '700 24px sans-serif';
    ctx.fillText(textBottom, 256, 94);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  };

  const gantrySpecs = [
    ['M1 NORTH  ·  LEEDS  ·  YORK', '4 LANES OPEN  ·  GAP TRAFFIC'],
    ['M62 WEST  ·  MANCHESTER', 'CLOSE CALLS REFILL NITRO'],
    ['A1(M) EXPRESS  ·  LONDON', 'STAY SHARP  ·  200+ MPH'],
  ];
  const gantries = [];
  const gantryGreenMat = new THREE.MeshBasicMaterial({ color: 0x22c55e });

  gantrySpecs.forEach(([topTxt, botTxt], idx) => {
    const g = new THREE.Group();
    [-8.8, 8.8].forEach((gx) => {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.45, 7.6, 0.45), poleMat);
      leg.position.set(gx, 3.8, 0);
      g.add(leg);
    });
    const beam = new THREE.Mesh(new THREE.BoxGeometry(18.2, 0.55, 0.55), poleMat);
    beam.position.set(0, 7.45, 0);
    g.add(beam);

    const signMat = new THREE.MeshBasicMaterial({ map: createGantrySignTexture(topTxt, botTxt) });
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(11.4, 2.7), signMat);
    sign.position.set(0, 7.45, 0.34);
    g.add(sign);

    // 4 green lane-open indicator dots under the gantry
    LANE_CENTERS.forEach((lx) => {
      const dot = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.32, 0.14), gantryGreenMat);
      dot.position.set(lx, 5.75, 0.25);
      g.add(dot);
    });

    g.position.z = -55 - idx * 96;
    scene.add(g);
    gantries.push(g);
  });

  // Distant Night Skyline Silhouettes with Lit City Windows flanking the motorway
  const createBuildingTexture = () => {
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 256;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#0d1426';
    ctx.fillRect(0, 0, 128, 256);
    for (let y = 12; y < 244; y += 14) {
      for (let x = 10; x < 118; x += 16) {
        const r = Math.random();
        if (r > 0.64) {
          ctx.fillStyle = r > 0.88 ? 'rgba(56, 189, 248, 0.55)' : 'rgba(251, 191, 36, 0.42)';
          ctx.fillRect(x, y, 8, 6);
        }
      }
    }
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  };
  const buildingTex = createBuildingTexture();
  const buildingMat = new THREE.MeshStandardMaterial({
    color: 0x151e36,
    map: buildingTex,
    emissive: 0xffffff,
    emissiveMap: buildingTex,
    emissiveIntensity: 0.42,
    roughness: 0.78,
  });
  const buildings = [];
  for (let i = 0; i < 28; i += 1) {
    const side = i % 2 === 0 ? -1 : 1;
    const h = 10 + (i % 6) * 7;
    const w = 5 + (i % 4) * 3;
    const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, 8 + (i % 3) * 4), buildingMat);
    b.position.set(side * (20 + (i % 5) * 7), h * 0.5 - 0.5, 10 - i * 11);
    scene.add(b);
    buildings.push(b);
  }

  // 3D Wind Speed Streaks (appear at high MPH / Nitro!)
  const STREAK_COUNT = 55;
  const streakGeo = new THREE.BoxGeometry(0.05, 0.05, 5.2);
  const streakMat = new THREE.MeshBasicMaterial({
    color: 0xe0f2fe,
    transparent: true,
    opacity: 0,
  });
  const streaks = [];
  for (let i = 0; i < STREAK_COUNT; i += 1) {
    const m = new THREE.Mesh(streakGeo, streakMat);
    const side = Math.random() > 0.5 ? 1 : -1;
    m.position.set(side * (3.8 + Math.random() * 8), 0.7 + Math.random() * 5.2, -Math.random() * 90);
    scene.add(m);
    streaks.push(m);
  }

  // =========================================================================
  // HERO SCULPTED 3D PLAYER SPORTS COUPE
  // =========================================================================
  const PLAYER_HALF_W = 0.88;
  const PLAYER_HALF_L = 1.92;

  const playerRoot = new THREE.Group();
  playerRoot.position.set(LANE_CENTERS[2], 0, 0);
  scene.add(playerRoot);

  const playerBody = new THREE.Group();
  playerRoot.add(playerBody);

  const pPaintMat = new THREE.MeshStandardMaterial({
    color: CAR_SPECS[selectedSpec].body,
    roughness: 0.22,
    metalness: 0.78,
  });
  const pTrimMat = new THREE.MeshStandardMaterial({
    color: CAR_SPECS[selectedSpec].trim,
    roughness: 0.38,
    metalness: 0.55,
  });
  const pGlassMat = new THREE.MeshStandardMaterial({
    color: 0x090f1f,
    roughness: 0.08,
    metalness: 0.95,
  });
  const pTailMat = new THREE.MeshStandardMaterial({
    color: 0xff1e2d,
    emissive: 0xff1e2d,
    emissiveIntensity: 1.6,
  });
  const pHeadMat = new THREE.MeshBasicMaterial({ color: 0xf8fafc });

  // Lower widebody sculpted silhouette
  const lowerDeck = new THREE.Mesh(new THREE.BoxGeometry(1.88, 0.5, 4.1), pPaintMat);
  lowerDeck.position.y = 0.56;
  lowerDeck.castShadow = true;
  playerBody.add(lowerDeck);

  // Hood slope & front splitter
  const hood = new THREE.Mesh(new THREE.BoxGeometry(1.76, 0.24, 1.35), pPaintMat);
  hood.position.set(0, 0.76, -1.22);
  hood.rotation.x = 0.09;
  playerBody.add(hood);

  const splitter = new THREE.Mesh(new THREE.BoxGeometry(1.94, 0.1, 0.45), pTrimMat);
  splitter.position.set(0, 0.28, -2.02);
  playerBody.add(splitter);

  // Fastback cabin & rear glass
  const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.46, 1.85), pGlassMat);
  cabin.position.set(0, 0.98, 0.06);
  cabin.castShadow = true;
  playerBody.add(cabin);

  const roof = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.09, 1.25), pPaintMat);
  roof.position.set(0, 1.22, 0.08);
  playerBody.add(roof);

  // Carbon GT Spoiler + Rear Diffuser
  const spoiler = new THREE.Mesh(new THREE.BoxGeometry(1.88, 0.08, 0.36), pTrimMat);
  spoiler.position.set(0, 1.12, 1.86);
  playerBody.add(spoiler);
  [-0.64, 0.64].forEach((sx) => {
    const strut = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.34, 0.2), pTrimMat);
    strut.position.set(sx, 0.94, 1.84);
    playerBody.add(strut);
  });

  const diffuser = new THREE.Mesh(new THREE.BoxGeometry(1.82, 0.24, 0.22), pTrimMat);
  diffuser.position.set(0, 0.34, 2.02);
  playerBody.add(diffuser);

  // Signature LED Tail-light Bar (brightens heavily on brake!)
  [-0.62, 0.62].forEach((tx) => {
    const tl = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.14, 0.08), pTailMat);
    tl.position.set(tx, 0.68, 2.06);
    playerBody.add(tl);
  });
  const tailBridge = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.06, 0.07), pTailMat);
  tailBridge.position.set(0, 0.68, 2.06);
  playerBody.add(tailBridge);

  // Headlights + Road Beam Pool
  [-0.64, 0.64].forEach((hx) => {
    const hl = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.12, 0.08), pHeadMat);
    hl.position.set(hx, 0.6, -2.06);
    playerBody.add(hl);
  });
  const headBeamLight = new THREE.PointLight(0xe0f2fe, 14, 24, 1.4);
  headBeamLight.position.set(0, 1.1, -6.5);
  playerRoot.add(headBeamLight);

  // 4 Rotating Wheels
  const wheelMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.85 });
  const rimMat = new THREE.MeshStandardMaterial({ color: 0xd1d5db, metalness: 0.9, roughness: 0.2 });
  const wheelGeo = new THREE.CylinderGeometry(0.38, 0.38, 0.32, 16);
  const rimGeo = new THREE.CylinderGeometry(0.24, 0.24, 0.34, 12);
  const pWheels = [];
  [
    [-0.95, 0.38, -1.3],
    [0.95, 0.38, -1.3],
    [-0.96, 0.38, 1.28],
    [0.96, 0.38, 1.28],
  ].forEach(([wx, wy, wz]) => {
    const wg = new THREE.Group();
    const tire = new THREE.Mesh(wheelGeo, wheelMat);
    tire.rotation.z = Math.PI / 2;
    const rim = new THREE.Mesh(rimGeo, rimMat);
    rim.rotation.z = Math.PI / 2;
    wg.add(tire);
    wg.add(rim);
    wg.position.set(wx, wy, wz);
    playerBody.add(wg);
    pWheels.push(wg);
  });

  // Quad Exhaust Nitro Flames
  const nitroFlameMat = new THREE.MeshBasicMaterial({
    color: 0x38bdf8,
    transparent: true,
    opacity: 0,
  });
  const nitroFlames = [-0.56, -0.38, 0.38, 0.56].map((fx) => {
    const cone = new THREE.Mesh(new THREE.ConeGeometry(0.11, 1.25, 8), nitroFlameMat);
    cone.rotation.x = Math.PI / 2;
    cone.position.set(fx, 0.32, 2.65);
    playerBody.add(cone);
    return cone;
  });

  const applyCarSpec = (specKey) => {
    const spec = CAR_SPECS[specKey] || CAR_SPECS.crimson;
    selectedSpec = CAR_SPECS[specKey] ? specKey : 'crimson';
    pPaintMat.color.setHex(spec.body);
    pTrimMat.color.setHex(spec.trim);
    try {
      window.localStorage.setItem('motorway_gap_spec', selectedSpec);
    } catch {
      // ignore
    }
    document.querySelectorAll('[data-car-spec]').forEach((btn) => {
      btn.classList.toggle('is-active', btn.getAttribute('data-car-spec') === selectedSpec);
    });
  };
  applyCarSpec(selectedSpec);

  // =========================================================================
  // REALISTIC 3D MOTORWAY TRAFFIC FACTORY (Sedans, SUVs, Vans, HGV Lorries)
  // =========================================================================
  const trafficTailMat = new THREE.MeshBasicMaterial({ color: 0xff2a36 });
  const trafficHeadMat = new THREE.MeshBasicMaterial({ color: 0xfff8e1 });
  const trafficGlassMat = new THREE.MeshStandardMaterial({ color: 0x0b1222, roughness: 0.15, metalness: 0.9 });
  const trafficWheelGeo = new THREE.CylinderGeometry(0.36, 0.36, 0.28, 12);

  const SEDAN_COLORS = [0xcbd5e1, 0x334155, 0xe2e8f0, 0x1e3a5f, 0x64748b, 0x7f1d1d];
  const SUV_COLORS = [0x1e293b, 0x374151, 0x14532d, 0x475569];

  const buildTrafficMesh = (type) => {
    const grp = new THREE.Group();
    if (type === 'lorry') {
      const cabMat = new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.35, metalness: 0.5 });
      const trailerMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.55, metalness: 0.15 });
      const stripeMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.4 });

      const trailer = new THREE.Mesh(new THREE.BoxGeometry(2.26, 2.75, 6.8), trailerMat);
      trailer.position.set(0, 1.95, 1.0);
      trailer.castShadow = true;
      grp.add(trailer);

      const stripe = new THREE.Mesh(new THREE.BoxGeometry(2.28, 0.24, 6.82), stripeMat);
      stripe.position.set(0, 0.85, 1.0);
      grp.add(stripe);

      const cab = new THREE.Mesh(new THREE.BoxGeometry(2.14, 2.15, 2.1), cabMat);
      cab.position.set(0, 1.55, -3.65);
      cab.castShadow = true;
      grp.add(cab);

      const wind = new THREE.Mesh(new THREE.BoxGeometry(1.96, 0.72, 0.12), trafficGlassMat);
      wind.position.set(0, 2.0, -4.7);
      grp.add(wind);

      // Rear reflectors & brake lights
      [-0.86, 0.86].forEach((tx) => {
        const tl = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.2, 0.08), trafficTailMat);
        tl.position.set(tx, 0.78, 4.44);
        grp.add(tl);
      });
      return { mesh: grp, halfW: 1.08, halfL: 4.45 };
    }

    if (type === 'van') {
      const vanMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.45, metalness: 0.25 });
      const body = new THREE.Mesh(new THREE.BoxGeometry(2.02, 1.85, 4.9), vanMat);
      body.position.y = 1.25;
      body.castShadow = true;
      grp.add(body);
      const glass = new THREE.Mesh(new THREE.BoxGeometry(1.86, 0.65, 0.12), trafficGlassMat);
      glass.position.set(0, 1.62, -2.46);
      grp.add(glass);
      [-0.78, 0.78].forEach((tx) => {
        const tl = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.42, 0.08), trafficTailMat);
        tl.position.set(tx, 0.95, 2.48);
        grp.add(tl);
      });
      return { mesh: grp, halfW: 0.96, halfL: 2.38 };
    }

    if (type === 'suv') {
      const col = SUV_COLORS[Math.floor(Math.random() * SUV_COLORS.length)];
      const mat = new THREE.MeshStandardMaterial({ color: col, roughness: 0.35, metalness: 0.55 });
      const base = new THREE.Mesh(new THREE.BoxGeometry(1.98, 0.78, 4.4), mat);
      base.position.y = 0.74;
      base.castShadow = true;
      grp.add(base);
      const top = new THREE.Mesh(new THREE.BoxGeometry(1.74, 0.62, 2.55), trafficGlassMat);
      top.position.set(0, 1.38, 0.25);
      grp.add(top);
      [-0.72, 0.72].forEach((tx) => {
        const tl = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.18, 0.08), trafficTailMat);
        tl.position.set(tx, 0.88, 2.24);
        grp.add(tl);
        const hl = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.16, 0.08), trafficHeadMat);
        hl.position.set(tx, 0.82, -2.24);
        grp.add(hl);
      });
      return { mesh: grp, halfW: 0.94, halfL: 2.12 };
    }

    // Default: Sedan
    const col = SEDAN_COLORS[Math.floor(Math.random() * SEDAN_COLORS.length)];
    const mat = new THREE.MeshStandardMaterial({ color: col, roughness: 0.32, metalness: 0.6 });
    const base = new THREE.Mesh(new THREE.BoxGeometry(1.82, 0.54, 4.05), mat);
    base.position.y = 0.58;
    base.castShadow = true;
    grp.add(base);
    const cab = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.46, 1.9), trafficGlassMat);
    cab.position.set(0, 1.02, 0.1);
    grp.add(cab);
    [-0.64, 0.64].forEach((tx) => {
      const tl = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.14, 0.08), trafficTailMat);
      tl.position.set(tx, 0.68, 2.06);
      grp.add(tl);
      const hl = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.14, 0.08), trafficHeadMat);
      hl.position.set(tx, 0.62, -2.06);
      grp.add(hl);
    });
    [
      [-0.9, 0.36, -1.25],
      [0.9, 0.36, -1.25],
      [-0.9, 0.36, 1.25],
      [0.9, 0.36, 1.25],
    ].forEach(([wx, wy, wz]) => {
      const w = new THREE.Mesh(trafficWheelGeo, wheelMat);
      w.rotation.z = Math.PI / 2;
      w.position.set(wx, wy, wz);
      grp.add(w);
    });
    return { mesh: grp, halfW: 0.86, halfL: 1.94 };
  };

  // =========================================================================
  // CLOSE-CALL SPARK POOL (140 sparks)
  // =========================================================================
  const SPARK_COUNT = 140;
  const sparkPos = new Float32Array(SPARK_COUNT * 3);
  const sparkCol = new Float32Array(SPARK_COUNT * 3);
  const sparkVel = Array.from({ length: SPARK_COUNT }, () => new THREE.Vector3());
  const sparkLife = new Float32Array(SPARK_COUNT);
  const sparkGeo = new THREE.BufferGeometry();
  sparkGeo.setAttribute('position', new THREE.BufferAttribute(sparkPos, 3));
  sparkGeo.setAttribute('color', new THREE.BufferAttribute(sparkCol, 3));
  const sparkPoints = new THREE.Points(
    sparkGeo,
    new THREE.PointsMaterial({
      size: 0.28,
      vertexColors: true,
      transparent: true,
      opacity: 0.95,
      depthWrite: false,
    })
  );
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
        sparkCol[i * 3] = tmpCol.r;
        sparkCol[i * 3 + 1] = tmpCol.g;
        sparkCol[i * 3 + 2] = tmpCol.b;
        sparkVel[i].set(
          (Math.random() - 0.5) * 9,
          1.8 + Math.random() * 5,
          6 + Math.random() * 14
        );
        sparkLife[i] = 0.38 + Math.random() * 0.35;
        spawned += 1;
      }
    }
    sparkGeo.attributes.position.needsUpdate = true;
    sparkGeo.attributes.color.needsUpdate = true;
  };

  // =========================================================================
  // GAME STATE & MOTORWAY PHYSICS
  // =========================================================================
  let state = 'title'; // 'title' | 'playing' | 'paused' | 'gameover'
  let score = 0;
  let scoreFloat = 0;
  let closeCalls = 0;
  let combo = 1;
  let maxCombo = 1;
  let comboTimer = 0;
  let lastCloseCallTime = -99;
  let elapsed = 0;
  let distanceMiles = 0;
  let topSpeedMph = 110;
  let nitro = 100; // 0..100
  let shakeMag = 0;
  let calloutTimer = 0;
  let submitted = false;

  // Player Lateral & Speed Physics
  let px = LANE_CENTERS[2];
  let pLatVel = 0;
  let pSpeedMph = 115;
  let isBoosting = false;
  let isBraking = false;

  let traffic = [];
  let spawnTimer = 0.5;
  const keys = { left: false, right: false, nitro: false, brake: false };

  const showCallout = (text, kind = 'gold') => {
    if (!calloutEl) return;
    calloutEl.textContent = text;
    calloutEl.className = `hud-callout is-showing is-${kind}`;
    calloutTimer = 1.25;
  };

  const updateHud = () => {
    const speedMult = pSpeedMph >= 185 ? 2.5 : pSpeedMph >= 150 ? 1.8 : pSpeedMph >= 125 ? 1.3 : 1.0;
    if (scoreEl) scoreEl.textContent = Math.floor(score).toLocaleString('en-GB');
    if (comboEl) comboEl.textContent = `x${combo}`;
    if (closeEl) closeEl.textContent = String(closeCalls);
    if (distEl) distEl.textContent = `${distanceMiles.toFixed(1)} mi`;
    if (mphEl) mphEl.textContent = String(Math.round(pSpeedMph));
    if (nitroPctEl) nitroPctEl.textContent = `${Math.round(nitro)}%`;
    if (nitroFillEl) {
      nitroFillEl.style.width = `${Math.round(nitro)}%`;
      nitroFillEl.classList.toggle('is-active', isBoosting);
    }
    if (multNoteEl) {
      multNoteEl.textContent = `${speedMult.toFixed(1)}× Speed Bonus`;
    }
  };

  const clearTraffic = () => {
    traffic.forEach((car) => scene.remove(car.mesh));
    traffic = [];
  };

  // Guaranteed-Passable Multi-Lane Traffic Wave Spawner!
  const spawnTrafficWave = () => {
    const spawnZ = -210;
    // Choose 1, 2, or (at higher speeds/distance) 3 lanes to occupy — NEVER all 4!
    const difficulty = Math.min(1, elapsed / 75);
    const r = Math.random();
    let count = 1;
    if (r > 0.25) count = 2;
    if (r > 0.78 - difficulty * 0.25) count = 3;

    const lanes = [0, 1, 2, 3].sort(() => Math.random() - 0.5).slice(0, count);

    for (const laneIdx of lanes) {
      const laneX = LANE_CENTERS[laneIdx];
      // Check longitudinal clearance in this lane so vehicles never overlap
      const blocked = traffic.some(
        (other) => Math.abs(other.x - laneX) < 1.2 && Math.abs(other.z - spawnZ) < 24
      );
      if (blocked) continue;

      // Realistic lane distribution: Lorries & vans mostly in lanes 0-1, faster cars in lanes 2-3
      let type = 'sedan';
      const tr = Math.random();
      if (laneIdx === 0 && tr < 0.42) type = 'lorry';
      else if (laneIdx <= 1 && tr < 0.65) type = 'van';
      else if (tr < 0.38) type = 'suv';

      const built = buildTrafficMesh(type);
      const laneMph =
        type === 'lorry'
          ? 56 + Math.random() * 8
          : type === 'van'
            ? 64 + Math.random() * 10
            : 68 + laneIdx * 8 + Math.random() * 10;

      // Stagger Z slightly inside a wave so multi-car packs look natural and create fun S-gaps
      const zOffset = (Math.random() - 0.5) * 10;
      built.mesh.position.set(laneX, 0, spawnZ + zOffset);
      scene.add(built.mesh);

      traffic.push({
        type,
        laneIdx,
        mesh: built.mesh,
        x: laneX,
        z: spawnZ + zOffset,
        halfW: built.halfW,
        halfL: built.halfL,
        speedMph: laneMph,
        passed: false,
      });
    }
  };

  // =========================================================================
  // OVERLAYS & LIVE CLOUDFLARE D1 LEADERBOARD
  // =========================================================================
  const showOverlay = (mode) => {
    if (!overlayEl) return;
    overlayEl.classList.add('is-visible');
    if (mode === 'title') {
      if (ovEyebrowEl) ovEyebrowEl.textContent = 'NIGHT MOTORWAY · 4-LANE CUT-UP';
      if (ovTitleEl) ovTitleEl.innerHTML = 'MOTORWAY <span>GAP</span>';
      if (ovDescEl) {
        ovDescEl.innerHTML =
          'Weave through fast-moving 4-lane motorway traffic at up to <strong>215 MPH</strong>. Squeeze razor-close past cars &amp; lorries for <strong>CLOSE CALL</strong> &amp; <strong>DOUBLE GAP</strong> combo bonuses that refill your Nitro!';
      }
      if (ovSpecWrap) ovSpecWrap.hidden = false;
      if (ovGameOverBox) ovGameOverBox.hidden = true;
      if (btnPlay) btnPlay.textContent = 'Hit The Motorway →';
    } else if (mode === 'paused') {
      if (ovEyebrowEl) ovEyebrowEl.textContent = 'RUN PAUSED';
      if (ovTitleEl) ovTitleEl.innerHTML = 'HARD <span>SHOULDER</span>';
      if (ovDescEl) ovDescEl.textContent = 'Press Esc, P, or Resume to jump straight back into traffic.';
      if (ovSpecWrap) ovSpecWrap.hidden = true;
      if (ovGameOverBox) ovGameOverBox.hidden = true;
      if (btnPlay) btnPlay.textContent = 'Resume Drive →';
    } else if (mode === 'gameover') {
      if (ovEyebrowEl) ovEyebrowEl.textContent = 'WRECKED · RUN OVER';
      if (ovTitleEl) ovTitleEl.innerHTML = 'TOTALLED<span>!</span>';
      if (ovDescEl) ovDescEl.textContent = 'Save your run to the live Cloudflare D1 Global Leaderboard below!';
      if (ovSpecWrap) ovSpecWrap.hidden = false;
      if (ovGameOverBox) ovGameOverBox.hidden = false;
      if (goScoreEl) goScoreEl.textContent = Math.floor(score).toLocaleString('en-GB');
      if (goCloseEl) goCloseEl.textContent = String(closeCalls);
      if (goMphEl) goMphEl.textContent = `${Math.round(topSpeedMph)} MPH`;
      if (goDistEl) goDistEl.textContent = `${distanceMiles.toFixed(1)} mi`;
      if (btnSubmit) btnSubmit.disabled = false;
      if (submitStatusEl) {
        submitStatusEl.textContent = '';
        submitStatusEl.className = 'submit-status';
      }
      if (btnPlay) btnPlay.textContent = 'Run It Back →';
    }
  };

  const hideOverlay = () => {
    if (overlayEl) overlayEl.classList.remove('is-visible');
  };

  const renderLeaderboard = (entries, highlightId = null) => {
    if (!lbBodyEl) return;
    lbBodyEl.replaceChildren();
    if (!entries || entries.length === 0) {
      const tr = document.createElement('tr');
      const td = document.createElement('td');
      td.colSpan = 6;
      td.textContent = 'No runs yet — be the first #1!';
      tr.appendChild(td);
      lbBodyEl.appendChild(tr);
      return;
    }
    entries.forEach((e, idx) => {
      const tr = document.createElement('tr');
      if (highlightId && e.id === highlightId) tr.className = 'is-you';
      const vals = [
        `#${idx + 1}`,
        e.player_name,
        Number(e.score).toLocaleString('en-GB'),
        String(e.close_calls),
        `${e.top_speed_mph} MPH`,
        `${(Number(e.distance_tenths || 0) / 10).toFixed(1)} mi`,
      ];
      vals.forEach((txt, cIdx) => {
        const td = document.createElement('td');
        if (cIdx === 1 || cIdx === 2) {
          const s = document.createElement('strong');
          s.textContent = txt;
          td.appendChild(s);
        } else {
          td.textContent = txt;
        }
        tr.appendChild(td);
      });
      lbBodyEl.appendChild(tr);
    });
  };

  const fetchLeaderboard = async (highlightId = null) => {
    try {
      const res = await fetch('/api/leaderboard');
      if (!res.ok) throw new Error('HTTP error');
      const data = await res.json();
      if (lbMetaEl) {
        lbMetaEl.textContent = `${Number(data.totalRuns || 0).toLocaleString('en-GB')} motorway runs logged worldwide on Cloudflare D1`;
      }
      renderLeaderboard(data.entries || [], highlightId);
    } catch {
      if (lbMetaEl) lbMetaEl.textContent = 'Could not load global rankings right now.';
    }
  };

  const openBoard = (highlightId = null) => {
    if (boardModal) boardModal.hidden = false;
    fetchLeaderboard(highlightId);
  };
  const closeBoard = () => {
    if (boardModal) boardModal.hidden = true;
  };

  const startRun = () => {
    ensureAudio();
    clearTraffic();
    score = 0;
    scoreFloat = 0;
    closeCalls = 0;
    combo = 1;
    maxCombo = 1;
    comboTimer = 0;
    lastCloseCallTime = -99;
    elapsed = 0;
    distanceMiles = 0;
    pSpeedMph = 112;
    topSpeedMph = 112;
    nitro = 100;
    px = LANE_CENTERS[2];
    pLatVel = 0;
    submitted = false;
    spawnTimer = 0.45;
    state = 'playing';
    hideOverlay();
    closeBoard();
    if (btnPause) {
      btnPause.textContent = 'Pause';
      btnPause.setAttribute('aria-pressed', 'false');
    }
    // Pre-populate 3 staggered cars far ahead so the motorway feels alive immediately!
    for (let i = 0; i < 3; i += 1) {
      const laneIdx = i === 0 ? 0 : i === 1 ? 3 : 1;
      const built = buildTrafficMesh(i === 0 ? 'lorry' : 'sedan');
      const z = -75 - i * 44;
      built.mesh.position.set(LANE_CENTERS[laneIdx], 0, z);
      scene.add(built.mesh);
      traffic.push({
        type: i === 0 ? 'lorry' : 'sedan',
        laneIdx,
        mesh: built.mesh,
        x: LANE_CENTERS[laneIdx],
        z,
        halfW: built.halfW,
        halfL: built.halfL,
        speedMph: 62 + laneIdx * 7,
        passed: false,
      });
    }
    updateHud();
    showCallout('GAP TRAFFIC CLOSE FOR BONUS POINTS!', 'cyan');
  };

  const togglePause = () => {
    if (state === 'playing') {
      state = 'paused';
      if (btnPause) {
        btnPause.textContent = 'Resume';
        btnPause.setAttribute('aria-pressed', 'true');
      }
      showOverlay('paused');
    } else if (state === 'paused') {
      state = 'playing';
      if (btnPause) {
        btnPause.textContent = 'Pause';
        btnPause.setAttribute('aria-pressed', 'false');
      }
      hideOverlay();
    }
  };

  const crashGameOver = () => {
    state = 'gameover';
    shakeMag = 1.1;
    sfxCrash();
    spawnSparks(px, 0.8, -1.6, 55, 0xf97316);
    spawnSparks(px, 0.9, -1.6, 30, 0xef4444);
    updateEngineAudio(0, false, false);
    updateHud();
    showOverlay('gameover');
    if (driverInput) {
      window.setTimeout(() => driverInput.focus(), 120);
    }
  };

  // =========================================================================
  // FIXED-TIMESTEP PHYSICS UPDATE (60Hz)
  // =========================================================================
  const MPH_TO_WORLD = 0.56; // 110 MPH ≈ 61.6 world units/sec

  const updatePhysics = (dt) => {
    if (state !== 'playing') return;

    elapsed += dt;
    if (calloutTimer > 0) {
      calloutTimer -= dt;
      if (calloutTimer <= 0 && calloutEl) calloutEl.classList.remove('is-showing');
    }
    if (comboTimer > 0) {
      comboTimer -= dt;
      if (comboTimer <= 0 && combo > 1) {
        combo = 1;
      }
    }

    // 1. Speed, Nitro Boost & Braking Physics
    // Base cruising speed rises gently over time so survival gets faster & more thrilling!
    const baseCruiseMph = Math.min(165, 112 + elapsed * 0.65);
    isBraking = keys.brake;
    isBoosting = keys.nitro && !isBraking && nitro > 1;

    let targetMph = baseCruiseMph;
    if (isBoosting) {
      targetMph = Math.min(220, baseCruiseMph + 58);
      nitro = Math.max(0, nitro - 26 * dt);
    } else if (isBraking) {
      targetMph = Math.max(78, baseCruiseMph - 42);
      nitro = Math.min(100, nitro + 7 * dt);
    } else {
      nitro = Math.min(100, nitro + 6.5 * dt);
    }

    const accelRate = isBraking ? 6.5 : isBoosting ? 3.8 : 2.6;
    pSpeedMph = THREE.MathUtils.damp(pSpeedMph, targetMph, accelRate, dt);
    if (pSpeedMph > topSpeedMph) topSpeedMph = pSpeedMph;

    // 2. Smooth Continuous Motorway Steering (razor-sharp lane cutting!)
    const steer = (keys.right ? 1 : 0) - (keys.left ? 1 : 0);
    const maxLatSpeed = 13.8 + (pSpeedMph - 100) * 0.03;
    pLatVel = THREE.MathUtils.damp(pLatVel, steer * maxLatSpeed, 14, dt);
    px += pLatVel * dt;

    // Guardrail soft clamp
    if (px < -ROAD_HALF_DRIVE) {
      px = -ROAD_HALF_DRIVE;
      pLatVel = Math.max(0, pLatVel * -0.2);
    } else if (px > ROAD_HALF_DRIVE) {
      px = ROAD_HALF_DRIVE;
      pLatVel = Math.min(0, pLatVel * -0.2);
    }

    // 3. Distance & Survival Score Accumulation (faster speed = higher score rate!)
    distanceMiles += (pSpeedMph / 3600) * dt;
    const speedMult = pSpeedMph >= 185 ? 2.5 : pSpeedMph >= 150 ? 1.8 : pSpeedMph >= 125 ? 1.3 : 1.0;
    scoreFloat += (pSpeedMph * 0.55) * speedMult * dt;
    score = Math.floor(scoreFloat);

    // 4. Scroll Endless Motorway World Elements
    const worldDz = pSpeedMph * MPH_TO_WORLD * dt;
    roadTex.offset.y -= worldDz * 0.068;

    for (const lamp of lampPairs) {
      lamp.position.z += worldDz;
      if (lamp.position.z > 28) lamp.position.z -= LAMP_COUNT * LAMP_SPACING;
    }
    for (const g of gantries) {
      g.position.z += worldDz;
      if (g.position.z > 25) g.position.z -= 96 * gantries.length;
    }
    for (const b of buildings) {
      b.position.z += worldDz * 0.72;
      if (b.position.z > 30) b.position.z -= 28 * 11;
    }

    // 5. Spawn Traffic Waves
    spawnTimer -= dt;
    if (spawnTimer <= 0) {
      spawnTrafficWave();
      const cadence = Math.max(0.46, 1.12 - Math.min(0.55, elapsed * 0.007) - (isBoosting ? 0.14 : 0));
      spawnTimer = cadence * (0.85 + Math.random() * 0.3);
    }

    // 6. Update Traffic, Detect Crashes & Award CLOSE CALL / DOUBLE GAP Bonuses!
    for (let i = traffic.length - 1; i >= 0; i -= 1) {
      const car = traffic[i];
      // Relative closing speed (player speed minus traffic car speed)
      const relMph = Math.max(14, pSpeedMph - car.speedMph);
      car.z += relMph * MPH_TO_WORLD * dt;
      car.mesh.position.z = car.z;

      // Exact AABB collision check (slightly forgiving margin so close gaps feel awesome!)
      const dx = Math.abs(car.x - px);
      const dz = Math.abs(car.z - 0);
      const hitW = car.halfW + PLAYER_HALF_W - 0.16;
      const hitL = car.halfL + PLAYER_HALF_L - 0.25;

      if (dx < hitW && dz < hitL) {
        crashGameOver();
        return;
      }

      // Close-Call Detection right as the traffic car passes the player's bumper cleanly!
      if (!car.passed && car.z > car.halfL + 0.3) {
        car.passed = true;
        const edgeGap = dx - (car.halfW + PLAYER_HALF_W);
        if (edgeGap < 1.48) {
          closeCalls += 1;
          const isDouble = elapsed - lastCloseCallTime < 0.55;
          const isRazor = edgeGap < 0.58;
          lastCloseCallTime = elapsed;
          comboTimer = 4.6;
          combo += 1;
          if (combo > maxCombo) maxCombo = combo;

          const baseBonus = isDouble ? 420 : isRazor ? 260 : 150;
          const gained = Math.round(baseBonus * combo * speedMult);
          scoreFloat += gained;
          score = Math.floor(scoreFloat);

          // Refill Nitro on every close gap!
          nitro = Math.min(100, nitro + (isDouble ? 34 : isRazor ? 26 : 18));
          shakeMag = Math.max(shakeMag, isDouble ? 0.34 : 0.18);

          const sparkX = (px + car.x) * 0.5;
          spawnSparks(sparkX, 0.75, 0.5, isDouble ? 28 : 16, isDouble ? 0x38bdf8 : 0xfbbf24);
          sfxCloseCall(combo, isDouble, isRazor);

          if (isDouble) {
            showCallout(`DOUBLE GAP!! +${gained.toLocaleString('en-GB')} (x${combo})`, 'cyan');
          } else if (isRazor) {
            showCallout(`RAZOR CLOSE CALL! +${gained.toLocaleString('en-GB')} (x${combo})`, 'gold');
          } else {
            showCallout(`CLOSE CALL! +${gained.toLocaleString('en-GB')} (x${combo})`, 'amber');
          }
        }
      }

      // Recycle past camera
      if (car.z > 24) {
        scene.remove(car.mesh);
        traffic.splice(i, 1);
      }
    }

    updateEngineAudio(pSpeedMph, isBoosting, true);
    updateHud();
  };

  // =========================================================================
  // VISUAL DRAW LOOP (60-120fps Chase Cam, FOV Warp, Speed Streaks & Body Roll)
  // =========================================================================
  const drawFrame = (dt, nowSec) => {
    if (state === 'title') {
      // Smooth motorway cruise demo behind the title overlay
      const demoDz = 118 * MPH_TO_WORLD * dt;
      roadTex.offset.y -= demoDz * 0.068;
      for (const lamp of lampPairs) {
        lamp.position.z += demoDz;
        if (lamp.position.z > 28) lamp.position.z -= LAMP_COUNT * LAMP_SPACING;
      }
      for (const g of gantries) {
        g.position.z += demoDz;
        if (g.position.z > 25) g.position.z -= 96 * gantries.length;
      }
      for (const b of buildings) {
        b.position.z += demoDz * 0.72;
        if (b.position.z > 30) b.position.z -= 28 * 11;
      }
      px = Math.sin(nowSec * 0.7) * 3.6;
      pLatVel = Math.cos(nowSec * 0.7) * 2.5;
      pSpeedMph = 118;
      updateEngineAudio(0, false, false);
    }

    playerRoot.position.x = px;
    // Crisp turn-in yaw + realistic suspension body roll as you gap traffic!
    playerBody.rotation.y = THREE.MathUtils.clamp(-pLatVel * 0.022, -0.26, 0.26);
    playerBody.rotation.z = THREE.MathUtils.clamp(pLatVel * 0.014, -0.18, 0.18);

    // Spin wheels & flare Nitro exhaust flames + Brake lights
    pWheels.forEach((w) => {
      w.rotation.x -= pSpeedMph * dt * 0.25;
    });
    pTailMat.emissiveIntensity = isBraking ? 4.2 : 1.5;

    const targetFlameOpacity = isBoosting ? 0.9 : 0;
    nitroFlameMat.opacity = THREE.MathUtils.damp(nitroFlameMat.opacity, targetFlameOpacity, 14, dt);
    const fScale = 0.85 + Math.sin(nowSec * 45) * 0.28;
    nitroFlames.forEach((f) => f.scale.set(1, fScale, 1));

    // Wind Speed Streaks at high speed
    const streakIntensity = THREE.MathUtils.clamp((pSpeedMph - 135) / 70, 0, 1);
    streakMat.opacity = state === 'playing' ? streakIntensity * 0.45 : 0;
    if (streakMat.opacity > 0.01) {
      const sz = pSpeedMph * MPH_TO_WORLD * 1.35 * dt;
      for (const s of streaks) {
        s.position.z += sz;
        if (s.position.z > 10) s.position.z = -85 - Math.random() * 20;
      }
    }

    // 3D Spark Particles
    let dirtySparks = false;
    for (let i = 0; i < SPARK_COUNT; i += 1) {
      if (sparkLife[i] > 0) {
        sparkLife[i] = Math.max(0, sparkLife[i] - dt * 1.9);
        sparkVel[i].y -= 16 * dt;
        sparkPos[i * 3] += sparkVel[i].x * dt;
        sparkPos[i * 3 + 1] += sparkVel[i].y * dt;
        sparkPos[i * 3 + 2] += sparkVel[i].z * dt;
        dirtySparks = true;
      } else {
        sparkPos[i * 3 + 1] = -999;
      }
    }
    if (dirtySparks) sparkGeo.attributes.position.needsUpdate = true;

    // Dynamic Chase Camera + Speed FOV Warp + Impact Shake
    shakeMag = Math.max(0, shakeMag - dt * 2.8);
    const sx = shakeMag > 0 && !prefersReduced ? (Math.random() - 0.5) * shakeMag * 0.55 : 0;
    const sy = shakeMag > 0 && !prefersReduced ? (Math.random() - 0.5) * shakeMag * 0.45 : 0;

    const targetFov = 58 + THREE.MathUtils.clamp((pSpeedMph - 95) / 115, 0, 1) * 19;
    if (Math.abs(camera.fov - targetFov) > 0.05) {
      camera.fov = THREE.MathUtils.damp(camera.fov, targetFov, 6, dt);
      camera.updateProjectionMatrix();
    }

    const narrow = window.innerWidth < 680;
    const targetCamZ = (narrow ? 8.8 : 7.8) + (isBoosting ? 0.65 : 0);
    const targetCamY = narrow ? 3.55 : 3.15;

    camera.position.x = THREE.MathUtils.damp(camera.position.x, px * 0.78, 8.5, dt) + sx;
    camera.position.y = THREE.MathUtils.damp(camera.position.y, targetCamY, 6, dt) + sy;
    camera.position.z = THREE.MathUtils.damp(camera.position.z, targetCamZ, 6, dt);
    camera.lookAt(px * 0.85, 0.72, -32);

    if (composer) composer.render();
    else renderer.render(scene, camera);
  };

  // =========================================================================
  // RESIZE, INPUTS & SCORE SUBMISSION
  // =========================================================================
  const onResize = () => {
    const w = Math.max(300, mount.clientWidth || window.innerWidth);
    const h = Math.max(400, mount.clientHeight || window.innerHeight);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
    if (!composer) setupComposer(w, h);
    else composer.setSize(w, h);
  };
  onResize();
  window.addEventListener('resize', onResize, { passive: true });

  window.addEventListener('keydown', (ev) => {
    if (document.activeElement && document.activeElement.tagName === 'INPUT') return;

    if (ev.code === 'ArrowLeft' || ev.code === 'KeyA') {
      keys.left = true;
      if (state === 'playing') ev.preventDefault();
    } else if (ev.code === 'ArrowRight' || ev.code === 'KeyD') {
      keys.right = true;
      if (state === 'playing') ev.preventDefault();
    } else if (ev.code === 'ArrowUp' || ev.code === 'KeyW' || ev.code === 'Space') {
      ev.preventDefault();
      if (state === 'title') startRun();
      else if (state === 'playing') keys.nitro = true;
    } else if (ev.code === 'ArrowDown' || ev.code === 'KeyS') {
      keys.brake = true;
      if (state === 'playing') ev.preventDefault();
    } else if (ev.code === 'Escape' || ev.code === 'KeyP') {
      if (boardModal && !boardModal.hidden) closeBoard();
      else if (state === 'playing' || state === 'paused') {
        ev.preventDefault();
        togglePause();
      }
    } else if (ev.code === 'KeyM') {
      muted = !muted;
      if (btnMute) {
        btnMute.textContent = muted ? 'Muted' : 'Sound On';
        btnMute.setAttribute('aria-pressed', muted ? 'true' : 'false');
      }
      if (muted) updateEngineAudio(0, false, false);
    }
  });

  window.addEventListener('keyup', (ev) => {
    if (ev.code === 'ArrowLeft' || ev.code === 'KeyA') keys.left = false;
    else if (ev.code === 'ArrowRight' || ev.code === 'KeyD') keys.right = false;
    else if (ev.code === 'ArrowUp' || ev.code === 'KeyW' || ev.code === 'Space') keys.nitro = false;
    else if (ev.code === 'ArrowDown' || ev.code === 'KeyS') keys.brake = false;
  });

  const bindHold = (el, keyName) => {
    if (!el) return;
    el.addEventListener('pointerdown', (ev) => {
      ev.preventDefault();
      keys[keyName] = true;
    });
    const stop = () => {
      keys[keyName] = false;
    };
    el.addEventListener('pointerup', stop);
    el.addEventListener('pointerleave', stop);
    el.addEventListener('pointercancel', stop);
  };
  bindHold(touchLeft, 'left');
  bindHold(touchRight, 'right');
  bindHold(touchNitro, 'nitro');
  bindHold(touchBrake, 'brake');

  document.querySelectorAll('[data-car-spec]').forEach((btn) => {
    btn.addEventListener('click', () => {
      applyCarSpec(btn.getAttribute('data-car-spec') || 'crimson');
    });
  });

  if (btnPlay) {
    btnPlay.addEventListener('click', () => {
      if (state === 'paused') togglePause();
      else startRun();
    });
  }
  if (btnPause) btnPause.addEventListener('click', togglePause);
  if (btnMute) {
    btnMute.addEventListener('click', () => {
      muted = !muted;
      btnMute.textContent = muted ? 'Muted' : 'Sound On';
      btnMute.setAttribute('aria-pressed', muted ? 'true' : 'false');
      if (muted) updateEngineAudio(0, false, false);
    });
  }
  if (btnBoard) btnBoard.addEventListener('click', () => openBoard());
  if (btnOvBoard) btnOvBoard.addEventListener('click', () => openBoard());
  if (btnCloseBoard) btnCloseBoard.addEventListener('click', closeBoard);

  if (scoreForm) {
    scoreForm.addEventListener('submit', async (ev) => {
      ev.preventDefault();
      if (submitted || score < 1) return;
      const name = String(driverInput ? driverInput.value : '').trim();
      if (name.length < 2) {
        if (submitStatusEl) {
          submitStatusEl.textContent = 'Enter at least 2 characters for your driver tag.';
          submitStatusEl.className = 'submit-status is-err';
        }
        return;
      }

      if (btnSubmit) btnSubmit.disabled = true;
      if (submitStatusEl) {
        submitStatusEl.textContent = 'Saving to live Cloudflare D1 leaderboard...';
        submitStatusEl.className = 'submit-status';
      }

      try {
        window.localStorage.setItem('motorway_gap_tag', name);
      } catch {
        // ignore
      }

      try {
        const res = await fetch('/api/scores', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            playerName: name,
            score: Math.floor(score),
            closeCalls,
            topSpeedMph: Math.round(topSpeedMph),
            distanceTenths: Math.round(distanceMiles * 10),
            maxCombo,
            carSpec: selectedSpec,
          }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Could not save score.');
        submitted = true;
        if (submitStatusEl) {
          submitStatusEl.textContent = `SAVED! Ranked #${data.rank} worldwide!`;
          submitStatusEl.className = 'submit-status is-ok';
        }
        renderLeaderboard(data.entries || [], data.id);
        openBoard(data.id);
      } catch (err) {
        if (btnSubmit) btnSubmit.disabled = false;
        if (submitStatusEl) {
          submitStatusEl.textContent = err instanceof Error ? err.message : 'Failed to save score.';
          submitStatusEl.className = 'submit-status is-err';
        }
      }
    });
  }

  // =========================================================================
  // FIXED-TIMESTEP LOOP (60Hz)
  // =========================================================================
  const FIXED_DT = 1 / 60;
  let acc = 0;
  let lastTs = performance.now();

  updateHud();
  showOverlay('title');
  fetchLeaderboard();

  const loop = (now) => {
    const rawDt = Math.min(0.05, Math.max(0, (now - lastTs) / 1000));
    lastTs = now;
    if (!document.hidden) {
      acc += rawDt;
      while (acc >= FIXED_DT) {
        updatePhysics(FIXED_DT);
        acc -= FIXED_DT;
      }
      drawFrame(rawDt, now * 0.001);
    } else {
      updateEngineAudio(0, false, false);
    }
    window.requestAnimationFrame(loop);
  };
  window.requestAnimationFrame(loop);
})();
