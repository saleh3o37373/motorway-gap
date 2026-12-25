// MOTORWAY GAP — Ultra-Smooth 3D High-Speed Twilight Motorway Cut-Up Arcade
// Continuous frame-rate-independent smooth steering & motion, PMREM twilight reflections,
// sculpted widebody supercar & realistic multi-part UK motorway traffic, Close Call / Double Gap
// combos, dynamic FOV warp, SVG tachometer + gear shifts, Web Audio & Live Cloudflare D1 Leaderboard
(() => {
  const mount = document.getElementById('stage-mount');
  if (!mount || typeof window.THREE === 'undefined') return;

  const THREE = window.THREE;
  const prefersReduced =
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // HUD DOM elements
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
  const speedVignetteEl = document.getElementById('speed-vignette');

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

  // Luxury Metallic Paint & Forged Rim Specs
  const CAR_SPECS = {
    crimson: { body: 0xe11d48, trim: 0x111521, rim: 0xe2e8f0, caliper: 0xfacc15 },
    midnight: { body: 0x2563eb, trim: 0x0f172a, rim: 0xf1f5f9, caliper: 0x38bdf8 },
    emerald: { body: 0x047857, trim: 0x0f172a, rim: 0xfcd34d, caliper: 0xf59e0b },
    sunset: { body: 0xf97316, trim: 0x14141c, rim: 0xd4d4d8, caliper: 0xef4444 },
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
  // SYNTHESIZED WEB AUDIO (Multi-Harmonic V8/I6 Engine + Doppler Whoosh + Crash)
  // =========================================================================
  let audioCtx = null;
  let engineOsc = null;
  let engineOsc2 = null;
  let engineSub = null;
  let engineFilter = null;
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
      engineSub = audioCtx.createOscillator();
      engineFilter = audioCtx.createBiquadFilter();
      engineFilter.type = 'lowpass';
      engineFilter.frequency.value = 420;
      engineFilter.Q.value = 1.6;
      engineGain = audioCtx.createGain();
      engineGain.gain.value = 0.0001;

      engineOsc.type = 'sawtooth';
      engineOsc2.type = 'triangle';
      engineSub.type = 'sine';
      engineOsc.frequency.value = 72;
      engineOsc2.frequency.value = 144;
      engineSub.frequency.value = 36;

      engineOsc.connect(engineFilter);
      engineOsc2.connect(engineFilter);
      engineSub.connect(engineFilter);
      engineFilter.connect(engineGain);
      engineGain.connect(audioCtx.destination);
      engineOsc.start();
      engineOsc2.start();
      engineSub.start();
    }
    return audioCtx;
  };

  const getGearAndRpm = (mph) => {
    if (mph < 92) return { gear: 3, rpm: 0.48 + ((mph - 70) / 22) * 0.45 };
    if (mph < 126) return { gear: 4, rpm: 0.46 + ((mph - 92) / 34) * 0.48 };
    if (mph < 168) return { gear: 5, rpm: 0.48 + ((mph - 126) / 42) * 0.48 };
    return { gear: 6, rpm: Math.min(1, 0.54 + ((mph - 168) / 56) * 0.46) };
  };

  const updateEngineAudio = (mph, boosting, active) => {
    if (!audioCtx || !engineOsc || !engineOsc2 || !engineSub || !engineFilter || !engineGain) return;
    const now = audioCtx.currentTime;
    if (!active || muted) {
      engineGain.gain.setTargetAtTime(0.0001, now, 0.08);
      return;
    }
    const { rpm } = getGearAndRpm(mph);
    const baseFreq = 52 + rpm * 88 + (boosting ? 22 : 0);
    engineOsc.frequency.setTargetAtTime(Math.max(44, baseFreq), now, 0.045);
    engineOsc2.frequency.setTargetAtTime(Math.max(88, baseFreq * 1.995), now, 0.045);
    engineSub.frequency.setTargetAtTime(Math.max(24, baseFreq * 0.5), now, 0.045);
    engineFilter.frequency.setTargetAtTime(boosting ? 920 : 380 + rpm * 300, now, 0.06);
    engineGain.gain.setTargetAtTime(boosting ? 0.052 : 0.034, now, 0.06);
  };

  const playTone = (freq, dur, type = 'triangle', vol = 0.11, endFreq = null, delay = 0) => {
    const ctx = ensureAudio();
    if (!ctx) return;
    const t = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (endFreq) osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  };

  const playWhoosh = (dur = 0.24, vol = 0.18, startFreq = 2100, endFreq = 280) => {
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
    filter.Q.value = 1.6;
    const g = ctx.createGain();
    g.gain.value = vol;
    src.connect(filter);
    filter.connect(g);
    g.connect(ctx.destination);
    src.start(now);
  };

  const sfxCloseCall = (comboCount, isDouble, isRazor) => {
    playWhoosh(0.24, isDouble ? 0.24 : 0.17, 2500, 260);
    const pitch = 460 * Math.pow(1.065, Math.min(comboCount, 12));
    playTone(pitch, 0.15, 'triangle', 0.1, pitch * 1.15);
    if (isRazor || isDouble) {
      playTone(pitch * 1.25, 0.18, 'sine', 0.11, pitch * 1.5, 0.04);
    }
    if (isDouble) {
      playTone(pitch * 1.5, 0.25, 'triangle', 0.12, pitch * 2.0, 0.08);
    }
  };

  const sfxCrash = () => {
    playWhoosh(0.48, 0.36, 950, 110);
    playTone(130, 0.4, 'sawtooth', 0.2, 30);
    playTone(88, 0.34, 'square', 0.12, 24, 0.03);
  };

  // =========================================================================
  // THREE.JS SCENE, PMREM TWILIGHT REFLECTIONS, GOLDEN-DUSK SKY & LIGHTING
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
  renderer.toneMappingExposure = 1.18;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.domElement.className = 'game-canvas';
  mount.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  // Rich twilight violet-indigo atmosphere instead of flat navy
  scene.background = new THREE.Color(0x131126);
  scene.fog = new THREE.FogExp2(0x191430, 0.0049);

  // Build procedural PMREM Twilight Environment Map so metallic cars & wet tarmac gleam!
  try {
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envScene = new THREE.Scene();
    const envGeo = new THREE.SphereGeometry(20, 24, 16);
    const envCanvas = document.createElement('canvas');
    envCanvas.width = 256;
    envCanvas.height = 128;
    const ectx = envCanvas.getContext('2d');
    const eg = ectx.createLinearGradient(0, 0, 0, 128);
    eg.addColorStop(0.0, '#100c24');
    eg.addColorStop(0.32, '#2d1c52');
    eg.addColorStop(0.52, '#a83c63');
    eg.addColorStop(0.64, '#f59e0b');
    eg.addColorStop(0.72, '#fef08a');
    eg.addColorStop(0.82, '#1f2338');
    eg.addColorStop(1.0, '#090b14');
    ectx.fillStyle = eg;
    ectx.fillRect(0, 0, 256, 128);
    // Overhead cool cyan & warm sodium streetlamp strips for crisp car-roof reflections
    ectx.fillStyle = 'rgba(255, 232, 180, 0.85)';
    for (let x = 16; x < 256; x += 48) {
      ectx.fillRect(x, 36, 14, 6);
    }
    ectx.fillStyle = 'rgba(56, 189, 248, 0.55)';
    for (let x = 36; x < 256; x += 64) {
      ectx.fillRect(x, 48, 12, 4);
    }
    const envTex = new THREE.CanvasTexture(envCanvas);
    envTex.colorSpace = THREE.SRGBColorSpace;
    const envSphere = new THREE.Mesh(
      envGeo,
      new THREE.MeshBasicMaterial({ map: envTex, side: THREE.BackSide })
    );
    envScene.add(envSphere);
    scene.environment = pmrem.fromScene(envScene, 0.04).texture;
    pmrem.dispose();
  } catch {
    // fallback safely if PMREM unavailable
  }

  // Low aggressive 3rd-person chase cam looking smoothly down the twilight motorway
  const camera = new THREE.PerspectiveCamera(58, 16 / 9, 0.15, 340);
  camera.position.set(0, 3.05, 7.6);
  camera.lookAt(0, 0.85, -34);

  const hemiLight = new THREE.HemisphereLight(0xa5b4fc, 0x2e1a36, 1.15);
  scene.add(hemiLight);

  // Warm sunset rim light from ahead + crisp cool key fill from above
  const sunsetKey = new THREE.DirectionalLight(0xffb870, 2.3);
  sunsetKey.position.set(14, 24, -42);
  sunsetKey.castShadow = true;
  sunsetKey.shadow.mapSize.set(1024, 1024);
  sunsetKey.shadow.camera.left = -22;
  sunsetKey.shadow.camera.right = 22;
  sunsetKey.shadow.camera.top = 30;
  sunsetKey.shadow.camera.bottom = -48;
  scene.add(sunsetKey);

  const rimFill = new THREE.DirectionalLight(0x7dd3fc, 0.95);
  rimFill.position.set(-18, 28, 22);
  scene.add(rimFill);

  // Breathtaking Golden-Dusk → Neon-Violet Sky Backdrop with Low Sunset Sun & Starfield
  const createSkyBackdrop = () => {
    const c = document.createElement('canvas');
    c.width = 1024;
    c.height = 512;
    const ctx = c.getContext('2d');
    const g = ctx.createLinearGradient(0, 0, 0, 512);
    g.addColorStop(0.0, '#09091a');
    g.addColorStop(0.32, '#1a153a');
    g.addColorStop(0.58, '#3b1d5a');
    g.addColorStop(0.76, '#8b2955');
    g.addColorStop(0.89, '#e86832');
    g.addColorStop(0.97, '#fbbf24');
    g.addColorStop(1.0, '#fef08a');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 1024, 512);

    // Subtle twilight stars near the upper zenith
    for (let i = 0; i < 140; i += 1) {
      const sx = Math.random() * 1024;
      const sy = Math.random() * 210;
      const a = 0.15 + Math.random() * 0.55;
      ctx.fillStyle = `rgba(226, 232, 240, ${a.toFixed(2)})`;
      ctx.fillRect(sx, sy, 2, 2);
    }

    // Glowing low sunset sun & warm atmospheric halo directly down the motorway!
    const sunX = 512;
    const sunY = 468;
    const halo = ctx.createRadialGradient(sunX, sunY, 12, sunX, sunY, 220);
    halo.addColorStop(0, 'rgba(255, 251, 214, 0.96)');
    halo.addColorStop(0.22, 'rgba(251, 191, 36, 0.7)');
    halo.addColorStop(0.55, 'rgba(244, 63, 94, 0.28)');
    halo.addColorStop(1, 'rgba(244, 63, 94, 0)');
    ctx.fillStyle = halo;
    ctx.fillRect(sunX - 240, sunY - 240, 480, 300);

    // Soft distant twilight clouds catching sunset coral highlights
    ctx.fillStyle = 'rgba(251, 146, 60, 0.14)';
    [
      [180, 345, 220, 18],
      [760, 330, 260, 22],
      [480, 300, 300, 16],
      [290, 380, 190, 14],
      [690, 385, 210, 15],
    ].forEach(([cx, cy, rw, rh]) => {
      ctx.beginPath();
      ctx.ellipse(cx, cy, rw, rh, 0, 0, Math.PI * 2);
      ctx.fill();
    });

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  };
  const skyPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(540, 180),
    new THREE.MeshBasicMaterial({ map: createSkyBackdrop(), fog: false, depthWrite: false })
  );
  skyPlane.position.set(0, 74, -295);
  scene.add(skyPlane);

  // =========================================================================
  // ENDLESS 4-LANE UK MOTORWAY (Wet Reflective Asphalt, Guardrails, Streetlights, Gantries)
  // =========================================================================
  const LANE_CENTERS = [-5.1, -1.7, 1.7, 5.1];
  const ROAD_WIDTH = 15.2;
  const ROAD_HALF_DRIVE = 6.35;

  const createRoadTextures = () => {
    const c = document.createElement('canvas');
    c.width = 1024;
    c.height = 1024;
    const ctx = c.getContext('2d');

    // Deep slate wet-sheen motorway tarmac
    ctx.fillStyle = '#181c2b';
    ctx.fillRect(0, 0, 1024, 1024);

    // Subtle worn dark tire tracks down each of the 4 lanes
    [152, 392, 632, 872].forEach((lx) => {
      const tg = ctx.createLinearGradient(lx - 85, 0, lx + 85, 0);
      tg.addColorStop(0, 'rgba(0,0,0,0)');
      tg.addColorStop(0.28, 'rgba(7, 9, 18, 0.34)');
      tg.addColorStop(0.5, 'rgba(255,255,255,0.03)');
      tg.addColorStop(0.72, 'rgba(7, 9, 18, 0.34)');
      tg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = tg;
      ctx.fillRect(lx - 85, 0, 170, 1024);
    });

    // High-res asphalt micro-grain
    for (let i = 0; i < 4200; i += 1) {
      const gx = Math.random() * 1024;
      const gy = Math.random() * 1024;
      ctx.fillStyle = Math.random() > 0.5 ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.09)';
      ctx.fillRect(gx, gy, 2, 5);
    }

    // Warm streetlight glow pools along both edges of the tarmac
    const leftGlow = ctx.createRadialGradient(70, 512, 10, 70, 512, 220);
    leftGlow.addColorStop(0, 'rgba(251, 191, 36, 0.14)');
    leftGlow.addColorStop(1, 'rgba(251, 191, 36, 0)');
    ctx.fillStyle = leftGlow;
    ctx.fillRect(0, 260, 290, 504);

    const rightGlow = ctx.createRadialGradient(954, 512, 10, 954, 512, 220);
    rightGlow.addColorStop(0, 'rgba(251, 191, 36, 0.14)');
    rightGlow.addColorStop(1, 'rgba(251, 191, 36, 0)');
    ctx.fillStyle = rightGlow;
    ctx.fillRect(734, 260, 290, 504);

    // Hard shoulder rumble strips & crisp edge lines (amber left central reservation, crisp white right)
    ctx.fillStyle = '#f59e0b';
    ctx.fillRect(28, 0, 12, 1024);
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(984, 0, 12, 1024);

    // 3 dashed white UK motorway lane dividers + bright glowing cat's-eye studs
    const divXs = [272, 512, 752];
    divXs.forEach((dx) => {
      ctx.fillStyle = '#f1f5f9';
      for (let y = 40; y < 1024; y += 256) {
        ctx.fillRect(dx - 5, y, 10, 114);
      }
      for (let y = 192; y < 1024; y += 256) {
        ctx.fillStyle = 'rgba(251, 191, 36, 0.45)';
        ctx.fillRect(dx - 9, y - 4, 18, 18);
        ctx.fillStyle = '#fef08a';
        ctx.fillRect(dx - 4, y, 8, 10);
      }
    });

    const colorTex = new THREE.CanvasTexture(c);
    colorTex.wrapS = THREE.RepeatWrapping;
    colorTex.wrapT = THREE.RepeatWrapping;
    colorTex.repeat.set(1, 18);
    colorTex.anisotropy = Math.min(16, renderer.capabilities.getMaxAnisotropy());
    colorTex.colorSpace = THREE.SRGBColorSpace;

    // Roughness map so tire tracks and damp patches catch realistic specular sheen
    const rc = document.createElement('canvas');
    rc.width = 256;
    rc.height = 256;
    const rctx = rc.getContext('2d');
    rctx.fillStyle = '#5c5c5c';
    rctx.fillRect(0, 0, 256, 256);
    [38, 98, 158, 218].forEach((lx) => {
      rctx.fillStyle = '#343434';
      rctx.fillRect(lx - 14, 0, 28, 256);
    });
    for (let i = 0; i < 600; i += 1) {
      rctx.fillStyle = Math.random() > 0.5 ? '#484848' : '#727272';
      rctx.fillRect(Math.random() * 256, Math.random() * 256, 3, 6);
    }
    const roughTex = new THREE.CanvasTexture(rc);
    roughTex.wrapS = THREE.RepeatWrapping;
    roughTex.wrapT = THREE.RepeatWrapping;
    roughTex.repeat.set(1, 18);

    return { colorTex, roughTex };
  };

  const { colorTex: roadTex, roughTex: roadRoughTex } = createRoadTextures();
  const roadMat = new THREE.MeshStandardMaterial({
    map: roadTex,
    roughnessMap: roadRoughTex,
    roughness: 0.44,
    metalness: 0.24,
  });
  const roadMesh = new THREE.Mesh(new THREE.PlaneGeometry(ROAD_WIDTH, 360), roadMat);
  roadMesh.rotation.x = -Math.PI / 2;
  roadMesh.position.set(0, 0, -155);
  roadMesh.receiveShadow = true;
  scene.add(roadMesh);

  // Dark embankment flanking the motorway
  const groundMat = new THREE.MeshStandardMaterial({ color: 0x0e0d1d, roughness: 0.94 });
  const groundMesh = new THREE.Mesh(new THREE.PlaneGeometry(300, 360), groundMat);
  groundMesh.rotation.x = -Math.PI / 2;
  groundMesh.position.set(0, -0.06, -155);
  scene.add(groundMesh);

  // Double-rail sculpted metallic Armco barriers + roadside concrete curb
  const railMat = new THREE.MeshStandardMaterial({
    color: 0xcbd5e1,
    roughness: 0.28,
    metalness: 0.88,
  });
  const curbMat = new THREE.MeshStandardMaterial({ color: 0x26293d, roughness: 0.78 });
  [-7.95, 7.95].forEach((rx) => {
    const upperRail = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.28, 360), railMat);
    upperRail.position.set(rx, 0.72, -155);
    scene.add(upperRail);

    const lowerRail = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.22, 360), railMat);
    lowerRail.position.set(rx, 0.36, -155);
    scene.add(lowerRail);

    const curb = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.16, 360), curbMat);
    curb.position.set(rx + Math.sign(rx) * 0.25, 0.05, -155);
    scene.add(curb);
  });

  // Soft glowing radial sprite texture for lamp halos & brake glow
  const createGlowSpriteTex = (innerHex, outerRgba) => {
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 128;
    const ctx = c.getContext('2d');
    const g = ctx.createRadialGradient(64, 64, 4, 64, 64, 62);
    g.addColorStop(0, innerHex);
    g.addColorStop(0.35, outerRgba);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  };
  const lampHaloMat = new THREE.SpriteMaterial({
    map: createGlowSpriteTex('#fff7d6', 'rgba(251, 191, 36, 0.42)'),
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });

  // Scrolling Streetlights + Guardrail Reflector Posts
  const poleMat = new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.82, roughness: 0.3 });
  const bulbMat = new THREE.MeshBasicMaterial({ color: 0xfffbeb });
  const refRedMat = new THREE.MeshBasicMaterial({ color: 0xf43f5e });
  const refAmberMat = new THREE.MeshBasicMaterial({ color: 0xfbbf24 });
  const lampPairs = [];
  const LAMP_SPACING = 24;
  const LAMP_COUNT = 14;

  for (let i = 0; i < LAMP_COUNT; i += 1) {
    const grp = new THREE.Group();
    [-8.9, 8.9].forEach((lx) => {
      const side = Math.sign(lx);
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.16, 9.2, 8), poleMat);
      pole.position.set(lx, 4.6, 0);
      grp.add(pole);

      const arm = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.13, 0.13), poleMat);
      arm.position.set(lx - side * 1.25, 9.15, 0);
      grp.add(arm);

      const fixture = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.15, 0.42), poleMat);
      fixture.position.set(lx - side * 2.35, 9.12, 0);
      grp.add(fixture);

      const lamp = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.09, 0.32), bulbMat);
      lamp.position.set(lx - side * 2.35, 9.02, 0);
      grp.add(lamp);

      const halo = new THREE.Sprite(lampHaloMat);
      halo.position.set(lx - side * 2.35, 8.85, 0);
      halo.scale.set(4.8, 4.8, 1);
      grp.add(halo);

      // Guardrail reflector bollard midway between posts
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.95, 0.14), poleMat);
      post.position.set(side * 7.82, 0.48, 0);
      grp.add(post);

      const reflector = new THREE.Mesh(
        new THREE.BoxGeometry(0.16, 0.22, 0.12),
        side < 0 ? refAmberMat : refRedMat
      );
      reflector.position.set(side * 7.72, 0.72, 0.08);
      grp.add(reflector);
    });
    grp.position.z = 22 - i * LAMP_SPACING;
    scene.add(grp);
    lampPairs.push(grp);
  }

  // Detailed Trussed UK Motorway Gantries
  const createGantrySignTexture = (textTop, textBottom) => {
    const c = document.createElement('canvas');
    c.width = 1024;
    c.height = 256;
    const ctx = c.getContext('2d');
    const bg = ctx.createLinearGradient(0, 0, 0, 256);
    bg.addColorStop(0, '#0f56a3');
    bg.addColorStop(1, '#083a73');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 1024, 256);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 12;
    ctx.strokeRect(12, 12, 1000, 232);
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 66px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(textTop, 512, 108);
    ctx.fillStyle = '#fcd34d';
    ctx.font = '800 44px system-ui, sans-serif';
    ctx.fillText(textBottom, 512, 186);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  };

  const gantrySpecs = [
    ['M1 NORTH  ·  LEEDS  ·  YORK', '4 LANES OPEN  ·  GAP TRAFFIC'],
    ['M62 WEST  ·  MANCHESTER', 'CLOSE CALLS REFILL NITROUS'],
    ['A1(M) EXPRESS  ·  LONDON', 'STAY SHARP  ·  220 MPH LIMIT'],
  ];
  const gantries = [];
  const gantryGreenMat = new THREE.MeshBasicMaterial({ color: 0x22c55e });

  gantrySpecs.forEach(([topTxt, botTxt], idx) => {
    const g = new THREE.Group();
    [-9.1, 9.1].forEach((gx) => {
      const leg1 = new THREE.Mesh(new THREE.BoxGeometry(0.36, 8.2, 0.36), poleMat);
      leg1.position.set(gx, 4.1, -0.35);
      g.add(leg1);
      const leg2 = new THREE.Mesh(new THREE.BoxGeometry(0.36, 8.2, 0.36), poleMat);
      leg2.position.set(gx, 4.1, 0.35);
      g.add(leg2);
    });
    const topBeam = new THREE.Mesh(new THREE.BoxGeometry(18.8, 0.36, 0.8), poleMat);
    topBeam.position.set(0, 8.25, 0);
    g.add(topBeam);
    const lowBeam = new THREE.Mesh(new THREE.BoxGeometry(18.8, 0.32, 0.8), poleMat);
    lowBeam.position.set(0, 6.75, 0);
    g.add(lowBeam);

    const signMat = new THREE.MeshBasicMaterial({ map: createGantrySignTexture(topTxt, botTxt) });
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(11.6, 2.8), signMat);
    sign.position.set(0, 7.65, 0.44);
    g.add(sign);

    LANE_CENTERS.forEach((lx) => {
      const box = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.56, 0.24), poleMat);
      box.position.set(lx, 6.1, 0.36);
      g.add(box);
      const dot = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.32, 0.08), gantryGreenMat);
      dot.position.set(lx, 6.1, 0.5);
      g.add(dot);
    });

    g.position.z = -58 - idx * 102;
    scene.add(g);
    gantries.push(g);
  });

  // Layered Illuminated Twilight City Skyline (Gold, Ice Cyan & Rose Windows + Rooftop Beacons)
  const createBuildingTexture = (paletteShift) => {
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 256;
    const ctx = c.getContext('2d');
    ctx.fillStyle = paletteShift === 0 ? '#111124' : '#16132b';
    ctx.fillRect(0, 0, 128, 256);
    for (let y = 12; y < 244; y += 12) {
      const floorLit = Math.random() > 0.22;
      for (let x = 8; x < 120; x += 14) {
        if (floorLit && Math.random() > 0.45) {
          const r = Math.random();
          ctx.fillStyle =
            r > 0.82
              ? 'rgba(56, 189, 248, 0.72)'
              : r > 0.7
                ? 'rgba(244, 114, 182, 0.55)'
                : 'rgba(253, 224, 71, 0.58)';
          ctx.fillRect(x, y, 8, 5);
        }
      }
    }
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  };
  const bTexA = createBuildingTexture(0);
  const bTexB = createBuildingTexture(1);
  const bMats = [bTexA, bTexB].map(
    (tex) =>
      new THREE.MeshStandardMaterial({
        color: 0x1b1936,
        map: tex,
        emissive: 0xffffff,
        emissiveMap: tex,
        emissiveIntensity: 0.52,
        roughness: 0.72,
      })
  );
  const beaconMat = new THREE.MeshBasicMaterial({ color: 0xf43f5e });
  const buildings = [];
  for (let i = 0; i < 32; i += 1) {
    const side = i % 2 === 0 ? -1 : 1;
    const h = 14 + (i % 7) * 8;
    const w = 6 + (i % 4) * 3.2;
    const d = 8 + (i % 3) * 4.5;
    const grp = new THREE.Group();
    const tower = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), bMats[i % 2]);
    tower.position.y = h * 0.5 - 0.5;
    grp.add(tower);
    if (h > 36) {
      const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.14, 4.5, 6), poleMat);
      spire.position.y = h + 1.6;
      grp.add(spire);
      const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.28, 8, 8), beaconMat);
      beacon.position.y = h + 3.9;
      grp.add(beacon);
    }
    grp.position.set(side * (21 + (i % 5) * 7.5), 0, 12 - i * 10.5);
    scene.add(grp);
    buildings.push(grp);
  }

  // 3D Wind Speed Streaks (appear at 140+ MPH / Nitro!)
  const STREAK_COUNT = 64;
  const streakGeo = new THREE.BoxGeometry(0.045, 0.045, 6.0);
  const streakMat = new THREE.MeshBasicMaterial({
    color: 0xe0f2fe,
    transparent: true,
    opacity: 0,
  });
  const streaks = [];
  for (let i = 0; i < STREAK_COUNT; i += 1) {
    const m = new THREE.Mesh(streakGeo, streakMat);
    const side = Math.random() > 0.5 ? 1 : -1;
    m.position.set(side * (3.6 + Math.random() * 8.5), 0.7 + Math.random() * 5.2, -Math.random() * 95);
    scene.add(m);
    streaks.push(m);
  }

  // Shared Ground Contact Shadow + UK Number Plate Texture Helper
  const shadowTex = (() => {
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 128;
    const ctx = c.getContext('2d');
    const g = ctx.createRadialGradient(64, 64, 10, 64, 64, 62);
    g.addColorStop(0, 'rgba(0, 0, 0, 0.78)');
    g.addColorStop(0.7, 'rgba(0, 0, 0, 0.42)');
    g.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
    return new THREE.CanvasTexture(c);
  })();
  const contactShadowMat = new THREE.MeshBasicMaterial({
    map: shadowTex,
    transparent: true,
    depthWrite: false,
  });

  const tailGlowPoolTex = createGlowSpriteTex('rgba(255, 42, 68, 0.55)', 'rgba(255, 20, 50, 0.16)');
  const tailGlowPoolMat = new THREE.MeshBasicMaterial({
    map: tailGlowPoolTex,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });

  const headBeamPoolTex = (() => {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext('2d');
    const g = ctx.createRadialGradient(128, 240, 8, 128, 130, 140);
    g.addColorStop(0, 'rgba(224, 242, 254, 0.52)');
    g.addColorStop(0.55, 'rgba(186, 230, 253, 0.18)');
    g.addColorStop(1, 'rgba(186, 230, 253, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 256);
    return new THREE.CanvasTexture(c);
  })();

  const createUkPlateTex = (text) => {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 64;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#facc15';
    ctx.fillRect(0, 0, 256, 64);
    ctx.fillStyle = '#1d4ed8';
    ctx.fillRect(0, 0, 28, 64);
    ctx.fillStyle = '#ffffff';
    ctx.font = '800 14px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('UK', 14, 42);
    ctx.fillStyle = '#09090b';
    ctx.font = '900 38px monospace';
    ctx.fillText(text, 142, 46);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  };

  // =========================================================================
  // HERO SCULPTED WIDEBODY 3D PLAYER SUPERCAR (Clearcoat Metallic + Full Detail)
  // =========================================================================
  const PLAYER_HALF_W = 0.88;
  const PLAYER_HALF_L = 1.94;

  const playerRoot = new THREE.Group();
  playerRoot.position.set(LANE_CENTERS[2], 0, 0);
  scene.add(playerRoot);

  const playerBody = new THREE.Group();
  playerRoot.add(playerBody);

  // Ground contact shadow + red taillight tarmac glow + dual xenon headlight pools!
  const pShadow = new THREE.Mesh(new THREE.PlaneGeometry(2.9, 5.2), contactShadowMat);
  pShadow.rotation.x = -Math.PI / 2;
  pShadow.position.set(0, 0.025, 0.05);
  playerRoot.add(pShadow);

  const pTailGlow = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 3.0), tailGlowPoolMat);
  pTailGlow.rotation.x = -Math.PI / 2;
  pTailGlow.position.set(0, 0.03, 2.55);
  playerRoot.add(pTailGlow);

  const pHeadPool = new THREE.Mesh(
    new THREE.PlaneGeometry(4.4, 15.5),
    new THREE.MeshBasicMaterial({
      map: headBeamPoolTex,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  pHeadPool.rotation.x = -Math.PI / 2;
  pHeadPool.position.set(0, 0.03, -9.4);
  playerRoot.add(pHeadPool);

  // Glossy automotive clearcoat physical material
  const pPaintMat = new THREE.MeshPhysicalMaterial({
    color: CAR_SPECS[selectedSpec].body,
    roughness: 0.16,
    metalness: 0.72,
    clearcoat: 1.0,
    clearcoatRoughness: 0.06,
  });
  const pTrimMat = new THREE.MeshStandardMaterial({
    color: CAR_SPECS[selectedSpec].trim,
    roughness: 0.34,
    metalness: 0.58,
  });
  const pGlassMat = new THREE.MeshPhysicalMaterial({
    color: 0x090d1a,
    roughness: 0.05,
    metalness: 0.92,
    clearcoat: 1.0,
  });
  const pChromeMat = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    metalness: 0.95,
    roughness: 0.14,
  });
  const pRimMat = new THREE.MeshStandardMaterial({
    color: CAR_SPECS[selectedSpec].rim,
    metalness: 0.92,
    roughness: 0.16,
  });
  const pCaliperMat = new THREE.MeshBasicMaterial({ color: CAR_SPECS[selectedSpec].caliper });
  const pTailMat = new THREE.MeshStandardMaterial({
    color: 0xff1730,
    emissive: 0xff1730,
    emissiveIntensity: 1.9,
  });
  const pHeadMat = new THREE.MeshBasicMaterial({ color: 0xf8fafc });

  // Sculpted main chassis deck + widebody haunches
  const mainDeck = new THREE.Mesh(new THREE.BoxGeometry(1.94, 0.44, 4.12), pPaintMat);
  mainDeck.position.set(0, 0.52, 0);
  mainDeck.castShadow = true;
  playerBody.add(mainDeck);

  // Flared front & rear widebody fenders
  [-0.94, 0.94].forEach((fx) => {
    const rearFender = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.42, 1.48), pPaintMat);
    rearFender.position.set(fx, 0.58, 1.18);
    playerBody.add(rearFender);

    const frontFender = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.38, 1.32), pPaintMat);
    frontFender.position.set(fx * 0.98, 0.54, -1.22);
    playerBody.add(frontFender);

    const skirt = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.12, 2.25), pTrimMat);
    skirt.position.set(fx, 0.26, 0);
    playerBody.add(skirt);

    // Sculpted Wing Mirrors
    const mirror = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.12, 0.2), pTrimMat);
    mirror.position.set(fx * 0.92, 0.92, -0.58);
    playerBody.add(mirror);
  });

  // Sloped power-dome bonnet & carbon front splitter
  const hood = new THREE.Mesh(new THREE.BoxGeometry(1.74, 0.22, 1.48), pPaintMat);
  hood.position.set(0, 0.74, -1.22);
  hood.rotation.x = 0.08;
  playerBody.add(hood);

  const hoodVent = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.04, 0.46), pTrimMat);
  hoodVent.position.set(0, 0.84, -1.28);
  hoodVent.rotation.x = 0.08;
  playerBody.add(hoodVent);

  const splitter = new THREE.Mesh(new THREE.BoxGeometry(2.04, 0.09, 0.48), pTrimMat);
  splitter.position.set(0, 0.25, -2.04);
  playerBody.add(splitter);

  // Aerodynamic Fastback Greenhouse (angled windshield + roof + rear fastback glass)
  const cabinCore = new THREE.Mesh(new THREE.BoxGeometry(1.46, 0.42, 1.56), pGlassMat);
  cabinCore.position.set(0, 0.96, 0.05);
  cabinCore.castShadow = true;
  playerBody.add(cabinCore);

  const windshield = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.08, 0.92), pGlassMat);
  windshield.position.set(0, 0.96, -0.78);
  windshield.rotation.x = 0.52;
  playerBody.add(windshield);

  const rearGlass = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.08, 1.15), pGlassMat);
  rearGlass.position.set(0, 0.96, 1.06);
  rearGlass.rotation.x = -0.34;
  playerBody.add(rearGlass);

  const roof = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.09, 1.18), pPaintMat);
  roof.position.set(0, 1.19, 0.08);
  playerBody.add(roof);

  // Rear decklid + Carbon Swan-Neck GT Wing with endplates
  const rearDeck = new THREE.Mesh(new THREE.BoxGeometry(1.86, 0.16, 0.85), pPaintMat);
  rearDeck.position.set(0, 0.78, 1.62);
  playerBody.add(rearDeck);

  const wingBlade = new THREE.Mesh(new THREE.BoxGeometry(1.98, 0.07, 0.36), pTrimMat);
  wingBlade.position.set(0, 1.18, 1.9);
  wingBlade.rotation.x = 0.08;
  playerBody.add(wingBlade);
  [-0.99, 0.99].forEach((ex) => {
    const endplate = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.28, 0.48), pPaintMat);
    endplate.position.set(ex, 1.14, 1.9);
    playerBody.add(endplate);
  });
  [-0.56, 0.56].forEach((sx) => {
    const strut = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.38, 0.2), pTrimMat);
    strut.position.set(sx, 0.98, 1.86);
    playerBody.add(strut);
  });

  // Sculpted Rear Diffuser + Vertical Strakes + Quad Chrome Exhaust Tips
  const diffuser = new THREE.Mesh(new THREE.BoxGeometry(1.88, 0.28, 0.26), pTrimMat);
  diffuser.position.set(0, 0.34, 2.02);
  playerBody.add(diffuser);
  [-0.24, 0, 0.24].forEach((dx) => {
    const fin = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.24, 0.28), pTrimMat);
    fin.position.set(dx, 0.3, 2.06);
    playerBody.add(fin);
  });
  const exhaustGeo = new THREE.CylinderGeometry(0.075, 0.075, 0.22, 12);
  [-0.64, -0.44, 0.44, 0.64].forEach((ex) => {
    const tip = new THREE.Mesh(exhaustGeo, pChromeMat);
    tip.rotation.x = Math.PI / 2;
    tip.position.set(ex, 0.31, 2.12);
    playerBody.add(tip);
  });

  // UK Rear Number Plate ("M1 GAP")
  const plateMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(0.68, 0.17),
    new THREE.MeshBasicMaterial({ map: createUkPlateTex('M1 GAP') })
  );
  plateMesh.position.set(0, 0.53, 2.08);
  playerBody.add(plateMesh);

  // Signature Sculpted LED Taillight Cluster + Full-Width Bridge + 3rd High Brake Light
  [-0.66, 0.66].forEach((tx) => {
    const tl = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.14, 0.08), pTailMat);
    tl.position.set(tx, 0.72, 2.08);
    playerBody.add(tl);
    const lowerHook = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.06, 0.08), pTailMat);
    lowerHook.position.set(tx + Math.sign(tx) * 0.1, 0.62, 2.08);
    playerBody.add(lowerHook);
  });
  const tailBridge = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.055, 0.07), pTailMat);
  tailBridge.position.set(0, 0.72, 2.08);
  playerBody.add(tailBridge);

  const highBrakeMat = new THREE.MeshBasicMaterial({ color: 0xff1e38 });
  const highBrake = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.04, 0.06), highBrakeMat);
  highBrake.position.set(0, 1.15, 0.72);
  playerBody.add(highBrake);

  // Aggressive Dual Xenon Headlights + Dynamic Headlight Light
  [-0.68, 0.68].forEach((hx) => {
    const hl = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.12, 0.08), pHeadMat);
    hl.position.set(hx, 0.58, -2.07);
    playerBody.add(hl);
  });
  const headBeamLight = new THREE.PointLight(0xe0f2fe, 16, 26, 1.4);
  headBeamLight.position.set(0, 1.1, -6.5);
  playerRoot.add(headBeamLight);

  // Nitro Afterburner Point Light (blazes cyan onto the tarmac behind the car under Boost!)
  const nitroLight = new THREE.PointLight(0x38bdf8, 0, 14, 1.6);
  nitroLight.position.set(0, 0.6, 3.2);
  playerRoot.add(nitroLight);

  // 4 Detailed Rotating Forged Alloy Wheels + Visible Brake Calipers
  const wheelMat = new THREE.MeshStandardMaterial({ color: 0x0c101b, roughness: 0.84 });
  const wheelGeo = new THREE.CylinderGeometry(0.39, 0.39, 0.34, 20);
  const rimGeo = new THREE.CylinderGeometry(0.26, 0.26, 0.36, 14);
  const spokeGeo = new THREE.BoxGeometry(0.37, 0.07, 0.44);
  const pWheels = [];
  [
    [-0.98, 0.39, -1.3],
    [0.98, 0.39, -1.3],
    [-1.0, 0.39, 1.28],
    [1.0, 0.39, 1.28],
  ].forEach(([wx, wy, wz]) => {
    const wg = new THREE.Group();
    const tire = new THREE.Mesh(wheelGeo, wheelMat);
    tire.rotation.z = Math.PI / 2;
    const rim = new THREE.Mesh(rimGeo, pRimMat);
    rim.rotation.z = Math.PI / 2;
    const spokeA = new THREE.Mesh(spokeGeo, pRimMat);
    const spokeB = new THREE.Mesh(spokeGeo, pRimMat);
    spokeB.rotation.x = Math.PI / 2;
    wg.add(tire, rim, spokeA, spokeB);
    wg.position.set(wx, wy, wz);
    playerBody.add(wg);
    pWheels.push(wg);

    const cal = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.22, 0.16), pCaliperMat);
    cal.position.set(wx * 0.92, wy + 0.05, wz + 0.1);
    playerBody.add(cal);
  });

  // Quad Exhaust Layered Nitro Flames (Outer cyan + white-hot core!)
  const nitroFlameOuterMat = new THREE.MeshBasicMaterial({
    color: 0x38bdf8,
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const nitroFlameCoreMat = new THREE.MeshBasicMaterial({
    color: 0xf8fafc,
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const nitroFlames = [-0.64, -0.44, 0.44, 0.64].map((fx) => {
    const fg = new THREE.Group();
    const outer = new THREE.Mesh(new THREE.ConeGeometry(0.12, 1.5, 10), nitroFlameOuterMat);
    outer.rotation.x = Math.PI / 2;
    outer.position.z = 0.65;
    const core = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.9, 8), nitroFlameCoreMat);
    core.rotation.x = Math.PI / 2;
    core.position.z = 0.42;
    fg.add(outer, core);
    fg.position.set(fx, 0.31, 2.15);
    playerBody.add(fg);
    return fg;
  });

  const applyCarSpec = (specKey) => {
    const spec = CAR_SPECS[specKey] || CAR_SPECS.crimson;
    selectedSpec = CAR_SPECS[specKey] ? specKey : 'crimson';
    pPaintMat.color.setHex(spec.body);
    pTrimMat.color.setHex(spec.trim);
    pRimMat.color.setHex(spec.rim);
    pCaliperMat.color.setHex(spec.caliper);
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
  // DETAILED REALISTIC 3D MOTORWAY TRAFFIC (HGV Lorries, Vans, SUVs, Sedans)
  // =========================================================================
  const trafficTailMat = new THREE.MeshBasicMaterial({ color: 0xff2238 });
  const trafficAmberMat = new THREE.MeshBasicMaterial({ color: 0xfbbf24 });
  const trafficHeadMat = new THREE.MeshBasicMaterial({ color: 0xfff8e1 });
  const trafficGlassMat = new THREE.MeshPhysicalMaterial({
    color: 0x0b1020,
    roughness: 0.08,
    metalness: 0.9,
    clearcoat: 0.9,
  });
  const darkBumperMat = new THREE.MeshStandardMaterial({ color: 0x161a26, roughness: 0.65, metalness: 0.2 });
  const trafficWheelGeo = new THREE.CylinderGeometry(0.36, 0.36, 0.28, 14);
  const trafficRimGeo = new THREE.CylinderGeometry(0.21, 0.21, 0.3, 10);
  const trafficRimMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.85, roughness: 0.24 });

  // Detailed HGV Lorry Rear Doors & Side Livery Procedural Textures
  const lorryRearTex = (() => {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#dde4ee';
    ctx.fillRect(0, 0, 256, 256);
    // Double-door vertical center seam & locking bars
    ctx.fillStyle = '#64748b';
    ctx.fillRect(126, 8, 4, 240);
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(92, 16, 5, 224);
    ctx.fillRect(159, 16, 5, 224);
    // Reflective red/yellow UK HGV chevron safety plates at bottom
    for (let x = 16; x < 240; x += 24) {
      ctx.fillStyle = (x / 24) % 2 === 0 ? '#ef4444' : '#facc15';
      ctx.fillRect(x, 212, 18, 28);
    }
    // High-visibility white/amber perimeter tape
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 6;
    ctx.strokeRect(10, 10, 236, 236);
    ctx.fillStyle = '#0f172a';
    ctx.font = '900 22px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('UK FREIGHT', 128, 72);
    ctx.fillStyle = '#dc2626';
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
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(0, 0, 512, 256);
    // Metallic curtain ribs
    ctx.fillStyle = 'rgba(15, 23, 42, 0.08)';
    for (let x = 20; x < 512; x += 32) {
      ctx.fillRect(x, 0, 4, 256);
    }
    // Bold navy & amber haulage stripe
    ctx.fillStyle = '#1e3a8a';
    ctx.fillRect(0, 164, 512, 54);
    ctx.fillStyle = '#f59e0b';
    ctx.fillRect(0, 218, 512, 14);
    ctx.fillStyle = '#1e3a8a';
    ctx.font = '900 44px system-ui, sans-serif';
    ctx.fillText('NORTHERN EXPRESS', 34, 120);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  })();

  const lorrySideMat = new THREE.MeshStandardMaterial({ map: lorrySideTex, roughness: 0.48, metalness: 0.16 });
  const lorryRearMat = new THREE.MeshStandardMaterial({ map: lorryRearTex, roughness: 0.45, metalness: 0.15 });
  const lorryRoofMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.55 });
  const lorryTrailerMats = [
    lorrySideMat, // +x
    lorrySideMat, // -x
    lorryRoofMat, // +y
    darkBumperMat, // -y
    lorryRearMat, // +z (faces player!)
    lorryRoofMat, // -z
  ];

  const genericPlateMat = new THREE.MeshBasicMaterial({ map: createUkPlateTex('LV74 XKR') });

  const SEDAN_COLORS = [0xe2e8f0, 0x334155, 0x1e3a8a, 0x64748b, 0x991b1b, 0x0f766e, 0x4338ca];
  const SUV_COLORS = [0x1e293b, 0xf1f5f9, 0x14532d, 0x475569, 0x3b0764];
  const CAB_COLORS = [0x1d4ed8, 0xb91c1c, 0x0f766e, 0x334155];

  const addFourWheels = (grp, halfTrack, frontZ, rearZ, y = 0.36) => {
    [
      [-halfTrack, y, frontZ],
      [halfTrack, y, frontZ],
      [-halfTrack, y, rearZ],
      [halfTrack, y, rearZ],
    ].forEach(([wx, wy, wz]) => {
      const tire = new THREE.Mesh(trafficWheelGeo, wheelMat);
      tire.rotation.z = Math.PI / 2;
      tire.position.set(wx, wy, wz);
      const rim = new THREE.Mesh(trafficRimGeo, trafficRimMat);
      rim.rotation.z = Math.PI / 2;
      rim.position.set(wx, wy, wz);
      grp.add(tire, rim);
    });
  };

  const buildTrafficMesh = (type) => {
    const grp = new THREE.Group();

    if (type === 'lorry') {
      const cabCol = CAB_COLORS[Math.floor(Math.random() * CAB_COLORS.length)];
      const cabMat = new THREE.MeshPhysicalMaterial({
        color: cabCol,
        roughness: 0.28,
        metalness: 0.55,
        clearcoat: 0.65,
      });

      const sh = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 10.6), contactShadowMat);
      sh.rotation.x = -Math.PI / 2;
      sh.position.set(0, 0.02, 0.2);
      grp.add(sh);

      const glow = new THREE.Mesh(new THREE.PlaneGeometry(3.0, 2.4), tailGlowPoolMat);
      glow.rotation.x = -Math.PI / 2;
      glow.position.set(0, 0.025, 4.9);
      grp.add(glow);

      // Articulated Trailer with textured doors & haulage livery
      const trailer = new THREE.Mesh(new THREE.BoxGeometry(2.3, 2.75, 7.0), lorryTrailerMats);
      trailer.position.set(0, 2.02, 0.95);
      trailer.castShadow = true;
      grp.add(trailer);

      // Steel rear underrun bumper & mudflaps
      const underrun = new THREE.Mesh(new THREE.BoxGeometry(2.24, 0.24, 0.22), darkBumperMat);
      underrun.position.set(0, 0.52, 4.46);
      grp.add(underrun);

      // European Tractor Cab + Aero Roof Deflector + Windshield + Grille
      const cab = new THREE.Mesh(new THREE.BoxGeometry(2.18, 2.15, 2.2), cabMat);
      cab.position.set(0, 1.56, -3.72);
      cab.castShadow = true;
      grp.add(cab);

      const deflector = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.65, 1.3), cabMat);
      deflector.position.set(0, 2.86, -3.38);
      deflector.rotation.x = 0.25;
      grp.add(deflector);

      const wind = new THREE.Mesh(new THREE.BoxGeometry(1.98, 0.78, 0.12), trafficGlassMat);
      wind.position.set(0, 2.05, -4.83);
      grp.add(wind);

      // Top red outline markers + bright rear brake lights
      [-1.04, 1.04].forEach((tx) => {
        const topMark = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.14, 0.08), trafficTailMat);
        topMark.position.set(tx, 3.28, 4.46);
        grp.add(topMark);

        const tl = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.18, 0.1), trafficTailMat);
        tl.position.set(tx * 0.84, 0.54, 4.58);
        grp.add(tl);

        const sideMark = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.1, 0.24), trafficAmberMat);
        sideMark.position.set(tx * 1.12, 0.78, 1.2);
        grp.add(sideMark);
      });

      // 10 wheels (cab front + drive + 3 rear trailer axles)
      [-3.95, -2.35, 1.65, 2.65, 3.65].forEach((wz) => {
        [-1.08, 1.08].forEach((wx) => {
          const w = new THREE.Mesh(trafficWheelGeo, wheelMat);
          w.rotation.z = Math.PI / 2;
          w.position.set(wx, 0.39, wz);
          grp.add(w);
        });
      });

      return { mesh: grp, halfW: 1.08, halfL: 4.5 };
    }

    if (type === 'van') {
      const vanCols = [0xf1f5f9, 0xdbeafe, 0x334155, 0xfef3c7];
      const vanMat = new THREE.MeshPhysicalMaterial({
        color: vanCols[Math.floor(Math.random() * vanCols.length)],
        roughness: 0.34,
        metalness: 0.3,
        clearcoat: 0.55,
      });

      const sh = new THREE.Mesh(new THREE.PlaneGeometry(2.7, 5.8), contactShadowMat);
      sh.rotation.x = -Math.PI / 2;
      sh.position.set(0, 0.02, 0);
      grp.add(sh);

      const glow = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 2.1), tailGlowPoolMat);
      glow.rotation.x = -Math.PI / 2;
      glow.position.set(0, 0.025, 2.9);
      grp.add(glow);

      const body = new THREE.Mesh(new THREE.BoxGeometry(2.02, 1.76, 4.6), vanMat);
      body.position.set(0, 1.26, 0.2);
      body.castShadow = true;
      grp.add(body);

      const nose = new THREE.Mesh(new THREE.BoxGeometry(1.96, 0.85, 0.9), vanMat);
      nose.position.set(0, 0.84, -2.3);
      grp.add(nose);

      const rearBumper = new THREE.Mesh(new THREE.BoxGeometry(2.06, 0.28, 0.24), darkBumperMat);
      rearBumper.position.set(0, 0.44, 2.5);
      grp.add(rearBumper);

      // Rear door seam & tinted rear windows
      const seam = new THREE.Mesh(new THREE.BoxGeometry(0.05, 1.5, 0.06), darkBumperMat);
      seam.position.set(0, 1.32, 2.52);
      grp.add(seam);

      const rearWin = new THREE.Mesh(new THREE.BoxGeometry(1.66, 0.54, 0.06), trafficGlassMat);
      rearWin.position.set(0, 1.72, 2.52);
      grp.add(rearWin);

      const plate = new THREE.Mesh(new THREE.PlaneGeometry(0.58, 0.14), genericPlateMat);
      plate.position.set(0, 0.78, 2.53);
      grp.add(plate);

      [-0.84, 0.84].forEach((tx) => {
        const tl = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.52, 0.08), trafficTailMat);
        tl.position.set(tx, 1.08, 2.52);
        grp.add(tl);
      });

      addFourWheels(grp, 0.96, -1.65, 1.52);
      return { mesh: grp, halfW: 0.96, halfL: 2.42 };
    }

    if (type === 'suv') {
      const col = SUV_COLORS[Math.floor(Math.random() * SUV_COLORS.length)];
      const mat = new THREE.MeshPhysicalMaterial({
        color: col,
        roughness: 0.22,
        metalness: 0.65,
        clearcoat: 0.9,
      });

      const sh = new THREE.Mesh(new THREE.PlaneGeometry(2.7, 5.2), contactShadowMat);
      sh.rotation.x = -Math.PI / 2;
      sh.position.set(0, 0.02, 0);
      grp.add(sh);

      const glow = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 2.1), tailGlowPoolMat);
      glow.rotation.x = -Math.PI / 2;
      glow.position.set(0, 0.025, 2.6);
      grp.add(glow);

      const base = new THREE.Mesh(new THREE.BoxGeometry(1.98, 0.72, 4.45), mat);
      base.position.y = 0.74;
      base.castShadow = true;
      grp.add(base);

      const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.74, 0.58, 2.5), trafficGlassMat);
      cabin.position.set(0, 1.36, 0.2);
      grp.add(cabin);

      const roofCap = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.1, 2.25), mat);
      roofCap.position.set(0, 1.66, 0.2);
      grp.add(roofCap);

      const rearBumper = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.24, 0.2), darkBumperMat);
      rearBumper.position.set(0, 0.42, 2.22);
      grp.add(rearBumper);

      const plate = new THREE.Mesh(new THREE.PlaneGeometry(0.58, 0.14), genericPlateMat);
      plate.position.set(0, 0.66, 2.26);
      grp.add(plate);

      // Wraparound modern SUV LED lightbar
      const bar = new THREE.Mesh(new THREE.BoxGeometry(1.76, 0.12, 0.08), trafficTailMat);
      bar.position.set(0, 0.94, 2.25);
      grp.add(bar);

      [-0.72, 0.72].forEach((hx) => {
        const hl = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.16, 0.08), trafficHeadMat);
        hl.position.set(hx, 0.84, -2.25);
        grp.add(hl);
      });

      addFourWheels(grp, 0.96, -1.38, 1.38, 0.39);
      return { mesh: grp, halfW: 0.94, halfL: 2.15 };
    }

    // Default: Sculpted Modern Sports Sedan / Coupe
    const col = SEDAN_COLORS[Math.floor(Math.random() * SEDAN_COLORS.length)];
    const mat = new THREE.MeshPhysicalMaterial({
      color: col,
      roughness: 0.2,
      metalness: 0.68,
      clearcoat: 0.92,
    });

    const sh = new THREE.Mesh(new THREE.PlaneGeometry(2.5, 4.9), contactShadowMat);
    sh.rotation.x = -Math.PI / 2;
    sh.position.set(0, 0.02, 0);
    grp.add(sh);

    const glow = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 2.0), tailGlowPoolMat);
    glow.rotation.x = -Math.PI / 2;
    glow.position.set(0, 0.025, 2.45);
    grp.add(glow);

    const base = new THREE.Mesh(new THREE.BoxGeometry(1.86, 0.48, 4.14), mat);
    base.position.y = 0.56;
    base.castShadow = true;
    grp.add(base);

    const cab = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.42, 1.88), trafficGlassMat);
    cab.position.set(0, 0.98, 0.08);
    grp.add(cab);

    const roofCap = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.08, 1.35), mat);
    roofCap.position.set(0, 1.2, 0.08);
    grp.add(roofCap);

    const bumper = new THREE.Mesh(new THREE.BoxGeometry(1.88, 0.22, 0.18), darkBumperMat);
    bumper.position.set(0, 0.34, 2.05);
    grp.add(bumper);

    const plate = new THREE.Mesh(new THREE.PlaneGeometry(0.56, 0.14), genericPlateMat);
    plate.position.set(0, 0.52, 2.1);
    grp.add(plate);

    [-0.66, 0.66].forEach((tx) => {
      const tl = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.13, 0.08), trafficTailMat);
      tl.position.set(tx, 0.69, 2.09);
      grp.add(tl);
      const hl = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.13, 0.08), trafficHeadMat);
      hl.position.set(tx, 0.6, -2.09);
      grp.add(hl);
    });

    addFourWheels(grp, 0.9, -1.28, 1.28);
    return { mesh: grp, halfW: 0.86, halfL: 1.96 };
  };

  // =========================================================================
  // CLOSE-CALL SPARK POOL (160 glowing sparks)
  // =========================================================================
  const SPARK_COUNT = 160;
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
      size: 0.3,
      vertexColors: true,
      transparent: true,
      opacity: 0.96,
      blending: THREE.AdditiveBlending,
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
          (Math.random() - 0.5) * 9.5,
          2.0 + Math.random() * 5.2,
          7 + Math.random() * 15
        );
        sparkLife[i] = 0.4 + Math.random() * 0.35;
        spawned += 1;
      }
    }
    sparkGeo.attributes.position.needsUpdate = true;
    sparkGeo.attributes.color.needsUpdate = true;
  };

  // =========================================================================
  // GAME STATE & SILKY-SMOOTH CONTINUOUS PHYSICS
  // =========================================================================
  const COMBO_MAX_TIME = 4.6;
  const ARC_CIRCUMFERENCE = 2 * Math.PI * 48; // ~301.59
  const ARC_SWEEP = ARC_CIRCUMFERENCE * 0.74; // 266-degree automotive tachometer sweep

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
  let topSpeedMph = 112;
  let nitro = 100;
  let shakeMag = 0;
  let calloutTimer = 0;
  let submitted = false;

  // Player Lateral, Pitch & Speed Physics
  let px = LANE_CENTERS[2];
  let pLatVel = 0;
  let pSpeedMph = 114;
  let pPitch = 0;
  let camRoll = 0;
  let isBoosting = false;
  let isBraking = false;

  let traffic = [];
  let spawnTimer = 0.5;
  const keys = { left: false, right: false, nitro: false, brake: false };

  const showCallout = (text, kind = 'gold') => {
    if (!calloutEl) return;
    calloutEl.textContent = text;
    calloutEl.className = `hud-callout is-showing is-${kind}`;
    calloutTimer = 1.3;
  };

  const updateHud = () => {
    const speedMult = pSpeedMph >= 185 ? 2.5 : pSpeedMph >= 150 ? 1.8 : pSpeedMph >= 125 ? 1.3 : 1.0;
    const { gear } = getGearAndRpm(pSpeedMph);
    if (scoreEl) scoreEl.textContent = Math.floor(score).toLocaleString('en-GB');
    if (comboEl) comboEl.textContent = `x${combo}`;
    if (comboFillEl) {
      const pct = combo > 1 ? Math.max(0, Math.min(100, (comboTimer / COMBO_MAX_TIME) * 100)) : 0;
      comboFillEl.style.width = `${pct.toFixed(1)}%`;
    }
    if (closeEl) closeEl.textContent = String(closeCalls);
    if (distEl) distEl.textContent = `${distanceMiles.toFixed(1)} mi`;
    if (mphEl) mphEl.textContent = String(Math.round(pSpeedMph));
    if (gearEl) gearEl.textContent = `G${gear}`;
    if (speedArcEl) {
      const frac = THREE.MathUtils.clamp((pSpeedMph - 60) / 165, 0.04, 1);
      speedArcEl.style.strokeDasharray = `${ARC_SWEEP.toFixed(1)} ${ARC_CIRCUMFERENCE.toFixed(1)}`;
      speedArcEl.style.strokeDashoffset = `${(ARC_SWEEP * (1 - frac)).toFixed(1)}`;
    }
    if (nitroPctEl) nitroPctEl.textContent = `${Math.round(nitro)}%`;
    if (nitroFillEl) {
      nitroFillEl.style.width = `${Math.round(nitro)}%`;
      nitroFillEl.classList.toggle('is-active', isBoosting);
    }
    if (multNoteEl) {
      multNoteEl.textContent = `${speedMult.toFixed(1)}× Pace`;
    }
    if (speedVignetteEl) {
      const rush = state === 'playing' ? THREE.MathUtils.clamp((pSpeedMph - 150) / 65, 0, 1) : 0;
      speedVignetteEl.style.opacity = String((rush * (isBoosting ? 0.85 : 0.48)).toFixed(2));
    }
  };

  const clearTraffic = () => {
    traffic.forEach((car) => scene.remove(car.mesh));
    traffic = [];
  };

  const spawnTrafficWave = () => {
    const spawnZ = -225;
    const difficulty = Math.min(1, elapsed / 75);
    const r = Math.random();
    let count = 1;
    if (r > 0.24) count = 2;
    if (r > 0.76 - difficulty * 0.24) count = 3;

    const lanes = [0, 1, 2, 3].sort(() => Math.random() - 0.5).slice(0, count);

    for (const laneIdx of lanes) {
      const laneX = LANE_CENTERS[laneIdx];
      const blocked = traffic.some(
        (other) => Math.abs(other.x - laneX) < 1.2 && Math.abs(other.z - spawnZ) < 26
      );
      if (blocked) continue;

      let type = 'sedan';
      const tr = Math.random();
      if (laneIdx === 0 && tr < 0.42) type = 'lorry';
      else if (laneIdx <= 1 && tr < 0.64) type = 'van';
      else if (tr < 0.4) type = 'suv';

      const built = buildTrafficMesh(type);
      const laneMph =
        type === 'lorry'
          ? 56 + Math.random() * 8
          : type === 'van'
            ? 64 + Math.random() * 10
            : 68 + laneIdx * 8 + Math.random() * 10;

      const zOffset = (Math.random() - 0.5) * 11;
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
      if (ovEyebrowEl) ovEyebrowEl.textContent = 'GOLDEN-DUSK MOTORWAY · 4-LANE CUT-UP';
      if (ovTitleEl) ovTitleEl.innerHTML = 'MOTORWAY <span>GAP</span>';
      if (ovDescEl) {
        ovDescEl.innerHTML =
          'Carve through 4-lane twilight motorway traffic at up to <strong>220 MPH</strong>. Thread razor-thin gaps past cars &amp; lorries for <strong>CLOSE CALL</strong> &amp; <strong>DOUBLE GAP</strong> multipliers that supercharge your Nitro!';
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
      if (ovDescEl) ovDescEl.textContent = 'Lock your score onto the live Cloudflare D1 Global Leaderboard below!';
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
    pSpeedMph = 114;
    topSpeedMph = 114;
    nitro = 100;
    px = LANE_CENTERS[2];
    pLatVel = 0;
    pPitch = 0;
    camRoll = 0;
    submitted = false;
    spawnTimer = 0.45;
    state = 'playing';
    hideOverlay();
    closeBoard();
    if (btnPause) {
      btnPause.textContent = 'Pause';
      btnPause.setAttribute('aria-pressed', 'false');
    }
    // Stagger 4 realistic vehicles ahead so the motorway feels alive immediately!
    const starterTypes = ['lorry', 'suv', 'sedan', 'van'];
    const starterLanes = [0, 3, 1, 2];
    for (let i = 0; i < 4; i += 1) {
      const laneIdx = starterLanes[i];
      const t = starterTypes[i];
      const built = buildTrafficMesh(t);
      const z = -66 - i * 38;
      built.mesh.position.set(LANE_CENTERS[laneIdx], 0, z);
      scene.add(built.mesh);
      traffic.push({
        type: t,
        laneIdx,
        mesh: built.mesh,
        x: LANE_CENTERS[laneIdx],
        z,
        halfW: built.halfW,
        halfL: built.halfL,
        speedMph: t === 'lorry' ? 60 : 66 + laneIdx * 7,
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
    shakeMag = 1.15;
    sfxCrash();
    spawnSparks(px, 0.85, -1.6, 65, 0xf97316);
    spawnSparks(px, 0.95, -1.6, 35, 0xf43f5e);
    updateEngineAudio(0, false, false);
    updateHud();
    showOverlay('gameover');
    if (driverInput) {
      window.setTimeout(() => driverInput.focus(), 120);
    }
  };

  // =========================================================================
  // CONTINUOUS BUTTER-SMOOTH SIMULATION + RENDER LOOP (60/120/144Hz Native!)
  // =========================================================================
  const MPH_TO_WORLD = 0.56;

  const stepAndDraw = (dt, nowSec) => {
    if (state === 'playing') {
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

      // 1. Speed, Nitro Boost & Braking Physics (frame-rate independent exponential smoothing)
      const baseCruiseMph = Math.min(168, 114 + elapsed * 0.65);
      isBraking = keys.brake;
      isBoosting = keys.nitro && !isBraking && nitro > 1;

      let targetMph = baseCruiseMph;
      if (isBoosting) {
        targetMph = Math.min(220, baseCruiseMph + 58);
        nitro = Math.max(0, nitro - 25 * dt);
      } else if (isBraking) {
        targetMph = Math.max(76, baseCruiseMph - 44);
        nitro = Math.min(100, nitro + 8 * dt);
      } else {
        nitro = Math.min(100, nitro + 4.8 * dt);
      }

      pSpeedMph = THREE.MathUtils.damp(pSpeedMph, targetMph, isBoosting ? 5.2 : isBraking ? 6.8 : 3.2, dt);
      if (pSpeedMph > topSpeedMph) topSpeedMph = pSpeedMph;

      // 2. Silky-Smooth Progressive Lateral Steering (No twitchiness, instant precision!)
      const steerInput = (keys.right ? 1 : 0) - (keys.left ? 1 : 0);
      const maxLatSpeed = 13.8 + (pSpeedMph - 110) * 0.025;
      const targetLatVel = steerInput * maxLatSpeed;
      // Faster snap when counter-steering or releasing; buttery glide into the gap!
      const steerResponse = steerInput === 0 ? 13.5 : Math.sign(steerInput) !== Math.sign(pLatVel) ? 18.0 : 10.5;
      pLatVel = THREE.MathUtils.damp(pLatVel, targetLatVel, steerResponse, dt);

      px += pLatVel * dt;
      if (px < -ROAD_HALF_DRIVE) {
        px = -ROAD_HALF_DRIVE;
        pLatVel = Math.max(0, -pLatVel * 0.18);
      } else if (px > ROAD_HALF_DRIVE) {
        px = ROAD_HALF_DRIVE;
        pLatVel = Math.min(0, -pLatVel * 0.18);
      }

      // 3. Distance & Survival Score Accumulation
      distanceMiles += (pSpeedMph / 3600) * dt;
      const speedMult = pSpeedMph >= 185 ? 2.5 : pSpeedMph >= 150 ? 1.8 : pSpeedMph >= 125 ? 1.3 : 1.0;
      scoreFloat += pSpeedMph * 0.56 * speedMult * dt;
      score = Math.floor(scoreFloat);

      // 4. Scroll Endless Motorway World Elements smoothly every single monitor refresh!
      const worldDz = pSpeedMph * MPH_TO_WORLD * dt;
      roadTex.offset.y -= worldDz * 0.05;
      roadRoughTex.offset.y = roadTex.offset.y;

      for (const lamp of lampPairs) {
        lamp.position.z += worldDz;
        if (lamp.position.z > 28) lamp.position.z -= LAMP_COUNT * LAMP_SPACING;
      }
      for (const g of gantries) {
        g.position.z += worldDz;
        if (g.position.z > 25) g.position.z -= 102 * gantries.length;
      }
      for (const b of buildings) {
        b.position.z += worldDz * 0.68;
        if (b.position.z > 32) b.position.z -= 32 * 10.5;
      }

      // 5. Spawn Traffic Waves
      spawnTimer -= dt;
      if (spawnTimer <= 0) {
        spawnTrafficWave();
        const cadence = Math.max(0.46, 1.1 - Math.min(0.54, elapsed * 0.007) - (isBoosting ? 0.14 : 0));
        spawnTimer = cadence * (0.85 + Math.random() * 0.3);
      }

      // 6. Update Traffic, Collision Detection & CLOSE CALL / DOUBLE GAP Bonuses
      for (let i = traffic.length - 1; i >= 0; i -= 1) {
        const car = traffic[i];
        const relMph = Math.max(14, pSpeedMph - car.speedMph);
        car.z += relMph * MPH_TO_WORLD * dt;
        car.mesh.position.z = car.z;

        const dx = Math.abs(car.x - px);
        const dz = Math.abs(car.z);
        const hitW = car.halfW + PLAYER_HALF_W - 0.17;
        const hitL = car.halfL + PLAYER_HALF_L - 0.26;

        if (dx < hitW && dz < hitL) {
          crashGameOver();
          break;
        }

        if (!car.passed && car.z > car.halfL + 0.3) {
          car.passed = true;
          const edgeGap = dx - (car.halfW + PLAYER_HALF_W);
          if (edgeGap < 1.52) {
            closeCalls += 1;
            const isDouble = elapsed - lastCloseCallTime < 0.58;
            const isRazor = edgeGap < 0.6;
            lastCloseCallTime = elapsed;
            comboTimer = COMBO_MAX_TIME;
            combo += 1;
            if (combo > maxCombo) maxCombo = combo;

            const baseBonus = isDouble ? 420 : isRazor ? 260 : 150;
            const gained = Math.round(baseBonus * combo * speedMult);
            scoreFloat += gained;
            score = Math.floor(scoreFloat);

            nitro = Math.min(100, nitro + (isDouble ? 34 : isRazor ? 26 : 18));
            shakeMag = Math.max(shakeMag, isDouble ? 0.32 : 0.16);

            const sparkX = (px + car.x) * 0.5;
            spawnSparks(sparkX, 0.78, 0.5, isDouble ? 30 : 18, isDouble ? 0x38bdf8 : 0xfbbf24);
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

        if (car.z > 26) {
          scene.remove(car.mesh);
          traffic.splice(i, 1);
        }
      }

      updateEngineAudio(pSpeedMph, isBoosting, state === 'playing');
      updateHud();
    } else if (state === 'title') {
      // Smooth twilight cruise showcase behind the title card
      const demoDz = 116 * MPH_TO_WORLD * dt;
      roadTex.offset.y -= demoDz * 0.05;
      roadRoughTex.offset.y = roadTex.offset.y;
      for (const lamp of lampPairs) {
        lamp.position.z += demoDz;
        if (lamp.position.z > 28) lamp.position.z -= LAMP_COUNT * LAMP_SPACING;
      }
      for (const g of gantries) {
        g.position.z += demoDz;
        if (g.position.z > 25) g.position.z -= 102 * gantries.length;
      }
      for (const b of buildings) {
        b.position.z += demoDz * 0.68;
        if (b.position.z > 32) b.position.z -= 32 * 10.5;
      }
      px = Math.sin(nowSec * 0.65) * 3.5;
      pLatVel = Math.cos(nowSec * 0.65) * 2.3;
      pSpeedMph = 116;
      isBoosting = false;
      isBraking = false;
      updateEngineAudio(0, false, false);
    }

    // Hero Car Suspension Physics (Smooth Yaw, Body Roll & Acceleration Squat / Brake Dive!)
    playerRoot.position.x = px;
    const targetYaw = THREE.MathUtils.clamp(-pLatVel * 0.02, -0.22, 0.22);
    const targetRoll = THREE.MathUtils.clamp(pLatVel * 0.013, -0.15, 0.15);
    const targetPitch = isBoosting ? 0.035 : isBraking ? -0.04 : 0;
    playerBody.rotation.y = THREE.MathUtils.damp(playerBody.rotation.y, targetYaw, 12, dt);
    playerBody.rotation.z = THREE.MathUtils.damp(playerBody.rotation.z, targetRoll, 11, dt);
    pPitch = THREE.MathUtils.damp(pPitch, targetPitch, 9, dt);
    playerBody.rotation.x = pPitch;

    // Spin forged alloy wheels & flare Nitro exhaust flames + Brake lights
    pWheels.forEach((w) => {
      w.rotation.x -= pSpeedMph * dt * 0.26;
    });
    pTailMat.emissiveIntensity = isBraking ? 4.8 : 1.85;
    pTailGlow.scale.setScalar(isBraking ? 1.38 : 1.0);
    highBrakeMat.color.setHex(isBraking ? 0xff4d6d : 0x550c18);

    const targetFlameOpacity = isBoosting ? 0.94 : 0;
    nitroFlameOuterMat.opacity = THREE.MathUtils.damp(nitroFlameOuterMat.opacity, targetFlameOpacity, 16, dt);
    nitroFlameCoreMat.opacity = THREE.MathUtils.damp(nitroFlameCoreMat.opacity, targetFlameOpacity, 16, dt);
    nitroLight.intensity = THREE.MathUtils.damp(nitroLight.intensity, isBoosting ? 18 : 0, 14, dt);
    const fScale = 0.85 + Math.sin(nowSec * 52) * 0.3;
    nitroFlames.forEach((f) => f.scale.set(1, 1, fScale));

    // Wind Speed Streaks at high speed
    const streakIntensity = THREE.MathUtils.clamp((pSpeedMph - 132) / 72, 0, 1);
    streakMat.opacity = state === 'playing' ? streakIntensity * 0.5 : 0;
    if (streakMat.opacity > 0.01) {
      const sz = pSpeedMph * MPH_TO_WORLD * 1.4 * dt;
      for (const s of streaks) {
        s.position.z += sz;
        if (s.position.z > 10) s.position.z = -90 - Math.random() * 20;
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

    // Cinematic Chase Camera + Speed FOV Warp + Subtle Lane-Carve Dutch Roll + Impact Shake
    shakeMag = Math.max(0, shakeMag - dt * 2.8);
    const sx = shakeMag > 0 && !prefersReduced ? (Math.random() - 0.5) * shakeMag * 0.5 : 0;
    const sy = shakeMag > 0 && !prefersReduced ? (Math.random() - 0.5) * shakeMag * 0.42 : 0;

    const targetFov = 56 + THREE.MathUtils.clamp((pSpeedMph - 95) / 115, 0, 1) * 20;
    if (Math.abs(camera.fov - targetFov) > 0.04) {
      camera.fov = THREE.MathUtils.damp(camera.fov, targetFov, 7, dt);
      camera.updateProjectionMatrix();
    }

    const narrow = window.innerWidth < 680;
    const targetCamZ = (narrow ? 8.6 : 7.5) + (isBoosting ? 0.72 : isBraking ? -0.35 : 0);
    const targetCamY = narrow ? 3.45 : 3.0;

    camera.position.x = THREE.MathUtils.damp(camera.position.x, px * 0.8, 9.5, dt) + sx;
    camera.position.y = THREE.MathUtils.damp(camera.position.y, targetCamY, 7, dt) + sy;
    camera.position.z = THREE.MathUtils.damp(camera.position.z, targetCamZ, 7, dt);
    camera.lookAt(px * 0.88, 0.84, -34);

    if (!prefersReduced) {
      const targetCamRoll = THREE.MathUtils.clamp(-pLatVel * 0.0024, -0.032, 0.032);
      camRoll = THREE.MathUtils.damp(camRoll, targetCamRoll, 8, dt);
      camera.rotation.z += camRoll;
    }

    renderer.render(scene, camera);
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
  // NATIVE MONITOR-REFRESH LOOP (Butter-Smooth 60 / 120 / 144 / 240 FPS!)
  // =========================================================================
  let lastTs = performance.now();

  updateHud();
  showOverlay('title');
  fetchLeaderboard();

  const loop = (now) => {
    const dt = Math.min(0.033, Math.max(0.001, (now - lastTs) / 1000));
    lastTs = now;
    if (!document.hidden) {
      stepAndDraw(dt, now * 0.001);
    } else {
      updateEngineAudio(0, false, false);
    }
    window.requestAnimationFrame(loop);
  };
  window.requestAnimationFrame(loop);
})();
