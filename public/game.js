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

  const rivalTrackerEl = document.getElementById('rival-tracker');
  const rivalRankEl = document.getElementById('rival-rank');
  const rivalNameEl = document.getElementById('rival-name');
  const rivalDeltaEl = document.getElementById('rival-delta');
  const rivalFillEl = document.getElementById('rival-fill');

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
  const touchBrake = document.getElementById('touch-brake');

  const goRankBadgeEl = document.getElementById('go-rank-badge');
  const goDriverPillEl = document.getElementById('go-driver-pill');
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

  // =========================================================================
  // LUXURY EXTERIOR SPECS
  // =========================================================================
  const CAR_SPECS = {
    crimson: { label: 'ROSSO CORSA', body: 0xd9163a, trim: 0x0e1017, rim: 0xe6ebf2, caliper: 0xffc42e },
    midnight: { label: 'SAPPHIRE GT', body: 0x1d4ed8, trim: 0x0d111a, rim: 0xf1f5f9, caliper: 0x38d6ff },
    emerald: { label: 'ASTON EMERALD', body: 0x056e4d, trim: 0x0d1216, rim: 0xe8c474, caliper: 0xf59e0b },
    sunset: { label: 'PAPAYA GOLD', body: 0xea580c, trim: 0x121218, rim: 0xd4d8e0, caliper: 0xff2e4c },
  };
  let selectedSpec = 'crimson';

  try {
    const savedTag = window.localStorage.getItem('motorway_gap_tag');
    if (savedTag && driverInput) driverInput.value = savedTag;
    const savedSpec = window.localStorage.getItem('motorway_gap_spec');
    if (savedSpec && CAR_SPECS[savedSpec]) selectedSpec = savedSpec;
  } catch {
    // ignore storage restrictions
  }

  // =========================================================================
  // AAA PROCEDURAL WEB AUDIO (Compressor, Pre-Generated Noise, Stereo Doppler,
  // 7-Speed DCT Shifts, Turbo Whine, Exhaust Crackle & Overtake Chime)
  // =========================================================================
  let audioCtx = null;
  let masterGain = null;
  let noiseBuf = null;
  let engineOsc1 = null;
  let engineOsc2 = null;
  let engineOsc3 = null;
  let engineSub = null;
  let turboOsc = null;
  let turboGain = null;
  let engineFilter = null;
  let engineGain = null;
  let roadNoiseSrc = null;
  let roadFilter = null;
  let roadGain = null;
  let muted = false;

  const makeDriveCurve = (k = 2.6) => {
    const n = 256;
    const curve = new Float32Array(n);
    for (let i = 0; i < n; i += 1) {
      const x = (i * 2) / (n - 1) - 1;
      curve[i] = Math.tanh(k * x);
    }
    return curve;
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

      // Single pre-generated 1.5s white noise buffer (zero runtime GC!)
      const len = Math.floor(audioCtx.sampleRate * 1.5);
      noiseBuf = audioCtx.createBuffer(1, len, audioCtx.sampleRate);
      const ch = noiseBuf.getChannelData(0);
      for (let i = 0; i < len; i += 1) ch[i] = Math.random() * 2 - 1;

      // Multi-harmonic V10/I6 Engine Synth
      engineOsc1 = audioCtx.createOscillator();
      engineOsc2 = audioCtx.createOscillator();
      engineOsc3 = audioCtx.createOscillator();
      engineSub = audioCtx.createOscillator();
      engineOsc1.type = 'sawtooth';
      engineOsc2.type = 'sawtooth';
      engineOsc3.type = 'triangle';
      engineSub.type = 'sine';

      const shaper = audioCtx.createWaveShaper();
      shaper.curve = makeDriveCurve(2.6);

      engineFilter = audioCtx.createBiquadFilter();
      engineFilter.type = 'lowpass';
      engineFilter.frequency.value = 400;
      engineFilter.Q.value = 1.7;

      engineGain = audioCtx.createGain();
      engineGain.gain.value = 0.0001;

      engineOsc1.connect(shaper);
      engineOsc2.connect(shaper);
      engineOsc3.connect(shaper);
      engineSub.connect(engineFilter);
      shaper.connect(engineFilter);
      engineFilter.connect(engineGain);
      engineGain.connect(masterGain);

      engineOsc1.start();
      engineOsc2.start();
      engineOsc3.start();
      engineSub.start();

      // Subtle high-RPM turbo spool whine
      turboOsc = audioCtx.createOscillator();
      turboOsc.type = 'sine';
      turboGain = audioCtx.createGain();
      turboGain.gain.value = 0.0001;
      turboOsc.connect(turboGain);
      turboGain.connect(masterGain);
      turboOsc.start();

      // Continuous wind / wet-tarmac road rush bed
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
      r = 0.56 + ((mph - 192) / 53) * 0.44;
    }
    gearInfo.gear = g;
    gearInfo.rpm = THREE.MathUtils.clamp(r, 0.25, 1.0);
    return gearInfo;
  };

  const playTone = (freq, dur, type = 'triangle', vol = 0.1, endFreq = null, delay = 0, pan = 0) => {
    const ctx = ensureAudio();
    if (!ctx || !masterGain) return;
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
    if (pan !== 0 && ctx.createStereoPanner) {
      const p = ctx.createStereoPanner();
      p.pan.setValueAtTime(THREE.MathUtils.clamp(pan, -1, 1), t);
      g.connect(p);
      p.connect(masterGain);
    } else {
      g.connect(masterGain);
    }
    osc.start(t);
    osc.stop(t + dur + 0.025);
  };

  const playNoiseBurst = (dur, vol, startFreq, endFreq, q = 1.6, delay = 0, pan = 0) => {
    const ctx = ensureAudio();
    if (!ctx || !noiseBuf || !masterGain) return;
    const t = ctx.currentTime + delay;
    const src = ctx.createBufferSource();
    src.buffer = noiseBuf;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.value = q;
    filter.frequency.setValueAtTime(startFreq, t);
    filter.frequency.exponentialRampToValueAtTime(Math.max(60, endFreq), t + dur);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + Math.min(0.022, dur * 0.25));
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(filter);
    filter.connect(g);
    if (ctx.createStereoPanner) {
      const p = ctx.createStereoPanner();
      p.pan.setValueAtTime(THREE.MathUtils.clamp(pan, -1, 1), t);
      p.pan.linearRampToValueAtTime(THREE.MathUtils.clamp(pan * 1.12, -1, 1), t + dur);
      g.connect(p);
      p.connect(masterGain);
    } else {
      g.connect(masterGain);
    }
    const maxOffset = Math.max(0.01, noiseBuf.duration - dur - 0.02);
    src.start(t, Math.random() * maxOffset, dur + 0.02);
  };

  const sfxGearShift = (isUp) => {
    if (isUp) {
      shiftCutTimer = 0.075;
      playTone(96, 0.09, 'sine', 0.13, 42);
      playNoiseBurst(0.07, 0.085, 920, 290, 1.5);
    } else {
      playNoiseBurst(0.055, 0.06, 700, 260, 1.4);
    }
  };

  const updateEngineAudio = (mph, boosting, active, surgeMphVal, surgePulseVal, dt) => {
    if (!audioCtx || !engineOsc1 || !engineGain) return;
    const now = audioCtx.currentTime;
    if (!active || muted) {
      engineGain.gain.setTargetAtTime(0.0001, now, 0.07);
      if (turboGain) turboGain.gain.setTargetAtTime(0.0001, now, 0.07);
      if (roadGain) roadGain.gain.setTargetAtTime(0.0001, now, 0.07);
      return;
    }

    const { gear, rpm } = computeGearAndRpm(mph);
    if (gearCooldown > 0) gearCooldown -= dt;
    if (gear !== activeGear && gearCooldown <= 0) {
      sfxGearShift(gear > activeGear);
      activeGear = gear;
      gearCooldown = 0.34;
    }
    if (shiftCutTimer > 0) shiftCutTimer -= dt;

    const baseFreq = 50 + rpm * 86 + (boosting ? 16 : 0);
    const tau = shiftCutTimer > 0 ? 0.028 : 0.045;
    engineOsc1.frequency.setTargetAtTime(Math.max(42, baseFreq), now, tau);
    engineOsc2.frequency.setTargetAtTime(Math.max(63, baseFreq * 1.498), now, tau);
    engineOsc3.frequency.setTargetAtTime(Math.max(84, baseFreq * 1.995), now, tau);
    engineSub.frequency.setTargetAtTime(Math.max(24, baseFreq * 0.5), now, tau);

    const cutMult = shiftCutTimer > 0 ? 0.35 : 1.0;
    const cutoff = 320 + rpm * 460 + (boosting ? 420 : 0) + surgePulseVal * 260;
    engineFilter.frequency.setTargetAtTime(cutoff, now, 0.05);
    engineGain.gain.setTargetAtTime((boosting ? 0.046 : 0.031) * cutMult, now, 0.04);

    if (turboOsc && turboGain) {
      const tFreq = 1600 + rpm * 1750 + surgeMphVal * 18 + (boosting ? 880 : 0);
      turboOsc.frequency.setTargetAtTime(tFreq, now, 0.06);
      const tVol = (boosting ? 0.01 : 0.002 + (surgeMphVal / 45) * 0.006) * cutMult;
      turboGain.gain.setTargetAtTime(tVol, now, 0.07);
    }

    if (roadFilter && roadGain) {
      roadFilter.frequency.setTargetAtTime(220 + mph * 3.4, now, 0.08);
      roadGain.gain.setTargetAtTime(0.008 + THREE.MathUtils.clamp((mph - 80) / 165, 0, 1) * 0.02, now, 0.08);
    }
  };

  const sfxCloseCall = (comboCount, isDouble, isRazor, pan, intensity, relFactor, isHeavy, surgeVal) => {
    // Stereo-panned Doppler wind-whoosh!
    const dur = THREE.MathUtils.clamp(0.32 / relFactor, 0.16, 0.34);
    playNoiseBurst(
      dur,
      (isDouble ? 0.25 : 0.18) * (0.7 + intensity * 0.35),
      (1900 + intensity * 1200) * relFactor,
      240 - intensity * 40,
      2.0 + intensity * 1.3,
      0,
      pan
    );
    if (isHeavy) {
      playTone(112, 0.13, 'sine', 0.09 * intensity, 46, 0, pan);
    }

    // Exhaust crackle / pops on Slipstream Speed Surge!
    const pops = isDouble ? 3 : 2;
    for (let p = 0; p < pops; p += 1) {
      const d = 0.016 + p * 0.052 + (Math.random() - 0.5) * 0.012;
      playNoiseBurst(0.044, 0.12, 720 + Math.random() * 480, 220, 1.4, d, 0);
      playTone(165, 0.046, 'triangle', 0.08, 52, d, 0);
    }

    // Turbo blow-off flutter on Razor / Double Gap / high Surge
    if (isRazor || isDouble || surgeVal >= 16) {
      const flutterPeaks = [0.09, 0.068, 0.046, 0.025];
      for (let f = 0; f < flutterPeaks.length; f += 1) {
        playNoiseBurst(0.042, flutterPeaks[f], 2700 - f * 310, 1450, 6.2, 0.04 + f * 0.046, 0);
      }
    }

    // Musical ascending reward chime
    const pitch = 470 * Math.pow(1.062, Math.min(comboCount, 12));
    playTone(pitch, 0.14, 'triangle', 0.085, pitch * 1.12, 0, pan * 0.35);
    if (isRazor || isDouble) {
      playTone(pitch * 1.25, 0.16, 'sine', 0.09, pitch * 1.48, 0.04, pan * 0.25);
    }
    if (isDouble) {
      playTone(pitch * 1.5, 0.22, 'triangle', 0.1, pitch * 2.0, 0.08, 0);
    }
  };

  const sfxOvertake = () => {
    playTone(523.25, 0.14, 'triangle', 0.09, null, 0);
    playTone(659.25, 0.14, 'triangle', 0.09, null, 0.075);
    playTone(783.99, 0.22, 'sine', 0.11, null, 0.15);
  };

  const sfxCrash = () => {
    playNoiseBurst(0.5, 0.36, 980, 105, 1.1, 0, 0);
    playTone(128, 0.42, 'sawtooth', 0.2, 28);
    playTone(84, 0.35, 'square', 0.12, 22, 0.03);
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
  // Warm dusty violet-magenta fog seamlessly matching the twilight horizon haze
  scene.fog = new THREE.FogExp2(0x361e3c, 0.0041);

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

  // Soft Twilight PMREM Environment Map (feathered gradients -> zero hard stripe artifacts!)
  try {
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envScene = new THREE.Scene();
    const envCanvas = document.createElement('canvas');
    envCanvas.width = 512;
    envCanvas.height = 256;
    const ectx = envCanvas.getContext('2d');
    const eg = ectx.createLinearGradient(0, 0, 0, 256);
    eg.addColorStop(0.0, '#0a0c1c');
    eg.addColorStop(0.28, '#231942');
    eg.addColorStop(0.48, '#6e2b54');
    eg.addColorStop(0.6, '#d96b38');
    eg.addColorStop(0.68, '#f5ba6e');
    eg.addColorStop(0.76, '#282238');
    eg.addColorStop(1.0, '#08090e');
    ectx.fillStyle = eg;
    ectx.fillRect(0, 0, 512, 256);
    // Soft feathered overhead specular highlights for liquid clearcoat sheen
    for (let x = 32; x < 512; x += 96) {
      const rg = ectx.createRadialGradient(x, 76, 4, x, 76, 48);
      rg.addColorStop(0, 'rgba(255, 232, 190, 0.55)');
      rg.addColorStop(1, 'rgba(255, 232, 190, 0)');
      ectx.fillStyle = rg;
      ectx.fillRect(x - 48, 28, 96, 96);
    }
    const envTex = new THREE.CanvasTexture(envCanvas);
    envTex.colorSpace = THREE.SRGBColorSpace;
    envScene.add(
      new THREE.Mesh(
        new THREE.SphereGeometry(20, 24, 16),
        new THREE.MeshBasicMaterial({ map: envTex, side: THREE.BackSide })
      )
    );
    scene.environment = pmrem.fromScene(envScene, 0.04).texture;
    pmrem.dispose();
  } catch {
    // safe fallback
  }

  // Balanced 3-light twilight rig (zero per-car point lights!)
  const hemiLight = new THREE.HemisphereLight(0x9ab0e8, 0x26182c, 1.05);
  scene.add(hemiLight);

  const sunsetKey = new THREE.DirectionalLight(0xffb470, 1.48);
  sunsetKey.position.set(18, 22, -48);
  scene.add(sunsetKey);

  const rimFill = new THREE.DirectionalLight(0x88ccff, 0.92);
  rimFill.position.set(-22, 26, 24);
  scene.add(rimFill);

  // =========================================================================
  // FULL GLSL TWILIGHT SKY DOME (Sunset Corona, Wispy Clouds & Zenith Stars)
  // =========================================================================
  const skyDomeUniforms = {
    uTime: { value: 0 },
    uSunDir: { value: new THREE.Vector3(0.11, 0.055, -1.0).normalize() },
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
      varying vec3 vDir;

      float hash21(vec2 p) {
        p = fract(p * vec2(123.34, 456.21));
        p += dot(p, p + 45.32);
        return fract(p.x * p.y);
      }

      void main() {
        vec3 d = normalize(vDir);
        float h = clamp(d.y, 0.0, 1.0);

        vec3 cZenith  = vec3(0.028, 0.038, 0.095);
        vec3 cUpper   = vec3(0.115, 0.082, 0.245);
        vec3 cMid     = vec3(0.420, 0.165, 0.345);
        vec3 cHorizon = vec3(0.860, 0.420, 0.240);
        vec3 cGlow    = vec3(0.985, 0.720, 0.420);

        vec3 col = mix(cGlow, cHorizon, smoothstep(0.0, 0.065, h));
        col = mix(col, cMid, smoothstep(0.055, 0.18, h));
        col = mix(col, cUpper, smoothstep(0.16, 0.38, h));
        col = mix(col, cZenith, smoothstep(0.35, 0.78, h));

        // Subtle horizon sunset Mie halo + crisp HDR solar disc
        float sunDot = max(dot(d, uSunDir), 0.0);
        col += vec3(1.0, 0.62, 0.32) * pow(sunDot, 10.0) * 0.48;
        col += vec3(1.5, 1.15, 0.72) * pow(sunDot, 180.0) * 0.95;
        col += vec3(2.2, 1.85, 1.35) * smoothstep(0.9991, 0.99965, sunDot);

        // Soft wispy layered twilight clouds catching coral/amber underside
        if (d.y > 0.03 && d.y < 0.48) {
          vec2 uv = d.xz / (d.y + 0.16) * 0.65;
          float c1 = sin(uv.x * 2.1 + uTime * 0.015) * cos(uv.y * 1.4 - 0.5);
          float c2 = sin(uv.x * 4.7 - uv.y * 2.3 + 1.2) * 0.5;
          float cloud = smoothstep(0.28, 0.95, c1 * 0.6 + c2 * 0.4 + 0.35);
          float band = smoothstep(0.03, 0.12, d.y) * (1.0 - smoothstep(0.24, 0.46, d.y));
          vec3 cloudCol = mix(vec3(0.26, 0.12, 0.28), vec3(0.96, 0.48, 0.32), pow(sunDot, 3.0) * 0.8 + 0.2);
          col = mix(col, cloudCol, cloud * band * 0.36);
        }

        // Crisp subtle stars in upper sky only
        if (d.y > 0.18) {
          vec2 sg = floor(d.xz / (d.y + 0.25) * 95.0);
          float st = hash21(sg);
          if (st > 0.994) {
            float tw = 0.55 + 0.45 * sin(uTime * 2.2 + st * 40.0);
            col += vec3(0.85, 0.9, 1.0) * smoothstep(0.18, 0.42, d.y) * tw * 0.65;
          }
        }

        // Below horizon dark ground blend
        if (d.y < 0.0) {
          col = mix(cHorizon * 0.45, vec3(0.05, 0.055, 0.085), smoothstep(0.0, -0.08, d.y));
        }

        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
  const skyDome = new THREE.Mesh(new THREE.SphereGeometry(460, 32, 20), skyDomeMat);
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
    const c = document.createElement('canvas');
    c.width = 1024;
    c.height = 1024;
    const ctx = c.getContext('2d');

    ctx.fillStyle = '#141720';
    ctx.fillRect(0, 0, 1024, 1024);

    // Worn polished wheel tracks in each of the 4 lanes
    [152, 392, 632, 872].forEach((lx) => {
      const tg = ctx.createLinearGradient(lx - 90, 0, lx + 90, 0);
      tg.addColorStop(0, 'rgba(0,0,0,0)');
      tg.addColorStop(0.28, 'rgba(6, 7, 12, 0.36)');
      tg.addColorStop(0.5, 'rgba(255,255,255,0.025)');
      tg.addColorStop(0.72, 'rgba(6, 7, 12, 0.36)');
      tg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = tg;
      ctx.fillRect(lx - 90, 0, 180, 1024);
    });

    // Longitudinal tar seams between laid lanes
    ctx.fillStyle = 'rgba(5, 6, 10, 0.55)';
    [272, 512, 752].forEach((sx) => ctx.fillRect(sx - 2, 0, 4, 1024));

    // Fine mineral asphalt aggregate grain
    for (let i = 0; i < 4800; i += 1) {
      const gx = Math.random() * 1024;
      const gy = Math.random() * 1024;
      ctx.fillStyle = Math.random() > 0.5 ? 'rgba(255,255,255,0.038)' : 'rgba(0,0,0,0.09)';
      ctx.fillRect(gx, gy, 2, 5);
    }

    // UK hard-shoulder solid amber central reservation + crisp white nearside edge
    ctx.fillStyle = '#f59e0b';
    ctx.fillRect(26, 0, 11, 1024);
    ctx.fillStyle = '#e8ecf2';
    ctx.fillRect(987, 0, 11, 1024);

    // 3 dashed white motorway lane dividers (NO baked sliding lamp circles!)
    ctx.fillStyle = '#e8ecf2';
    [272, 512, 752].forEach((dx) => {
      for (let y = 44; y < 1024; y += 256) {
        ctx.fillRect(dx - 5, y, 10, 112);
      }
    });

    const colorTex = new THREE.CanvasTexture(c);
    colorTex.wrapS = THREE.RepeatWrapping;
    colorTex.wrapT = THREE.RepeatWrapping;
    colorTex.repeat.set(1, 20);
    colorTex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    colorTex.colorSpace = THREE.SRGBColorSpace;

    // Dielectric wet-track roughness map: glossy damp tire ruts (#262626), matte dry shoulders (#c8c8c8)
    const rc = document.createElement('canvas');
    rc.width = 256;
    rc.height = 256;
    const rctx = rc.getContext('2d');
    rctx.fillStyle = '#c2c2c2';
    rctx.fillRect(0, 0, 256, 256);
    [38, 98, 158, 218].forEach((lx) => {
      const rg = rctx.createLinearGradient(lx - 22, 0, lx + 22, 0);
      rg.addColorStop(0, '#c2c2c2');
      rg.addColorStop(0.32, '#484848');
      rg.addColorStop(0.5, '#686868');
      rg.addColorStop(0.68, '#484848');
      rg.addColorStop(1, '#c2c2c2');
      rctx.fillStyle = rg;
      rctx.fillRect(lx - 22, 0, 44, 256);
    });
    for (let i = 0; i < 800; i += 1) {
      rctx.fillStyle = Math.random() > 0.5 ? '#545454' : '#9c9c9c';
      rctx.fillRect(Math.random() * 256, Math.random() * 256, 3, 7);
    }
    const roughTex = new THREE.CanvasTexture(rc);
    roughTex.wrapS = THREE.RepeatWrapping;
    roughTex.wrapT = THREE.RepeatWrapping;
    roughTex.repeat.set(1, 20);

    return { colorTex, roughTex };
  };

  const { colorTex: roadTex, roughTex: roadRoughTex } = createRoadTextures();
  const roadMat = applyRoadCurve(
    new THREE.MeshStandardMaterial({
      map: roadTex,
      roughnessMap: roadRoughTex,
      roughness: 0.96,
      metalness: 0.06,
      envMapIntensity: 0.92,
    })
  );
  // Subdivided along Z (128 segs) so the road bends like butter!
  const roadMesh = new THREE.Mesh(new THREE.PlaneGeometry(ROAD_WIDTH, 390, 16, 128), roadMat);
  roadMesh.rotation.x = -Math.PI / 2;
  roadMesh.position.set(0, 0, -170);
  roadMesh.frustumCulled = false;
  scene.add(roadMesh);

  // Dark cool-slate ground plane extending cleanly into dusk mist (zero orange knife-edge!)
  const groundMat = applyRoadCurve(
    new THREE.MeshStandardMaterial({ color: 0x06070d, roughness: 0.99, metalness: 0.0 })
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

  // Instanced HDR Amber Cat's-Eye Studs along the 3 lane dividers (1 draw call!)
  const CAT_SPACING = 12;
  const CAT_ROWS = 30;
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

  // Instanced Dark Silhouetted Embankment Conifers / Hedgerows (1 draw call!)
  const TREE_COUNT = 56;
  const treeMat = applyRoadCurve(new THREE.MeshStandardMaterial({ color: 0x0b1019, roughness: 0.94 }));
  const treeGeo = new THREE.ConeGeometry(2.2, 8.5, 6);
  const treeMesh = new THREE.InstancedMesh(treeGeo, treeMat, TREE_COUNT);
  treeMesh.frustumCulled = false;
  scene.add(treeMesh);
  const treeData = [];
  for (let i = 0; i < TREE_COUNT; i += 1) {
    const side = i % 2 === 0 ? -1 : 1;
    treeData.push({
      x: side * (12.8 + (i % 5) * 3.1),
      z: 18 - i * 6.5,
      s: 0.72 + (i % 4) * 0.28,
    });
  }
  const updateTrees = (dz) => {
    for (let i = 0; i < TREE_COUNT; i += 1) {
      const td = treeData[i];
      td.z += dz;
      if (td.z > 24) td.z -= TREE_COUNT * 6.5;
      catDummy.position.set(td.x, td.s * 3.8, td.z);
      catDummy.scale.set(td.s, td.s, td.s);
      catDummy.updateMatrix();
      treeMesh.setMatrixAt(i, catDummy.matrix);
    }
    catDummy.scale.set(1, 1, 1);
    treeMesh.instanceMatrix.needsUpdate = true;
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
    g.addColorStop(0, 'rgba(255, 206, 132, 0.36)');
    g.addColorStop(0.55, 'rgba(255, 172, 92, 0.12)');
    g.addColorStop(1, 'rgba(255, 172, 92, 0)');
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
    ['A1(M) FAST LANE', '245 MPH OVERDRIVE ZONE'],
  ];
  const gantries = [];
  const gantryGreenMat = applyRoadCurve(
    new THREE.MeshBasicMaterial({ color: new THREE.Color(0.3, 2.4, 0.9), toneMapped: false })
  );
  const gantryAmberMat = applyRoadCurve(
    new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 1.4, 0.2), toneMapped: false })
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
  scene.add(bridgeGroup);

  // Architectural Non-Confetti City Skyline (Dark Slate Glass + Sparse 12% Warm Tungsten Windows)
  const createArchTowerTex = (seedOffset) => {
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 256;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#0e111b';
    ctx.fillRect(0, 0, 128, 256);
    // Horizontal floor slab reflection mullions
    ctx.fillStyle = 'rgba(130, 150, 190, 0.08)';
    for (let y = 0; y < 256; y += 16) ctx.fillRect(0, y, 128, 2);
    // Sparse warm tungsten office bays (zero rainbow confetti!)
    for (let y = 18; y < 242; y += 16) {
      const floorActive = ((y * 13 + seedOffset * 7) % 10) > 2;
      for (let x = 10; x < 118; x += 18) {
        if (floorActive && Math.random() > 0.84) {
          ctx.fillStyle = Math.random() > 0.25 ? 'rgba(255, 214, 153, 0.62)' : 'rgba(186, 224, 255, 0.44)';
          ctx.fillRect(x, y, 11, 5);
        }
      }
    }
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  };
  const bMats = [0, 1, 2].map((s) =>
    applyRoadCurve(new THREE.MeshBasicMaterial({ map: createArchTowerTex(s) }))
  );
  const buildings = [];
  for (let i = 0; i < 30; i += 1) {
    const side = i % 2 === 0 ? -1 : 1;
    const h = 20 + (i % 7) * 9.5;
    const w = 8 + (i % 4) * 3.8;
    const d = 10 + (i % 3) * 4.5;
    const grp = new THREE.Group();
    const tower = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), bMats[i % 3]);
    tower.position.y = h * 0.5 - 0.5;
    grp.add(tower);
    // Architectural setback crown + aviation beacon on tallest towers
    if (h > 44) {
      const crown = new THREE.Mesh(new THREE.BoxGeometry(w * 0.65, 6.5, d * 0.65), bMats[(i + 1) % 3]);
      crown.position.y = h + 2.5;
      const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.14, 5.5, 6), bridgePylonMat);
      spire.position.y = h + 8.0;
      const bcn = new THREE.Mesh(new THREE.SphereGeometry(0.32, 8, 8), bridgeBeaconMat);
      bcn.position.y = h + 10.9;
      grp.add(crown, spire, bcn);
    }
    // Push far back (x = ±46..108) so sunset sun & bridge stay wide open!
    grp.position.set(side * (46 + (i % 5) * 14), 0, 18 - i * 12);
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
  // SCULPTED AUTOMOTIVE GEOMETRY BUILDERS (ExtrudeGeometry + Compound Crown + Lathe Wheels)
  // =========================================================================
  const smoothstep = (e0, e1, x) => {
    const t = THREE.MathUtils.clamp((x - e0) / (e1 - e0), 0, 1);
    return t * t * (3 - 2 * t);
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
    geo.computeVertexNormals();
    return geo;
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

  // Sculpted Rounded-Sidewall Tire + Deep-Dish Rim Barrel (LatheGeometry!)
  const makeTireGeo = (outerR = 0.39, width = 0.32) => {
    const hw = width * 0.5;
    const innerR = outerR * 0.65;
    const pts = [
      new THREE.Vector2(innerR, -hw * 0.85),
      new THREE.Vector2(outerR * 0.94, -hw),
      new THREE.Vector2(outerR, -hw * 0.78),
      new THREE.Vector2(outerR * 1.015, 0),
      new THREE.Vector2(outerR, hw * 0.78),
      new THREE.Vector2(outerR * 0.94, hw),
      new THREE.Vector2(innerR, hw * 0.85),
    ];
    const g = new THREE.LatheGeometry(pts, 20);
    g.rotateZ(Math.PI / 2);
    return g;
  };

  const makeRimBarrelGeo = (rimR = 0.27, width = 0.28) => {
    const hw = width * 0.5;
    const pts = [
      new THREE.Vector2(rimR * 0.32, -hw * 0.35),
      new THREE.Vector2(rimR * 0.86, -hw * 0.4),
      new THREE.Vector2(rimR, -hw),
      new THREE.Vector2(rimR, hw),
      new THREE.Vector2(rimR * 0.84, hw * 0.62),
      new THREE.Vector2(rimR * 0.32, hw * 0.25),
    ];
    const g = new THREE.LatheGeometry(pts, 18);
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
    c.width = 256;
    c.height = 64;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#eab308';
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

  const pHeadPool = new THREE.Mesh(new THREE.PlaneGeometry(4.8, 17.5), headBeamPoolMat);
  pHeadPool.rotation.x = -Math.PI / 2;
  pHeadPool.position.set(0, 0.028, -10.5);
  playerRoot.add(pHeadPool);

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
  const pExhaustMat = new THREE.MeshStandardMaterial({ color: 0xaab4c8, metalness: 0.95, roughness: 0.16 });
  const pRimMat = new THREE.MeshStandardMaterial({
    color: CAR_SPECS[selectedSpec].rim,
    metalness: 0.92,
    roughness: 0.16,
  });
  const pRotorMat = new THREE.MeshStandardMaterial({ color: 0x7b8698, metalness: 0.85, roughness: 0.32 });
  const pCaliperMat = new THREE.MeshBasicMaterial({ color: CAR_SPECS[selectedSpec].caliper });
  const pTailHdrCol = new THREE.Color(3.8, 0.14, 0.28);
  const pBrakeHdrCol = new THREE.Color(6.2, 0.22, 0.36);
  const pTailMat = new THREE.MeshBasicMaterial({ color: pTailHdrCol.clone(), toneMapped: false });
  const pHighBrakeMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.5, 0.06, 0.1), toneMapped: false });
  const pHeadMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.6, 2.8, 3.2), toneMapped: false });
  const wheelRubberMat = new THREE.MeshStandardMaterial({ color: 0x0b0e14, roughness: 0.86 });

  // 1. Recessed Dark Underbody & Wheel-Well Core
  const underCore = new THREE.Mesh(new THREE.BoxGeometry(1.44, 0.44, 3.82), pUnderMat);
  underCore.position.set(0, 0.46, 0);
  playerBody.add(underCore);

  // 2. Sculpted Compound-Curve Main Coupe Body Shell (with wheel-arch cutouts!)
  const bodyShape = new THREE.Shape();
  bodyShape.moveTo(-2.06, 0.34);
  bodyShape.lineTo(-1.73, 0.32);
  bodyShape.absarc(-1.28, 0.39, 0.45, Math.PI, 0, true); // rear arch cutout
  bodyShape.lineTo(-0.82, 0.23);
  bodyShape.lineTo(0.84, 0.23);
  bodyShape.absarc(1.3, 0.39, 0.45, Math.PI, 0, true); // front arch cutout
  bodyShape.lineTo(2.1, 0.22);
  bodyShape.lineTo(2.14, 0.42);
  bodyShape.quadraticCurveTo(1.55, 0.72, 0.72, 0.8);
  bodyShape.lineTo(-1.12, 0.88);
  bodyShape.quadraticCurveTo(-1.75, 0.9, -2.02, 0.84);
  bodyShape.lineTo(-2.09, 0.54);
  bodyShape.closePath();

  const mainBodyGeo = sculptBodyGeometry(extrudeCarProfile(bodyShape, 1.56, 0.14), {
    halfW: 0.92,
    yShoulder: 0.68,
    yTop: 0.92,
    tumblehome: 0.11,
    edgeDrop: 0.055,
    haunchZ: 1.24,
    haunchAmt: 0.16,
    taperZ: 1.72,
    taperAmt: 0.12,
  });
  playerBody.add(new THREE.Mesh(mainBodyGeo, pPaintMat));

  // 3. Sculpted Fastback Teardrop Greenhouse + Painted Flying Buttresses
  const glassShape = new THREE.Shape();
  glassShape.moveTo(0.86, 0.76);
  glassShape.lineTo(0.24, 1.17);
  glassShape.quadraticCurveTo(-0.24, 1.24, -0.78, 1.14);
  glassShape.quadraticCurveTo(-1.46, 0.96, -1.78, 0.83);
  glassShape.lineTo(-1.78, 0.75);
  glassShape.closePath();

  const glassGeo = sculptBodyGeometry(extrudeCarProfile(glassShape, 1.18, 0.11), {
    halfW: 0.72,
    yShoulder: 0.78,
    yTop: 1.24,
    tumblehome: 0.25,
    edgeDrop: 0.04,
    haunchAmt: 0,
    taperZ: 1.4,
    taperAmt: 0.08,
  });
  playerBody.add(new THREE.Mesh(glassGeo, pGlassMat));

  // Painted roof panel + curved flying buttresses framing the fastback glass
  [-0.56, 0.56].forEach((bx) => {
    const buttCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(bx * 1.15, 0.78, -0.82),
      new THREE.Vector3(bx * 0.96, 1.16, -0.22),
      new THREE.Vector3(bx * 0.98, 1.15, 0.66),
      new THREE.Vector3(bx * 1.22, 0.84, 1.72),
    ]);
    playerBody.add(new THREE.Mesh(new THREE.TubeGeometry(buttCurve, 18, 0.042, 8, false), pPaintMat));

    // Aerodynamic wing mirrors
    const mirrorPod = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), pTrimMat);
    mirrorPod.scale.set(1.35, 0.58, 0.92);
    mirrorPod.position.set(Math.sign(bx) * 0.96, 0.92, -0.52);
    playerBody.add(mirrorPod);
  });

  // 4. Sculpted Front Carbon Splitter + Side Skirts
  const splitter = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.07, 0.42), pTrimMat);
  splitter.position.set(0, 0.23, -2.02);
  playerBody.add(splitter);
  [-0.94, 0.94].forEach((sx) => {
    const skirt = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.09, 1.65), pTrimMat);
    skirt.position.set(sx, 0.23, 0);
    playerBody.add(skirt);
  });

  // 5. Hero Rear Fascia: Dark Recessed Cavity + Wraparound TubeGeometry HDR LED Tailbar
  const rearCavity = new THREE.Mesh(new THREE.BoxGeometry(1.66, 0.24, 0.09), pUnderMat);
  rearCavity.position.set(0, 0.69, 2.04);
  playerBody.add(rearCavity);

  const tailCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.88, 0.71, 1.9),
    new THREE.Vector3(-0.64, 0.72, 2.08),
    new THREE.Vector3(0, 0.72, 2.11),
    new THREE.Vector3(0.64, 0.72, 2.08),
    new THREE.Vector3(0.88, 0.71, 1.9),
  ]);
  playerBody.add(new THREE.Mesh(new THREE.TubeGeometry(tailCurve, 22, 0.028, 8, false), pTailMat));

  // Twin lower blade LEDs + subtle red additive halo sprites
  const tailHaloMat = createCurvedHaloMat(0xff1e38, 0.42);
  const tailHaloGeo = new THREE.PlaneGeometry(0.95, 0.55);
  [-0.64, 0.64].forEach((tx) => {
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.036, 0.05), pTailMat);
    blade.position.set(tx, 0.62, 2.09);
    playerBody.add(blade);
    const halo = new THREE.Mesh(tailHaloGeo, tailHaloMat);
    halo.position.set(tx, 0.7, 2.16);
    playerBody.add(halo);
  });

  const highBrake = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.035, 0.05), pHighBrakeMat);
  highBrake.position.set(0, 1.15, 0.78);
  playerBody.add(highBrake);

  // Sculpted Rear Diffuser + Vertical Strakes + Hollow Rolled-Lip Quad Exhausts!
  const diffuser = new THREE.Mesh(new THREE.BoxGeometry(1.76, 0.26, 0.26), pTrimMat);
  diffuser.position.set(0, 0.34, 2.01);
  playerBody.add(diffuser);
  [-0.24, -0.08, 0.08, 0.24].forEach((dx) => {
    const fin = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.22, 0.26), pTrimMat);
    fin.position.set(dx, 0.3, 2.06);
    playerBody.add(fin);
  });

  const exhaustGeo = makeExhaustTipGeo();
  const exhaustInnerGeo = new THREE.CircleGeometry(0.054, 12);
  [-0.62, -0.44, 0.44, 0.62].forEach((ex) => {
    const tip = new THREE.Mesh(exhaustGeo, pExhaustMat);
    tip.position.set(ex, 0.32, 2.08);
    const soot = new THREE.Mesh(exhaustInnerGeo, pUnderMat);
    soot.position.set(ex, 0.32, 2.14);
    playerBody.add(tip, soot);
  });

  // UK Rear Plate ("M1 GAP") in recessed plinth
  const plateMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(0.64, 0.16),
    new THREE.MeshBasicMaterial({ map: createUkPlateTex('M1 GAP') })
  );
  plateMesh.position.set(0, 0.54, 2.135);
  playerBody.add(plateMesh);

  // Cambered Swan-Neck GT Wing + Curved Endplates
  const wingGeo = new THREE.BoxGeometry(1.94, 0.055, 0.34, 12, 1, 1);
  const wPos = wingGeo.attributes.position;
  for (let i = 0; i < wPos.count; i += 1) {
    const wx = wPos.getX(i);
    wPos.setY(i, wPos.getY(i) - 0.045 * Math.pow(wx / 0.97, 2));
  }
  wingGeo.computeVertexNormals();
  const wingBlade = new THREE.Mesh(wingGeo, pTrimMat);
  wingBlade.position.set(0, 1.15, 1.88);
  wingBlade.rotation.x = 0.09;
  playerBody.add(wingBlade);

  const epShape = new THREE.Shape();
  epShape.moveTo(-0.24, -0.11);
  epShape.lineTo(0.24, -0.14);
  epShape.lineTo(0.2, 0.14);
  epShape.lineTo(-0.18, 0.12);
  epShape.closePath();
  const epGeo = extrudeCarProfile(epShape, 0.035, 0.01);
  [-0.97, 0.97].forEach((ex) => {
    const ep = new THREE.Mesh(epGeo, pPaintMat);
    ep.position.set(ex, 1.11, 1.88);
    playerBody.add(ep);
  });
  [-0.52, 0.52].forEach((sx) => {
    const strut = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.35, 0.18), pTrimMat);
    strut.position.set(sx, 0.98, 1.82);
    strut.rotation.x = -0.18;
    playerBody.add(strut);
  });

  // Aggressive Dual Xenon Headlights
  [-0.66, 0.66].forEach((hx) => {
    const hl = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.1, 0.07), pHeadMat);
    hl.position.set(hx, 0.56, -2.08);
    playerBody.add(hl);
  });

  // 4 LatheGeometry Forged 10-Spoke Alloy Wheels + Fixed Brake Rotors & Calipers
  const heroTireGeo = makeTireGeo(0.39, 0.32);
  const heroRimGeo = makeRimBarrelGeo(0.27, 0.28);
  const spokeGeo = new THREE.BoxGeometry(0.026, 0.22, 0.032);
  const rotorGeo = new THREE.CylinderGeometry(0.22, 0.22, 0.035, 16);
  rotorGeo.rotateZ(Math.PI / 2);
  const pWheels = [];
  [
    [-0.92, 0.39, -1.3],
    [0.92, 0.39, -1.3],
    [-0.95, 0.39, 1.28],
    [0.95, 0.39, 1.28],
  ].forEach(([wx, wy, wz]) => {
    const side = Math.sign(wx);
    const wg = new THREE.Group();
    wg.add(new THREE.Mesh(heroTireGeo, wheelRubberMat));
    wg.add(new THREE.Mesh(heroRimGeo, pRimMat));
    // 5 Y-split spoke pairs strictly inside rim dish (zero clipping!)
    for (let s = 0; s < 5; s += 1) {
      const ang = (s / 5) * Math.PI * 2;
      const sp = new THREE.Mesh(spokeGeo, pRimMat);
      sp.position.set(side * 0.09, Math.sin(ang) * 0.11, Math.cos(ang) * 0.11);
      sp.rotation.x = -ang;
      wg.add(sp);
    }
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.22, 10), pCaliperMat);
    hub.rotation.z = Math.PI / 2;
    wg.add(hub);
    wg.position.set(wx, wy, wz);
    playerBody.add(wg);
    pWheels.push(wg);

    // Fixed non-rotating brake disc + painted caliper
    const rotor = new THREE.Mesh(rotorGeo, pRotorMat);
    rotor.position.set(wx - side * 0.05, wy, wz);
    const cal = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.19, 0.13), pCaliperMat);
    cal.position.set(wx - side * 0.04, wy + 0.06, wz + 0.1);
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
  const nitroFlames = [-0.62, -0.44, 0.44, 0.62].map((fx) => {
    const fg = new THREE.Group();
    const outer = new THREE.Mesh(new THREE.ConeGeometry(0.11, 1.45, 10), nitroFlameOuterMat);
    outer.rotation.x = Math.PI / 2;
    outer.position.z = 0.68;
    const core = new THREE.Mesh(new THREE.ConeGeometry(0.052, 0.88, 8), nitroFlameCoreMat);
    core.rotation.x = Math.PI / 2;
    core.position.z = 0.44;
    fg.add(outer, core);
    fg.position.set(fx, 0.32, 2.15);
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
  const tailTrails = [makeTrailRibbon(-0.7), makeTrailRibbon(0.7)];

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
  const applyCarSpec = (specKey, withFlash = true) => {
    const spec = CAR_SPECS[specKey] || CAR_SPECS.crimson;
    selectedSpec = CAR_SPECS[specKey] ? specKey : 'crimson';
    pPaintMat.color.setHex(spec.body);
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
  const lorryCabGeo = extrudeCarProfile(cabShape, 1.96, 0.1);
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

  const addTrafficWheels = (grp, halfTrack, zPositions, y = 0.36) => {
    for (let i = 0; i < zPositions.length; i += 1) {
      const wz = zPositions[i];
      [-halfTrack, halfTrack].forEach((wx) => {
        const t = new THREE.Mesh(trafficTireGeo, trafficWheelMat);
        t.position.set(wx, y, wz);
        const r = new THREE.Mesh(trafficRimGeo, trafficRimMat);
        r.position.set(wx, y, wz);
        grp.add(t, r);
      });
    }
  };

  const createPooledVehicle = (type) => {
    const grp = new THREE.Group();
    grp.visible = false;
    grp.frustumCulled = false;

    const tailMeshes = [];
    let bodyMesh = null;
    let blinkL = null;
    let blinkR = null;
    let glowPool = null;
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

      addTrafficWheels(grp, 1.06, [-3.95, -2.35, 1.65, 2.65, 3.65], 0.38);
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

      const rearBumper = new THREE.Mesh(new THREE.BoxGeometry(2.02, 0.26, 0.22), darkBumperMat);
      rearBumper.position.set(0, 0.44, 2.48);
      const seam = new THREE.Mesh(new THREE.BoxGeometry(0.05, 1.48, 0.06), darkBumperMat);
      seam.position.set(0, 1.3, 2.52);
      const rearWin = new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.54, 0.06), trafficGlassMat);
      rearWin.position.set(0, 1.68, 2.52);
      const plate = new THREE.Mesh(new THREE.PlaneGeometry(0.56, 0.14), genericPlateMat);
      plate.position.set(0, 0.78, 2.54);
      grp.add(rearBumper, seam, rearWin, plate);

      [-0.84, 0.84].forEach((tx) => {
        const tl = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.52, 0.08), trafficTailMat);
        tl.position.set(tx, 1.12, 2.52);
        tailMeshes.push(tl);
        grp.add(tl);
      });
      blinkL = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.16, 0.09), blinkerOffMat);
      blinkL.position.set(-0.84, 0.76, 2.52);
      blinkR = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.16, 0.09), blinkerOffMat);
      blinkR.position.set(0.84, 0.76, 2.52);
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
      const plate = new THREE.Mesh(new THREE.PlaneGeometry(0.56, 0.14), genericPlateMat);
      plate.position.set(0, 0.66, 2.27);
      const bar = new THREE.Mesh(new THREE.BoxGeometry(1.74, 0.11, 0.08), trafficTailMat);
      bar.position.set(0, 0.96, 2.26);
      tailMeshes.push(bar);
      grp.add(bodyMesh, cab, bumper, plate, bar);

      [-0.72, 0.72].forEach((hx) => {
        const hl = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.14, 0.08), trafficHeadMat);
        hl.position.set(hx, 0.84, -2.27);
        grp.add(hl);
      });

      blinkL = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.11, 0.09), blinkerOffMat);
      blinkL.position.set(-0.78, 0.82, 2.26);
      blinkR = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.11, 0.09), blinkerOffMat);
      blinkR.position.set(0.78, 0.82, 2.26);
      grp.add(blinkL, blinkR);

      addTrafficWheels(grp, 0.94, [-1.38, 1.38], 0.39);
    } else {
      // Sculpted Fastback Sedan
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
      const plate = new THREE.Mesh(new THREE.PlaneGeometry(0.54, 0.13), genericPlateMat);
      plate.position.set(0, 0.52, 2.13);
      grp.add(bodyMesh, cab, bumper, plate);

      [-0.66, 0.66].forEach((tx) => {
        const tl = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.11, 0.08), trafficTailMat);
        tl.position.set(tx, 0.7, 2.11);
        tailMeshes.push(tl);
        const hl = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.11, 0.08), trafficHeadMat);
        hl.position.set(tx, 0.58, -2.12);
        grp.add(tl, hl);
      });
      blinkL = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.09, 0.09), blinkerOffMat);
      blinkL.position.set(-0.74, 0.58, 2.11);
      blinkR = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.09, 0.09), blinkerOffMat);
      blinkR.position.set(0.74, 0.58, 2.11);
      grp.add(blinkL, blinkR);

      addTrafficWheels(grp, 0.88, [-1.28, 1.28]);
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
      laneState: 'cruising', // 'cruising' | 'signaling' | 'changing'
      fromX: 0,
      toX: 0,
      signalTimer: 0,
      changeProgress: 0,
      changeDur: 1.5,
      hasChangedLane: false,
      yaw: 0,
    };
  };

  // Pre-allocate full zero-GC Traffic Pool at startup!
  const TRAFFIC_POOL = {
    sedan: Array.from({ length: 14 }, () => createPooledVehicle('sedan')),
    suv: Array.from({ length: 10 }, () => createPooledVehicle('suv')),
    van: Array.from({ length: 8 }, () => createPooledVehicle('van')),
    lorry: Array.from({ length: 6 }, () => createPooledVehicle('lorry')),
  };

  const acquireVehicle = (type) => {
    const bucket = TRAFFIC_POOL[type] || TRAFFIC_POOL.sedan;
    const car = bucket.pop();
    if (!car) return null;
    const mats =
      type === 'lorry' ? CAB_MATS : type === 'van' ? VAN_MATS : type === 'suv' ? SUV_MATS : SEDAN_MATS;
    if (car.bodyMesh) car.bodyMesh.material = mats[Math.floor(Math.random() * mats.length)];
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
    car.yaw = 0;
    return car;
  };

  const releaseVehicle = (car) => {
    car.mesh.visible = false;
    const bucket = TRAFFIC_POOL[car.type];
    if (bucket) bucket.push(car);
  };

  // =========================================================================
  // CLOSE-CALL SPARK POOL (160 glowing sparks)
  // =========================================================================
  const SPARK_COUNT = 160;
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
  const HARD_CAP_MPH = 245;
  const SURGE_MAX_MPH = 45;
  const COMBO_MAX_TIME = 4.6;
  const ARC_CIRCUMFERENCE = 2 * Math.PI * 48;
  const ARC_SWEEP = ARC_CIRCUMFERENCE * 0.74;

  if (speedArcEl) {
    speedArcEl.style.strokeDasharray = `${ARC_SWEEP.toFixed(1)} ${ARC_CIRCUMFERENCE.toFixed(1)}`;
  }

  let state = 'boot'; // 'boot' | 'title' | 'playing' | 'paused' | 'gameover'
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

  // Input Stack (clean overlapping A+D flicks!)
  const keys = { left: false, right: false, nitro: false, brake: false };
  let lastSteerDir = 0;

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
  };

  const showCallout = (text, kind = 'gold') => {
    if (!calloutEl) return;
    calloutEl.textContent = text;
    calloutEl.className = `hud-callout is-showing is-${kind}`;
    calloutTimer = 1.35;
  };

  const triggerSpeedSurgeBadge = (mphAdd, isDouble) => {
    if (!speedSurgeEl) return;
    speedSurgeEl.textContent = isDouble ? `⚡ +${mphAdd} MPH DOUBLE SURGE` : `⚡ +${mphAdd} MPH SURGE`;
    speedSurgeEl.className = isDouble ? 'speed-surge is-cyan' : 'speed-surge';
    void speedSurgeEl.offsetWidth;
    speedSurgeEl.classList.add('is-pop');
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
    const { highlightId = null, previewScore = null, previewName = 'YOU (UNSAVED)', previewSpec = selectedSpec } = opts;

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
      comboFillEl.style.transform = `scaleX(${cFrac.toFixed(3)})`;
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
      const frac = THREE.MathUtils.clamp((pSpeedMph - 60) / 185, 0.04, 1);
      speedArcEl.style.strokeDashoffset = (ARC_SWEEP * (1 - frac)).toFixed(1);
    }
    if (nitroInt !== hudCache.nitro) {
      hudCache.nitro = nitroInt;
      if (nitroPctEl) nitroPctEl.textContent = `${nitroInt}%`;
    }
    if (nitroFillEl) {
      nitroFillEl.style.transform = `scaleX(${THREE.MathUtils.clamp(nitro / 100, 0, 1).toFixed(3)})`;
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
      speedVignetteEl.style.opacity = (rush * (isBoosting ? 0.85 : 0.45) + surgePulse * 0.25).toFixed(2);
    }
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

      let type = 'sedan';
      const tr = Math.random();
      if (laneIdx === 0 && tr < 0.44) type = 'lorry';
      else if (laneIdx <= 1 && tr < 0.65) type = 'van';
      else if (tr < 0.42) type = 'suv';

      const car = acquireVehicle(type);
      if (!car) continue;

      const laneMph =
        laneIdx === 0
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
          carSpec: selectedSpec,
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

  const enterShowroom = () => {
    clearTraffic();
    closeBoard();
    keys.left = false;
    keys.right = false;
    keys.nitro = false;
    keys.brake = false;
    surgeMph = 0;
    surgePulse = 0;
    isBoosting = false;
    isBraking = false;
    setMode('title');
    updateEngineAudio(0, false, false, 0, 0, FIXED_DT);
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
    clearTraffic();
    closeBoard();

    // Capture current showroom camera pose for smooth 0.85s launch swoop into chase cam!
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
    pPitch = 0;
    camRoll = 0;
    submitted = false;
    spawnTimer = 0.5;
    currentRivalId = null;
    currentRivalScore = 0;
    rivalOvertakeFlash = 0;
    hudCache.score = -1;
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

  const crashGameOver = () => {
    setMode('gameover');
    shakeMag = 1.1;
    sfxCrash();
    spawnSparks(px, 0.85, -1.5, 65, 0xff5a1f);
    spawnSparks(px, 0.95, -1.5, 35, 0xff2e4c);
    updateEngineAudio(0, false, false, 0, 0, FIXED_DT);

    const finalScore = Math.floor(score);
    if (goDriverPillEl) goDriverPillEl.textContent = activeDriverName.toUpperCase() || 'DRIVER';
    if (goScoreEl) goScoreEl.textContent = finalScore.toLocaleString('en-GB');
    if (goCloseEl) goCloseEl.textContent = String(closeCalls);
    if (goMphEl) goMphEl.textContent = `${Math.round(topSpeedMph)} MPH`;
    if (goComboEl) goComboEl.textContent = `x${maxCombo}`;
    if (goDistEl) goDistEl.textContent = `${distanceMiles.toFixed(1)} mi`;

    renderLeaderboardRows(goLbBodyEl, leaderboardEntries, {
      previewScore: finalScore,
      previewName: activeDriverName || 'YOU',
      previewSpec: selectedSpec,
    });
    autoSubmitScore(finalScore);
  };

  // =========================================================================
  // 120Hz FIXED-TIMESTEP PHYSICS & LIVING TRAFFIC AI
  // =========================================================================
  const updatePhysics = (dt, nowSec) => {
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

    // 1. Speed, Slipstream Surge Decay, Nitro Boost & Braking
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
      if (isBoosting) nitro = Math.max(0, nitro - 25 * dt);
      else nitro = Math.min(100, nitro + 5 * dt);
    }
    surgePulse = THREE.MathUtils.damp(surgePulse, 0, 4.5, dt);

    const baseCruiseMph = Math.min(168, 114 + elapsed * 0.65);
    const effectiveCruiseMph = Math.min(213, baseCruiseMph + surgeMph);
    let targetMph = effectiveCruiseMph;
    if (isBoosting) targetMph = Math.min(HARD_CAP_MPH, effectiveCruiseMph + 52);
    else if (isBraking) targetMph = Math.max(76, baseCruiseMph - 44);

    const speedDamp = isBoosting ? 5.6 : isBraking ? 7.6 : surgePulse > 0.2 ? 6.4 : 3.2;
    pSpeedMph = THREE.MathUtils.damp(pSpeedMph, targetMph, speedDamp, dt);
    if (pSpeedMph > topSpeedMph) topSpeedMph = pSpeedMph;

    // 2. High-Speed Progressive Steering (Controllable all the way to 245 MPH!)
    let steerInput = 0;
    if (keys.left && keys.right) steerInput = lastSteerDir;
    else if (keys.left) steerInput = -1;
    else if (keys.right) steerInput = 1;

    const speedFactor = THREE.MathUtils.clamp((pSpeedMph - 110) / 135, 0, 1);
    const maxLatSpeed = 14.2 + speedFactor * 7.6 + (surgeMph / SURGE_MAX_MPH) * 1.8;
    const counterSteering = steerInput !== 0 && pLatVel !== 0 && Math.sign(steerInput) !== Math.sign(pLatVel);
    const steerResponse =
      steerInput === 0
        ? 15.5 + speedFactor * 3.0
        : counterSteering
          ? 21.0 + speedFactor * 4.0
          : 13.5 + speedFactor * 2.5;
    pLatVel = THREE.MathUtils.damp(pLatVel, steerInput * maxLatSpeed, steerResponse, dt);

    px += pLatVel * dt;
    if (px < -ROAD_HALF_DRIVE) {
      px = -ROAD_HALF_DRIVE;
      if (pLatVel < 0) pLatVel = 0;
    } else if (px > ROAD_HALF_DRIVE) {
      px = ROAD_HALF_DRIVE;
      if (pLatVel > 0) pLatVel = 0;
    }

    // 3. Survival Distance & Speed Multiplier Score
    distanceMiles += (pSpeedMph / 3600) * dt;
    const speedMult =
      pSpeedMph >= 215 ? 3.0 : pSpeedMph >= 185 ? 2.5 : pSpeedMph >= 150 ? 1.8 : pSpeedMph >= 125 ? 1.3 : 1.0;
    scoreFloat += pSpeedMph * 0.56 * speedMult * dt;
    score = Math.floor(scoreFloat);

    // 4. Spawn Traffic Waves
    spawnTimer -= dt;
    if (spawnTimer <= 0) {
      spawnTrafficWave();
      const cadence = Math.max(0.45, 1.08 - Math.min(0.54, elapsed * 0.007) - (isBoosting ? 0.14 : 0));
      spawnTimer = cadence * (0.85 + Math.random() * 0.3);
    }

    // Count currently active lane-changers (max 2)
    let activeChangers = 0;
    for (let i = 0; i < traffic.length; i += 1) {
      if (traffic[i].laneState !== 'cruising') activeChangers += 1;
    }

    const blinkOn = Math.floor(nowSec * 6) % 2 === 0;

    // 5. Update Traffic AI (Car-following brake lights, TTC-safe blinkers, collision & Close-Call Surge!)
    for (let i = traffic.length - 1; i >= 0; i -= 1) {
      const car = traffic[i];
      car.prevX = car.x;
      car.prevZ = car.z;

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

      const desiredSpd = car.baseSpeedMph + Math.sin(nowSec * 0.4 + car.driftPhase) * 2.5;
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

        // Abort if TTC shrinks below safe window
        if (ttc < 1.35) {
          car.laneState = 'cruising';
          car.targetLaneIdx = car.laneIdx;
          if (car.blinkL) car.blinkL.material = blinkerOffMat;
          if (car.blinkR) car.blinkR.material = blinkerOffMat;
        } else if (car.signalTimer <= 0) {
          car.laneState = 'changing';
          car.changeProgress = 0;
          car.changeDur = 1.45;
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
          car.yaw = 0;
          if (car.blinkL) car.blinkL.material = blinkerOffMat;
          if (car.blinkR) car.blinkR.material = blinkerOffMat;
        }
      }

      // Advance relative Z
      const relMph = Math.max(10, pSpeedMph - car.speedMph);
      car.z += relMph * MPH_TO_WORLD * dt;

      // Exact AABB collision & true closest-pass lateral distance tracking
      const dx = Math.abs(car.x - px);
      const dz = Math.abs(car.z);
      if (dz < car.halfL + PLAYER_HALF_L + 0.4 && dx < car.minDx) {
        car.minDx = dx;
      }

      const hitW = car.halfW + PLAYER_HALF_W - 0.17;
      const hitL = car.halfL + PLAYER_HALF_L - 0.25;
      if (dx < hitW && dz < hitL) {
        crashGameOver();
        return;
      }

      // CLOSE-CALL SLIPSTREAM SPEED SURGE + BONUS POINTS!
      if (!car.passed && car.z > car.halfL + 0.25) {
        car.passed = true;
        const bestDx = Math.min(dx, car.minDx);
        const edgeGap = bestDx - (car.halfW + PLAYER_HALF_W);
        if (edgeGap < 1.54) {
          closeCalls += 1;
          const isDouble = elapsed - lastCloseCallTime < 0.6;
          const isRazor = edgeGap < 0.62;
          lastCloseCallTime = elapsed;
          comboTimer = COMBO_MAX_TIME;
          combo += 1;
          if (combo > maxCombo) maxCombo = combo;

          // Speed Surge reward (+8 / +12 / +16 MPH stacking up to +45 MPH!)
          const surgeAdd = isDouble ? 16 : isRazor ? 12 : 8;
          const instantKick = isDouble ? 9.5 : isRazor ? 7.0 : 4.5;
          surgeMph = Math.min(SURGE_MAX_MPH, surgeMph + surgeAdd);
          pSpeedMph = Math.min(HARD_CAP_MPH, pSpeedMph + instantKick);
          if (pSpeedMph > topSpeedMph) topSpeedMph = pSpeedMph;
          surgeHoldTimer = Math.max(surgeHoldTimer, isDouble ? 1.1 : isRazor ? 0.9 : 0.7);
          surgePulse = Math.max(surgePulse, isDouble ? 1.0 : isRazor ? 0.9 : 0.68);
          slipstreamTimer = 0.6;

          const baseBonus = isDouble ? 420 : isRazor ? 260 : 150;
          const surgeBonus = Math.min(200, Math.round(surgeMph * 4));
          const gained = Math.round((baseBonus * combo + surgeBonus) * speedMult);
          scoreFloat += gained;
          score = Math.floor(scoreFloat);

          nitro = Math.min(100, nitro + (isDouble ? 36 : isRazor ? 28 : 20));
          shakeMag = Math.max(shakeMag, isDouble ? 0.32 : 0.16);

          const sparkX = (px + car.x) * 0.5;
          spawnSparks(sparkX, 0.78, 0.5, isDouble ? 32 : 18, isDouble ? 0x38d6ff : 0xffb830);

          const pan = THREE.MathUtils.clamp((car.x - px) / 2.8, -1, 1);
          const intensity = THREE.MathUtils.clamp(1 - edgeGap / 1.55, 0.35, 1.0);
          const relFactor = THREE.MathUtils.clamp((pSpeedMph - car.speedMph) / 140, 0.6, 1.5);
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

          triggerSpeedSurgeBadge(surgeAdd, isDouble);
          if (isDouble) {
            showCallout(`DOUBLE GAP!! +${surgeAdd} MPH · +${gained.toLocaleString('en-GB')} (x${combo})`, 'cyan');
          } else if (isRazor) {
            showCallout(`RAZOR PASS! +${surgeAdd} MPH · +${gained.toLocaleString('en-GB')} (x${combo})`, 'gold');
          } else {
            showCallout(`CLOSE CALL! +${surgeAdd} MPH · +${gained.toLocaleString('en-GB')} (x${combo})`, 'amber');
          }
        }
      }

      if (car.z > 26) {
        releaseVehicle(car);
        traffic.splice(i, 1);
      }
    }
  };

  // =========================================================================
  // INTERPOLATED RENDER LOOP (Zero Stutter on 60 / 120 / 144 / 240Hz!)
  // =========================================================================
  const drawFrame = (dt, nowSec, alpha) => {
    skyDomeUniforms.uTime.value = nowSec;

    // Gentle living motorway curve & rolling horizon crest (0 collision complexity!)
    const curvePhase = state === 'playing' ? elapsed : nowSec * 0.45;
    const targetCurveX = Math.sin(curvePhase * 0.14) * 0.00042 + Math.sin(curvePhase * 0.055) * 0.00018;
    const targetCurveY = Math.sin(curvePhase * 0.11 + 1.1) * 0.00009;
    curveUniforms.uCurveX.value = THREE.MathUtils.damp(curveUniforms.uCurveX.value, targetCurveX, 1.6, dt);
    curveUniforms.uCurveY.value = THREE.MathUtils.damp(curveUniforms.uCurveY.value, targetCurveY, 1.6, dt);

    const activeCruise = state === 'playing' || state === 'title' || state === 'boot';
    if (state === 'title' || state === 'boot') {
      px = 1.7 + Math.sin(nowSec * 0.42) * 0.3;
      prevPx = px;
      pLatVel = Math.cos(nowSec * 0.42) * 0.126;
      pSpeedMph = 116;
    }

    const renderPx = state === 'playing' ? THREE.MathUtils.lerp(prevPx, px, alpha) : px;

    // Scroll Road, Streetlamps, Cat's-Eyes, Conifers, Gantries & Skyline smoothly every frame!
    const scrollMph = activeCruise ? pSpeedMph : 0;
    const worldDz = scrollMph * MPH_TO_WORLD * dt;
    if (worldDz > 0) {
      roadTex.offset.y -= worldDz * 0.052;
      roadRoughTex.offset.y = roadTex.offset.y;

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
    }

    // Interpolate all pooled traffic positions cleanly!
    for (let i = 0; i < traffic.length; i += 1) {
      const car = traffic[i];
      const rx = state === 'playing' ? THREE.MathUtils.lerp(car.prevX, car.x, alpha) : car.x;
      const rz = state === 'playing' ? THREE.MathUtils.lerp(car.prevZ, car.z, alpha) : car.z;
      car.mesh.position.set(rx, 0, rz);
      car.mesh.rotation.y = car.yaw;
      car.mesh.rotation.z = -car.yaw * 0.45;
    }

    // Hero Car Suspension Physics (Smooth Yaw, Body Roll, Nitro Squat & Brake Dive)
    playerRoot.position.x = renderPx;
    const targetYaw = THREE.MathUtils.clamp(-pLatVel * 0.018, -0.22, 0.22);
    const targetRoll = THREE.MathUtils.clamp(pLatVel * 0.012, -0.14, 0.14);
    const targetPitch = isBoosting ? 0.035 : isBraking ? -0.042 : surgePulse * 0.024;
    playerBody.rotation.y = THREE.MathUtils.damp(playerBody.rotation.y, targetYaw, 13, dt);
    playerBody.rotation.z = THREE.MathUtils.damp(playerBody.rotation.z, targetRoll, 11, dt);
    pPitch = THREE.MathUtils.damp(pPitch, targetPitch, 9, dt);
    playerBody.rotation.x = pPitch;

    // Live 3D Specular Sheen Flash when swapping Paint Specs!
    if (specFlash > 0) {
      specFlash = Math.max(0, specFlash - dt * 2.1);
      const p = 1 - specFlash;
      specFlashLight.position.set(-2.4 + p * 4.8, 2.15, -2.2 + p * 4.4);
      specFlashLight.intensity = Math.sin(p * Math.PI) * 28;
      pPaintMat.emissive.setHex(CAR_SPECS[selectedSpec].body);
      pPaintMat.emissiveIntensity = Math.sin(p * Math.PI) * 0.38;
    } else {
      specFlashLight.intensity = 0;
      pPaintMat.emissiveIntensity = 0;
    }

    // Spin forged alloy wheels
    if (scrollMph > 0) {
      for (let i = 0; i < pWheels.length; i += 1) {
        pWheels[i].rotation.x -= scrollMph * dt * 0.26;
      }
    }

    // HDR Taillights, Brake Flare & Quad Nitro Flames
    pTailMat.color.copy(isBraking ? pBrakeHdrCol : pTailHdrCol);
    pTailGlow.scale.setScalar(isBraking ? 1.45 : 1.0);
    pHighBrakeMat.color.setRGB(isBraking ? 4.8 : 0.45, isBraking ? 0.16 : 0.05, isBraking ? 0.28 : 0.09);

    const flameActive = isBoosting || surgePulse > 0.28;
    const targetFlame = isBoosting ? 0.94 : surgePulse > 0.28 ? surgePulse * 0.78 : 0;
    nitroFlameOuterMat.opacity = THREE.MathUtils.damp(nitroFlameOuterMat.opacity, targetFlame, 16, dt);
    nitroFlameCoreMat.opacity = THREE.MathUtils.damp(nitroFlameCoreMat.opacity, targetFlame, 16, dt);
    nitroGroundPoolMat.opacity = THREE.MathUtils.damp(nitroGroundPoolMat.opacity, flameActive ? 0.72 : 0, 14, dt);
    const fScale = 0.85 + Math.sin(nowSec * 52) * 0.3;
    for (let i = 0; i < nitroFlames.length; i += 1) {
      nitroFlames[i].scale.set(1, 1, fScale);
    }

    // Update Zero-GC Taillight Ribbon Trails!
    const trailVis =
      state === 'playing'
        ? THREE.MathUtils.clamp((pSpeedMph - 115) / 90, 0.18, 1.0)
        : 0.22;
    const trR = isBoosting ? 0.35 : 2.2;
    const trG = isBoosting ? 1.45 : 0.16;
    const trB = isBoosting ? 2.4 : 0.32;
    for (let t = 0; t < tailTrails.length; t += 1) {
      const tr = tailTrails[t];
      for (let i = TRAIL_SEGS - 1; i > 0; i -= 1) {
        tr.ptsX[i] = tr.ptsX[i - 1];
        tr.ptsZ[i] = tr.ptsZ[i - 1] + Math.max(0.18, worldDz * 0.85);
      }
      tr.ptsX[0] = renderPx + tr.xOff;
      tr.ptsZ[0] = 2.12;

      for (let i = 0; i < TRAIL_SEGS; i += 1) {
        const fade = Math.pow(1 - i / (TRAIL_SEGS - 1), 1.8) * trailVis;
        const hw = 0.045 * (1 - i / (TRAIL_SEGS * 1.3));
        const vi = i * 6;
        tr.posArr[vi] = tr.ptsX[i] - hw;
        tr.posArr[vi + 1] = 0.71;
        tr.posArr[vi + 2] = tr.ptsZ[i];
        tr.posArr[vi + 3] = tr.ptsX[i] + hw;
        tr.posArr[vi + 4] = 0.71;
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

    // Instanced Wind & Slipstream Speed Streaks
    const streakIntensity =
      state === 'playing'
        ? Math.max(THREE.MathUtils.clamp((pSpeedMph - 132) / 80, 0, 1), slipstreamTimer > 0 ? 0.85 : 0)
        : 0;
    streakMat.opacity = streakIntensity * 0.56;
    if (streakMat.opacity > 0.01) {
      const sz = pSpeedMph * MPH_TO_WORLD * 1.45 * dt;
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
        sparkLife[i] -= dt * 1.9;
        if (sparkLife[i] <= 0) {
          sparkLife[i] = 0;
          sparkPos[i * 3 + 1] = -999;
        } else {
          sparkVel[i].y -= 16 * dt;
          sparkPos[i * 3] += sparkVel[i].x * dt;
          sparkPos[i * 3 + 1] += sparkVel[i].y * dt;
          sparkPos[i * 3 + 2] += sparkVel[i].z * dt;
        }
        dirtySparks = true;
      }
    }
    if (dirtySparks) sparkGeo.attributes.position.needsUpdate = true;

    // =========================================================================
    // CAMERA: FORZA ROLLING SHOWROOM ORBIT <-> SMOOTH SWOOP <-> LOW HERO CHASE
    // =========================================================================
    shakeMag *= Math.exp(-7.5 * dt);
    if (shakeMag < 0.002) shakeMag = 0;

    if (state === 'title' || state === 'boot') {
      // Un-cropped Hero Showroom Framing: entire sculpted supercar shines above the bottom dock!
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
    } else {
      // Lower, wider Forza/TXR hero chase cam + FOV punch + launch swoop!
      const targetFov =
        56 + THREE.MathUtils.clamp((pSpeedMph - 95) / 150, 0, 1) * 21 + surgePulse * 6.5;
      const fovDamp = targetFov > camera.fov ? 11.0 : 5.5;
      if (Math.abs(camera.fov - targetFov) > 0.04) {
        camera.fov = THREE.MathUtils.damp(camera.fov, targetFov, fovDamp, dt);
        camera.updateProjectionMatrix();
      }

      const targetCamX = renderPx * 0.8;
      const targetCamY = isNarrow ? 2.75 : 2.28;
      const targetCamZ =
        (isNarrow ? 7.6 : 6.35) + surgePulse * 0.44 + (isBoosting ? 0.56 : isBraking ? -0.32 : 0);
      const targetLookX = renderPx * 0.88;
      const targetLookY = 1.02;
      const targetLookZ = -36;

      if (camSwoopT < 1) {
        camSwoopT = Math.min(1, camSwoopT + dt / 0.85);
        const e = 1 - Math.pow(1 - camSwoopT, 3);
        camPosX = THREE.MathUtils.lerp(swoopFromPos.x, targetCamX, e);
        camPosY = THREE.MathUtils.lerp(swoopFromPos.y, targetCamY, e);
        camPosZ = THREE.MathUtils.lerp(swoopFromPos.z, targetCamZ, e);
        camLookX = THREE.MathUtils.lerp(swoopFromLook.x, targetLookX, e);
        camLookY = THREE.MathUtils.lerp(swoopFromLook.y, targetLookY, e);
        camLookZ = THREE.MathUtils.lerp(swoopFromLook.z, targetLookZ, e);
      } else {
        camPosX = THREE.MathUtils.damp(camPosX, targetCamX, 10.5, dt);
        camPosY = THREE.MathUtils.damp(camPosY, targetCamY, 7.5, dt);
        camPosZ = THREE.MathUtils.damp(camPosZ, targetCamZ, 7.5, dt);
        camLookX = THREE.MathUtils.damp(camLookX, targetLookX, 13.0, dt);
        camLookY = THREE.MathUtils.damp(camLookY, targetLookY, 7.5, dt);
        camLookZ = THREE.MathUtils.damp(camLookZ, targetLookZ, 7.5, dt);
      }

      // Apply trauma shake cleanly ONLY at final camera assignment (zero feedback jitter!)
      const trauma = shakeMag * shakeMag;
      const sx =
        trauma > 0 && !prefersReduced
          ? (Math.sin(nowSec * 68) * 0.6 + (Math.random() - 0.5) * 0.4) * trauma * 0.52
          : 0;
      const sy =
        trauma > 0 && !prefersReduced
          ? (Math.cos(nowSec * 57) * 0.6 + (Math.random() - 0.5) * 0.4) * trauma * 0.42
          : 0;

      camera.position.set(camPosX + sx, camPosY + sy, camPosZ);
      camera.lookAt(camLookX, camLookY, camLookZ);

      if (!prefersReduced) {
        const targetCamRoll = THREE.MathUtils.clamp(-pLatVel * 0.0022, -0.032, 0.032);
        camRoll = THREE.MathUtils.damp(camRoll, targetCamRoll, 8.5, dt);
        camera.rotation.z += camRoll;
      }
    }

    curveUniforms.uCamZ.value = camera.position.z;

    if (state === 'playing') {
      updateEngineAudio(pSpeedMph, isBoosting, true, surgeMph, surgePulse, dt);
      updateHud();
    } else {
      updateEngineAudio(0, false, false, 0, 0, dt);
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
  const onResize = () => {
    const w = Math.max(300, mount.clientWidth || window.innerWidth);
    const h = Math.max(400, mount.clientHeight || window.innerHeight);
    isNarrow = w < 820;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
    if (!composer) setupComposer(w, h);
    else {
      composer.setSize(w, h);
      if (bloomPass) {
        bloomPass.resolution.set(Math.max(128, Math.floor(w * 0.5)), Math.max(128, Math.floor(h * 0.5)));
      }
    }
  };
  onResize();
  window.addEventListener('resize', onResize, { passive: true });

  // Pre-compile shaders cleanly during boot so first frame has zero compile hitch!
  try {
    renderer.compile(scene, camera);
  } catch {
    // ignore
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
    } else if (ev.code === 'KeyR' && (state === 'gameover' || state === 'paused')) {
      ev.preventDefault();
      startRun();
    } else if (ev.code === 'Escape' || ev.code === 'KeyP') {
      if (boardModal && !boardModal.hidden) closeBoard();
      else if (state === 'playing' || state === 'paused') {
        ev.preventDefault();
        togglePause();
      }
    } else if (ev.code === 'KeyM') {
      toggleMute();
    }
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
          updatePhysics(FIXED_DT, nowSec);
          accum -= FIXED_DT;
          steps += 1;
        }
        if (steps === 6) accum = 0;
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
