// PranaFlow Offline PWA — Full PranaCore Engine in Vanilla ES Module JS

const STORAGE_KEY = 'pranaflow_pwa_state_v1';

const PHASE_META = {
  prepare: { title: 'Prepare', sanskrit: 'Sthiti', color: 'var(--phase-prepare)', short: 'PRP' },
  inhale:  { title: 'Inhale',  sanskrit: 'Puraka', color: 'var(--phase-inhale)',  short: 'IN' },
  retain:  { title: 'Retain',  sanskrit: 'Antara Kumbhaka', color: 'var(--phase-retain)', short: 'RET' },
  exhale:  { title: 'Exhale',  sanskrit: 'Rechaka', color: 'var(--phase-exhale)', short: 'EX' },
  sustain: { title: 'Sustain', sanskrit: 'Bahya Kumbhaka', color: 'var(--phase-sustain)', short: 'SUS' },
  repose:  { title: 'Repose',  sanskrit: 'Vishrama', color: 'var(--phase-repose)', short: 'RST' }
};

const CORE_PRESETS = [
  {
    id: 'core-clear-mind', name: 'Clear mind', category: 'Essentials', durMode: 0, duration: 420, numIterations: 24, prepTimeMs: 3000, numLevels: 3, incLevelMs: 500, dynamicEnabled: false, keys: [0],
    values: [{ mInhaleUnit: 1, mExhaleUnit: 1, mMethodsBitSet: 17, mSecPerUnit: 5000 }],
    effects: ['Sharpens attention and clears mental fog', 'Balances sympathetic and parasympathetic tone'],
    origin: 'Adapted from Samavritti (equal breathing).',
    instructions: ['Sit upright with relaxed shoulders.', 'Inhale smoothly through your nose.', 'Exhale evenly without force.'],
    isBuiltIn: true
  },
  {
    id: 'core-relax', name: 'Relax', category: 'Essentials', durMode: 0, duration: 480, numIterations: 20, prepTimeMs: 3000, numLevels: 3, incLevelMs: 500, dynamicEnabled: false, keys: [0],
    values: [{ mInhaleUnit: 1, mExhaleUnit: 2, mSustainUnit: 2, mMethodsBitSet: 17, mSecPerUnit: 3000 }],
    effects: ['Activates parasympathetic rest response', 'Prepares mind for deep sleep'],
    origin: 'Extended exhalation with post-exhale sustain (Bahya Kumbhaka).',
    instructions: ['Inhale softly through nose.', 'Exhale twice as long as inhale.', 'Rest comfortably in the empty pause.'],
    isBuiltIn: true
  },
  {
    id: 'core-478', name: '4-7-8 Breathing', category: 'Modern', durMode: 1, duration: 360, numIterations: 8, prepTimeMs: 3000, numLevels: 2, incLevelMs: 250, dynamicEnabled: false, keys: [0],
    values: [{ mInhaleUnit: 4, mRetainUnit: 7, mExhaleUnit: 8, mMethodsBitSet: 129, mSecPerUnit: 1000 }],
    effects: ['Natural tranquilizer for the nervous system', 'Helps fall asleep faster'],
    origin: 'Popularized by Dr. Andrew Weil, rooted in Pranayama ratios.',
    instructions: ['Rest tongue behind upper front teeth.', 'Inhale 4s nose, hold 7s, exhale 8s mouth.'],
    isBuiltIn: true
  },
  {
    id: 'core-box', name: 'Box Breathing (Navy SEAL)', category: 'Modern', durMode: 0, duration: 320, numIterations: 20, prepTimeMs: 3000, numLevels: 3, incLevelMs: 1000, dynamicEnabled: false, keys: [0],
    values: [{ mInhaleUnit: 1, mRetainUnit: 1, mExhaleUnit: 1, mSustainUnit: 1, mMethodsBitSet: 17, mSecPerUnit: 4000 }],
    effects: ['Regains composure under high-pressure situations', 'Steadies focus'],
    origin: 'Equal 4-4-4-4 square breathing.',
    instructions: ['Keep all four sides smooth and unhurried.'],
    isBuiltIn: true
  },
  {
    id: 'core-anulom', name: 'Anulom Vilom', category: 'Pranayama', durMode: 1, duration: 600, numIterations: 20, prepTimeMs: 3000, numLevels: 2, incLevelMs: 750, dynamicEnabled: true, keys: [0, 1, 2],
    values: [
      { mInhaleUnit: 0, mExhaleUnit: -2000, mMethodsBitSet: 32, mSecPerUnit: 5000 },
      { mInhaleUnit: 1, mExhaleUnit: 1, mMethodsBitSet: 66, mSecPerUnit: 5500 },
      { mInhaleUnit: 1, mExhaleUnit: 1, mMethodsBitSet: 36, mSecPerUnit: 5500 }
    ],
    effects: ['Alternates Ida and Pingala nasal channels', 'Uses left/right stereo audio cues'],
    origin: 'Classical Vedic alternate-nostril Pranayama.',
    instructions: ['Exhale left nostril first.', 'Inhale Left -> Exhale Right -> Inhale Right -> Exhale Left.'],
    isBuiltIn: true
  },
  {
    id: 'core-coherent', name: 'Coherent Breathing (5.5 bpm)', category: 'Modern', durMode: 0, duration: 600, numIterations: 55, prepTimeMs: 3000, numLevels: 2, incLevelMs: 500, dynamicEnabled: false, keys: [0],
    values: [{ mInhaleUnit: -5500, mExhaleUnit: -5500, mMethodsBitSet: 17, mSecPerUnit: 5500 }],
    effects: ['Maximizes Heart Rate Variability (HRV) resonance', 'Synchronizes heart and lungs at ~5.5 breaths/min'],
    origin: 'Resonant frequency breathing.',
    instructions: ['Breathe effortlessly through nose: 5.5s in, 5.5s out.'],
    isBuiltIn: true
  },
  {
    id: 'core-bhramari', name: 'Bhramari', category: 'Pranayama', durMode: 1, duration: 289, numIterations: 17, prepTimeMs: 3000, numLevels: 2, incLevelMs: 500, dynamicEnabled: false, keys: [0],
    values: [{ mInhaleUnit: 2, mRetainUnit: -2000, mExhaleUnit: 3, mMethodsBitSet: 7340032, mChantsBitSet: 33554432, mSecPerUnit: 3000 }],
    effects: ['Bee-humming calms amygdala and lowers blood pressure', 'Boosts nasal nitric oxide'],
    origin: 'Classical Bhramari Pranayama.',
    instructions: ['Close ears gently with thumbs if seated.', 'Inhale deeply, hold briefly, hum steadily on exhale.'],
    isBuiltIn: true
  }
];

function decodeMethods(methodsBitSet = 17, chantsBitSet = 0) {
  let inhale = 'Nose';
  if (methodsBitSet & 1024) inhale = 'Rolled Tongue';
  else if (methodsBitSet & 2048) inhale = 'Clenched Teeth';
  else if (methodsBitSet & 2) inhale = 'Left Nostril';
  else if (methodsBitSet & 4) inhale = 'Right Nostril';
  else if (methodsBitSet & 8) inhale = 'Mouth';

  let exhale = 'Nose';
  if ((chantsBitSet & 33554432) || (methodsBitSet & (1 << 22)) || (methodsBitSet & (1 << 21))) exhale = 'Humming';
  else if (methodsBitSet & 32) exhale = 'Left Nostril';
  else if (methodsBitSet & 64) exhale = 'Right Nostril';
  else if (methodsBitSet & 128) exhale = 'Mouth';

  return { inhale, exhale };
}

function encodeMethods(inhale, exhale) {
  let m = 0, c = 0;
  if (inhale === 'Left Nostril') m |= 2;
  else if (inhale === 'Right Nostril') m |= 4;
  else if (inhale === 'Mouth') m |= 8;
  else if (inhale === 'Rolled Tongue') m |= 1024;
  else if (inhale === 'Clenched Teeth') m |= 2048;
  else m |= 1;

  if (exhale === 'Left Nostril') m |= 32;
  else if (exhale === 'Right Nostril') m |= 64;
  else if (exhale === 'Mouth') m |= 128;
  else if (exhale === 'Humming') { m |= (1 << 22); c |= 33554432; }
  else m |= 16;

  return { mMethodsBitSet: m, mChantsBitSet: c };
}

function phaseDurSec(unit, spuMs) {
  if (!unit) return 0;
  if (unit < 0 || unit >= 100) return Math.abs(unit) / 1000.0;
  return (unit * spuMs) / 1000.0;
}

function fmtRatioUnit(u) {
  if (!u) return '0';
  if (u < 0 || u >= 100) return `${(Math.abs(u) / 1000.0).toFixed(1)}s`;
  return String(u);
}

function specRatioText(spec) {
  if (spec.mRepose) return 'Repose';
  return [
    fmtRatioUnit(spec.mInhaleUnit || 0),
    fmtRatioUnit(spec.mRetainUnit || 0),
    fmtRatioUnit(spec.mExhaleUnit || 0),
    fmtRatioUnit(spec.mSustainUnit || 0)
  ].join(':');
}

function resolveCycleSpec(pattern, cycleIdx) {
  const vals = pattern.values && pattern.values.length ? pattern.values : [{ mInhaleUnit: 1, mExhaleUnit: 1, mSecPerUnit: 4000 }];
  if (!pattern.dynamicEnabled) return vals[0];
  const keys = pattern.keys || [0];
  if (vals.length > 1 && keys.length <= 1) {
    return vals[Math.min(Math.max(0, cycleIdx), vals.length - 1)];
  }
  // If Anulom Vilom alternating 3-step template (cycle 0 prep, then cycle 1/2 alternate)
  if (pattern.id === 'core-anulom' && cycleIdx > 0) {
    return cycleIdx % 2 === 1 ? vals[1] : vals[2];
  }
  let chosen = vals[0];
  for (let i = 0; i < keys.length && i < vals.length; i++) {
    if (cycleIdx >= keys[i]) chosen = vals[i];
    else break;
  }
  return chosen;
}

function buildTimeline(pattern, levelIdx = 0) {
  const steps = [];
  let cursor = 0;
  const prepMs = pattern.prepTimeMs ?? 3000;
  if (prepMs > 0) {
    const d = prepMs / 1000.0;
    steps.push({ id: steps.length, cycle: 0, phase: 'prepare', method: 'Nose', dur: d, start: cursor, end: cursor + d });
    cursor += d;
  }

  const targetSec = Math.max(10, pattern.duration || 420);
  const maxCycles = Math.max(1, pattern.numIterations || 20);
  const useCycles = pattern.durMode === 1;
  const incMs = pattern.incLevelMs || 500;

  let c = 0;
  while (c < 400) {
    if (useCycles && c >= maxCycles) break;
    if (!useCycles && c > 0 && cursor >= targetSec) break;

    const spec = resolveCycleSpec(pattern, c);
    const spu = Math.max(500, (spec.mSecPerUnit || 4000) + levelIdx * incMs);
    const methods = decodeMethods(spec.mMethodsBitSet || 17, spec.mChantsBitSet || 0);

    if (spec.mRepose) {
      const d = Math.max(2.0, spu / 1000.0);
      steps.push({ id: steps.length, cycle: c, phase: 'repose', method: 'Rest', dur: d, start: cursor, end: cursor + d });
      cursor += d;
    } else {
      let added = false;
      const pairs = [
        ['inhale', spec.mInhaleUnit || 0, methods.inhale],
        ['retain', spec.mRetainUnit || 0, 'Hold'],
        ['exhale', spec.mExhaleUnit || 0, methods.exhale],
        ['sustain', spec.mSustainUnit || 0, 'Hold']
      ];
      for (const [ph, u, m] of pairs) {
        const d = phaseDurSec(u, spu);
        if (d > 0.05) {
          added = true;
          steps.push({ id: steps.length, cycle: c, phase: ph, method: m, dur: d, start: cursor, end: cursor + d });
          cursor += d;
        }
      }
      if (!added) break;
    }
    c++;
  }
  return { steps, totalDuration: cursor, cycleCount: Math.max(1, c) };
}

function sanitizeTrngJSON(raw) {
  let s = raw.trim();
  s = s.replace(/([\{,])\s*([A-Za-z0-9_-]+)"\s*:/g, '$1"$2":');
  s = s.replace(/\}\s*\{/g, '},{');
  s = s.replace(/,\s*([\}\]])/g, '$1');
  return s;
}

function parseTrngText(rawText, fallbackName = 'Imported Training') {
  const j = JSON.parse(sanitizeTrngJSON(rawText));
  const dyn = j.dynamic || {};
  return {
    id: `custom-${Date.now()}`,
    name: j.name || fallbackName,
    category: 'Custom',
    durMode: j.dur_mode ?? 0,
    duration: j.duration ?? 420,
    numIterations: j.num_iterations ?? 20,
    prepTimeMs: j.dur_prep_time ?? 3000,
    numLevels: j.num_levels ?? 3,
    incLevelMs: (j.inc_level ?? 2) <= 20 ? (j.inc_level ?? 2) * 250 : j.inc_level,
    dynamicEnabled: Boolean(j.dynamic_enabled) || (dyn.mValues?.length > 1),
    keys: dyn.mKeys || [0],
    values: dyn.mValues || [{ mInhaleUnit: 1, mExhaleUnit: 1, mSecPerUnit: 4000 }],
    isBuiltIn: false
  };
}

// Audio Engine
class AudioEngine {
  constructor() {
    this.ctx = null;
    this.droneOsc = null;
    this.droneGain = null;
  }
  ensure() {
    if (!this.ctx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (Ctx) this.ctx = new Ctx();
    }
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
  }
  playChime(phase, method, profile) {
    if (profile === 'Silent') return;
    if (profile === 'Bells' || profile === 'Bells + Voice') {
      this.ensure();
      if (this.ctx) {
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        const panner = this.ctx.createStereoPanner ? this.ctx.createStereoPanner() : null;
        let f1 = 432, f2 = 432;
        if (phase === 'inhale') { f1 = 396; f2 = 528; }
        else if (phase === 'retain') { f1 = 639; f2 = 639; }
        else if (phase === 'exhale') { f1 = 417; f2 = 285; }
        else if (phase === 'sustain') { f1 = 256; f2 = 256; }
        else if (phase === 'repose') { f1 = 341; f2 = 341; }
        osc.type = 'sine';
        osc.frequency.setValueAtTime(f1, now);
        osc.frequency.linearRampToValueAtTime(f2, now + 0.45);
        gain.gain.setValueAtTime(0.001, now);
        gain.gain.linearRampToValueAtTime(0.22, now + 0.025);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.65);
        let pan = 0;
        if (method === 'Left Nostril') pan = -0.85;
        else if (method === 'Right Nostril') pan = 0.85;
        if (panner) {
          panner.pan.setValueAtTime(pan, now);
          osc.connect(gain).connect(panner).connect(this.ctx.destination);
        } else {
          osc.connect(gain).connect(this.ctx.destination);
        }
        osc.start(now);
        osc.stop(now + 0.7);
      }
    }
    if ((profile === 'Voice' || profile === 'Bells + Voice') && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const label = method.includes('Nostril') ? `${PHASE_META[phase].title} ${method}` : PHASE_META[phase].title;
      const u = new SpeechSynthesisUtterance(label);
      u.rate = 0.92;
      window.speechSynthesis.speak(u);
    }
  }
  syncDrone(enabled, volume) {
    if (enabled) {
      this.ensure();
      if (!this.ctx) return;
      if (!this.droneOsc) {
        this.droneOsc = this.ctx.createOscillator();
        this.droneGain = this.ctx.createGain();
        this.droneOsc.type = 'sine';
        this.droneOsc.frequency.value = 136.1;
        this.droneOsc.connect(this.droneGain).connect(this.ctx.destination);
        this.droneOsc.start();
      }
      this.droneGain.gain.value = volume * 0.14;
    } else if (this.droneOsc) {
      try { this.droneOsc.stop(); } catch {}
      this.droneOsc = null;
      this.droneGain = null;
    }
  }
}

const audio = new AudioEngine();
let wakeLock = null;

async function syncWakeLock(active) {
  if (!('wakeLock' in navigator)) return;
  try {
    if (active && !wakeLock) {
      wakeLock = await navigator.wakeLock.request('screen');
    } else if (!active && wakeLock) {
      await wakeLock.release();
      wakeLock = null;
    }
  } catch {}
}

// App State
const state = {
  tab: 'training',
  patterns: [...CORE_PRESETS],
  selectedId: CORE_PRESETS[4].id,
  levelIdx: 0,
  cueProfile: 'Bells',
  droneEnabled: false,
  droneVolume: 0.35,
  visualizer: 'orb',
  favorites: new Set(['core-clear-mind', 'core-478', 'core-anulom']),
  sessions: [],
  boltScores: [],
  checkIns: [],
  search: '',
  catFilter: 'All',

  // Playback
  isRunning: false,
  isPaused: false,
  elapsed: 0,
  lastTick: null,
  timerId: null,
  lastCueStepId: null
};

function loadSavedState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return;
    const saved = JSON.parse(raw);
    if (Array.isArray(saved.customPatterns)) {
      state.patterns = [...saved.customPatterns, ...state.patterns];
    }
    if (Array.isArray(saved.favorites)) state.favorites = new Set(saved.favorites);
    if (saved.selectedId) state.selectedId = saved.selectedId;
    if (typeof saved.levelIdx === 'number') state.levelIdx = saved.levelIdx;
    if (saved.cueProfile) state.cueProfile = saved.cueProfile;
    if (typeof saved.droneEnabled === 'boolean') state.droneEnabled = saved.droneEnabled;
    if (typeof saved.droneVolume === 'number') state.droneVolume = saved.droneVolume;
    if (saved.visualizer) state.visualizer = saved.visualizer;
    if (Array.isArray(saved.sessions)) state.sessions = saved.sessions;
    if (Array.isArray(saved.boltScores)) state.boltScores = saved.boltScores;
    if (Array.isArray(saved.checkIns)) state.checkIns = saved.checkIns;
  } catch {}
}

function saveState() {
  try {
    const customPatterns = state.patterns.filter(p => !p.isBuiltIn);
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
      customPatterns,
      favorites: [...state.favorites],
      selectedId: state.selectedId,
      levelIdx: state.levelIdx,
      cueProfile: state.cueProfile,
      droneEnabled: state.droneEnabled,
      droneVolume: state.droneVolume,
      visualizer: state.visualizer,
      sessions: state.sessions,
      boltScores: state.boltScores,
      checkIns: state.checkIns
    }));
  } catch {}
}

function activePattern() {
  return state.patterns.find(p => p.id === state.selectedId) || state.patterns[0];
}

function fmtClock(sec) {
  const s = Math.max(0, Math.ceil(sec));
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
}

function currentStepState() {
  const p = activePattern();
  const tl = buildTimeline(p, state.levelIdx);
  const t = Math.min(state.elapsed, tl.totalDuration);
  const step = tl.steps.find(s => t >= s.start && t < s.end) || tl.steps[tl.steps.length - 1];
  const prog = step.dur > 0 ? Math.min(1, Math.max(0, (t - step.start) / step.dur)) : 1;
  const rem = Math.max(0, step.end - t);
  return { p, tl, step, prog, rem };
}

function announce(text) {
  const el = document.getElementById('liveAnnouncer');
  if (el) el.textContent = text;
}

function startOrPause() {
  if (state.isRunning) {
    state.isRunning = false;
    state.isPaused = true;
    clearInterval(state.timerId);
    state.timerId = null;
    audio.syncDrone(false, state.droneVolume);
    syncWakeLock(false);
    render();
    return;
  }
  audio.ensure();
  state.isRunning = true;
  state.isPaused = false;
  state.lastTick = performance.now();
  audio.syncDrone(state.droneEnabled, state.droneVolume);
  syncWakeLock(true);

  const info = currentStepState();
  if (state.lastCueStepId !== info.step.id) {
    state.lastCueStepId = info.step.id;
    audio.playChime(info.step.phase, info.step.method, state.cueProfile);
    announce(`${PHASE_META[info.step.phase].title} ${info.step.method}`);
  }

  state.timerId = setInterval(() => {
    const now = performance.now();
    state.elapsed += (now - state.lastTick) / 1000;
    state.lastTick = now;
    const cur = currentStepState();
    if (state.elapsed >= cur.tl.totalDuration) {
      clearInterval(state.timerId);
      state.timerId = null;
      state.isRunning = false;
      state.isPaused = false;
      audio.syncDrone(false, state.droneVolume);
      syncWakeLock(false);
      state.sessions.unshift({
        id: String(Date.now()),
        name: cur.p.name,
        duration: Math.round(cur.tl.totalDuration),
        cycles: cur.tl.cycleCount,
        date: new Date().toISOString()
      });
      state.elapsed = 0;
      state.lastCueStepId = null;
      saveState();
      announce('Session complete');
      render();
      return;
    }
    if (state.lastCueStepId !== cur.step.id) {
      state.lastCueStepId = cur.step.id;
      audio.playChime(cur.step.phase, cur.step.method, state.cueProfile);
      announce(`${PHASE_META[cur.step.phase].title} ${cur.step.method}`);
    }
    if (state.tab === 'training') updateTrainingLive();
  }, 40);
  render();
}

function resetSession() {
  clearInterval(state.timerId);
  state.timerId = null;
  state.isRunning = false;
  state.isPaused = false;
  state.elapsed = 0;
  state.lastCueStepId = null;
  audio.syncDrone(false, state.droneVolume);
  syncWakeLock(false);
  render();
}

function updateTrainingLive() {
  const { p, tl, step, prog, rem } = currentStepState();
  const meta = PHASE_META[step.phase];
  document.documentElement.style.setProperty('--active-phase', meta.color);

  const phEl = document.getElementById('phaseLabel');
  const skEl = document.getElementById('phaseSanskrit');
  const cdEl = document.getElementById('phaseCountdown');
  const mtEl = document.getElementById('methodBadge');
  const barEl = document.getElementById('sessionProgress');
  const cycEl = document.getElementById('cycleText');
  const clkEl = document.getElementById('clockText');

  if (phEl) phEl.textContent = meta.title.toUpperCase();
  if (skEl) skEl.textContent = meta.sanskrit;
  if (cdEl) cdEl.textContent = rem.toFixed(1);
  if (mtEl) mtEl.textContent = step.method;
  if (barEl) barEl.value = Math.min(100, (state.elapsed / Math.max(1, tl.totalDuration)) * 100);
  if (cycEl) cycEl.textContent = `Cycle ${Math.min(tl.cycleCount, step.cycle + 1)} of ${tl.cycleCount}`;
  if (clkEl) clkEl.textContent = `${fmtClock(state.elapsed)} / ${fmtClock(tl.totalDuration)}`;

  const orbCore = document.getElementById('orbCore');
  const orbArc = document.getElementById('orbArc');
  if (orbCore && orbArc) {
    let scale = 0.65;
    if (step.phase === 'inhale') scale = 0.56 + 0.44 * prog;
    else if (step.phase === 'retain') scale = 1.0;
    else if (step.phase === 'exhale') scale = 1.0 - 0.44 * prog;
    else if (step.phase === 'sustain') scale = 0.56;
    orbCore.style.transform = `scale(${scale})`;
    const circ = 2 * Math.PI * 112;
    orbArc.setAttribute('stroke-dashoffset', String(circ * (1 - prog)));
  }

  document.querySelectorAll('.wave-fill').forEach(el => {
    el.style.width = el.dataset.phase === step.phase ? `${Math.round(prog * 100)}%` : '0%';
  });
}

function wireRangeFallback(container) {
  if (CSS.supports('accent-color', 'auto')) return;
  container.querySelectorAll('input[type="range"]').forEach(sl => {
    const sync = () => {
      const min = parseFloat(sl.min || '0');
      const max = parseFloat(sl.max || '100');
      const pct = ((parseFloat(sl.value) - min) / Math.max(1e-5, max - min)) * 100;
      sl.style.setProperty('--progress', `${pct}%`);
    };
    sync();
    sl.addEventListener('input', sync);
  });
}

function render() {
  document.querySelectorAll('.tab-item').forEach(btn => {
    btn.setAttribute('aria-selected', String(btn.dataset.tab === state.tab));
  });
  const titleMap = { training: 'PranaFlow', control: 'Control', dynamic: 'Dynamic', library: 'Library', log: 'Log & Health' };
  document.getElementById('pageTitle').textContent = titleMap[state.tab];

  const main = document.getElementById('mainContent');
  if (state.tab === 'training') renderTraining(main);
  else if (state.tab === 'control') renderControl(main);
  else if (state.tab === 'dynamic') renderDynamic(main);
  else if (state.tab === 'library') renderLibrary(main);
  else renderLog(main);

  wireRangeFallback(main);
}

function renderTraining(main) {
  const { p, tl, step, prog, rem } = currentStepState();
  const meta = PHASE_META[step.phase];
  document.documentElement.style.setProperty('--active-phase', meta.color);
  const circ = 2 * Math.PI * 112;

  const spec = resolveCycleSpec(p, step.cycle);
  const spu = Math.max(500, (spec.mSecPerUnit || 4000) + state.levelIdx * (p.incLevelMs || 500));
  const waveItems = [
    ['inhale', phaseDurSec(spec.mInhaleUnit || 0, spu), 115],
    ['retain', phaseDurSec(spec.mRetainUnit || 0, spu), 115],
    ['exhale', phaseDurSec(spec.mExhaleUnit || 0, spu), 72],
    ['sustain', phaseDurSec(spec.mSustainUnit || 0, spu), 42]
  ].filter(x => x[1] > 0.05);
  const totW = Math.max(0.1, waveItems.reduce((a, b) => a + b[1], 0));

  main.innerHTML = `
    <div style="display:flex; gap:8px; justify-content:space-between; align-items:center;">
      <label class="visually-hidden" for="quickPatternSelect">Choose pattern</label>
      <select id="quickPatternSelect" style="flex:1; min-width:0;" ${state.isRunning ? 'disabled' : ''}>
        ${state.patterns.map(x => `<option value="${x.id}" ${x.id === p.id ? 'selected' : ''}>${x.name} (${specRatioText(x.values[0])})</option>`).join('')}
      </select>
      <label class="visually-hidden" for="levelSelect">Complexity level</label>
      <select id="levelSelect" ${state.isRunning ? 'disabled' : ''}>
        <option value="0" ${state.levelIdx === 0 ? 'selected' : ''}>Beginner</option>
        <option value="1" ${state.levelIdx === 1 ? 'selected' : ''}>Interm.</option>
        <option value="2" ${state.levelIdx === 2 ? 'selected' : ''}>Advanced</option>
        <option value="3" ${state.levelIdx === 3 ? 'selected' : ''}>Guru</option>
      </select>
    </div>

    <div class="training-stage">
      ${state.visualizer === 'orb' ? `
        <div class="orb-wrap">
          <svg class="orb-svg" aria-hidden="true" viewBox="0 0 248 248">
            <circle cx="124" cy="124" r="112" fill="none" stroke="var(--border)" stroke-width="10"/>
            <circle id="orbArc" cx="124" cy="124" r="112" fill="none" stroke="var(--active-phase)" stroke-width="10" stroke-linecap="round" stroke-dasharray="${circ}" stroke-dashoffset="${circ * (1 - prog)}"/>
          </svg>
          <div id="orbCore" class="orb-core">
            <div id="phaseLabel" class="phase-heading">${meta.title.toUpperCase()}</div>
            <div id="phaseSanskrit" class="phase-sanskrit">${meta.sanskrit}</div>
            <div id="phaseCountdown" class="phase-countdown">${rem.toFixed(1)}</div>
          </div>
        </div>
      ` : `
        <div class="card wave-box">
          <div style="text-align:center;">
            <div id="phaseLabel" class="phase-heading" style="color:var(--active-phase)">${meta.title.toUpperCase()}</div>
            <div id="phaseSanskrit" class="phase-sanskrit">${meta.sanskrit}</div>
            <div id="phaseCountdown" class="phase-countdown">${rem.toFixed(1)}s</div>
          </div>
          <div class="wave-bars">
            ${waveItems.map(([ph, sec, h]) => `
              <div class="wave-col" style="width:${(sec / totW) * 100}%">
                <div class="wave-track" style="height:${h}px; background: color-mix(in srgb, ${PHASE_META[ph].color} 18%, transparent);">
                  <div class="wave-fill" data-phase="${ph}" style="width:${ph === step.phase ? Math.round(prog * 100) : 0}%; background:${PHASE_META[ph].color}"></div>
                </div>
                <span class="muted" style="font-size:0.72rem;">${PHASE_META[ph].short} ${sec.toFixed(0)}s</span>
              </div>
            `).join('')}
          </div>
        </div>
      `}

      <div class="pill-btn" style="pointer-events:none;">
        <span style="width:9px; height:9px; border-radius:50%; background:var(--active-phase);"></span>
        <span id="methodBadge">${step.method}</span>
      </div>
    </div>

    <div class="progress-wrap">
      <progress id="sessionProgress" class="session-progress" max="100" value="${(state.elapsed / Math.max(1, tl.totalDuration)) * 100}"></progress>
      <div style="display:flex; justify-content:space-between;" class="muted tabular-nums">
        <span id="cycleText">Cycle ${Math.min(tl.cycleCount, step.cycle + 1)} of ${tl.cycleCount}</span>
        <span id="clockText">${fmtClock(state.elapsed)} / ${fmtClock(tl.totalDuration)}</span>
      </div>
    </div>

    <div class="transport-row">
      <button id="resetBtn" type="button" class="transport-sub" aria-label="Reset session">↺</button>
      <button id="playBtn" type="button" class="play-fab" aria-label="${state.isRunning ? 'Pause session' : 'Start session'}">
        ${state.isRunning ? '❚❚' : '▶'}
      </button>
      <button id="skipBtn" type="button" class="transport-sub" aria-label="Skip phase">⏭</button>
    </div>

    <div style="display:flex; justify-content:center; gap:8px; flex-wrap:wrap;">
      <button id="openCuesBtn" type="button" class="pill-btn">Cues: ${state.cueProfile}</button>
      <button id="droneBtn" type="button" class="pill-btn" aria-pressed="${state.droneEnabled}">Drone ${state.droneEnabled ? 'On' : 'Off'}</button>
      <button id="visBtn" type="button" class="pill-btn">${state.visualizer === 'orb' ? 'Orb' : 'Wave'}</button>
    </div>
  `;

  document.getElementById('quickPatternSelect').onchange = e => { state.selectedId = e.target.value; saveState(); resetSession(); };
  document.getElementById('levelSelect').onchange = e => { state.levelIdx = parseInt(e.target.value, 10); saveState(); resetSession(); };
  document.getElementById('playBtn').onclick = startOrPause;
  document.getElementById('resetBtn').onclick = resetSession;
  document.getElementById('skipBtn').onclick = () => {
    const cur = currentStepState();
    const idx = cur.tl.steps.findIndex(s => s.id === cur.step.id);
    if (idx >= 0 && idx + 1 < cur.tl.steps.length) {
      state.elapsed = cur.tl.steps[idx + 1].start + 0.01;
      state.lastCueStepId = null;
      render();
    }
  };
  document.getElementById('droneBtn').onclick = () => {
    state.droneEnabled = !state.droneEnabled;
    saveState();
    if (state.isRunning) audio.syncDrone(state.droneEnabled, state.droneVolume);
    render();
  };
  document.getElementById('visBtn').onclick = () => {
    state.visualizer = state.visualizer === 'orb' ? 'wave' : 'orb';
    saveState();
    render();
  };
  document.getElementById('openCuesBtn').onclick = openCueDialog;
  updateTrainingLive();
}

function renderControl(main) {
  const p = activePattern();
  const spec = p.values[0];
  const spu = spec.mSecPerUnit || 4000;
  const cycSec = phaseDurSec(spec.mInhaleUnit || 0, spu) + phaseDurSec(spec.mRetainUnit || 0, spu) + phaseDurSec(spec.mExhaleUnit || 0, spu) + phaseDurSec(spec.mSustainUnit || 0, spu);
  const methods = decodeMethods(spec.mMethodsBitSet || 17, spec.mChantsBitSet || 0);

  main.innerHTML = `
    <div class="card" style="display:flex; justify-content:space-between; align-items:center; gap:8px;">
      <div>
        <strong>${p.name}</strong>
        <div class="muted">${cycSec.toFixed(1)}s/cycle • ${cycSec > 0 ? (60 / cycSec).toFixed(1) : '0'} breaths/min</div>
      </div>
      <button id="dupPatternBtn" type="button" class="secondary-btn">Duplicate</button>
    </div>

    <div class="card">
      ${[
        ['Inhale', 'mInhaleUnit'],
        ['Retain', 'mRetainUnit'],
        ['Exhale', 'mExhaleUnit'],
        ['Sustain', 'mSustainUnit']
      ].map(([lbl, key]) => {
        const val = spec[key] || 0;
        const isFixed = val < 0 || val >= 100;
        const displayVal = isFixed ? `${(Math.abs(val) / 1000).toFixed(1)}s fixed` : `${val}u (${((val * spu) / 1000).toFixed(1)}s)`;
        return `
          <div class="field-row">
            <div class="field-head">
              <label for="ctrl-${key}">${lbl}</label>
              <span class="tabular-nums muted">${displayVal}</span>
            </div>
            <input id="ctrl-${key}" type="range" min="0" max="20" step="1" value="${isFixed ? Math.round(Math.abs(val) / 1000) : val}" data-key="${key}" class="ctrl-unit" />
          </div>
        `;
      }).join('')}

      <div class="field-row">
        <div class="field-head">
          <label for="ctrl-spu">Seconds per Unit</label>
          <span class="tabular-nums muted">${(spu / 1000).toFixed(1)}s</span>
        </div>
        <input id="ctrl-spu" type="range" min="0.5" max="15" step="0.5" value="${spu / 1000}" />
      </div>
    </div>

    <div class="card">
      <div class="field-row">
        <label for="ctrl-durmode">Session Mode</label>
        <select id="ctrl-durmode">
          <option value="0" ${p.durMode === 0 ? 'selected' : ''}>By Duration (minutes)</option>
          <option value="1" ${p.durMode === 1 ? 'selected' : ''}>By Cycles</option>
        </select>
      </div>
      <div class="field-row">
        <div class="field-head">
          <label for="ctrl-length">${p.durMode === 0 ? 'Minutes' : 'Cycles'}</label>
          <span class="tabular-nums">${p.durMode === 0 ? Math.max(1, Math.round((p.duration || 420) / 60)) + ' min' : (p.numIterations || 20) + ' cyc'}</span>
        </div>
        <input id="ctrl-length" type="range" min="1" max="${p.durMode === 0 ? 60 : 100}" step="1" value="${p.durMode === 0 ? Math.max(1, Math.round((p.duration || 420) / 60)) : (p.numIterations || 20)}" />
      </div>
      <div class="field-row">
        <label for="ctrl-inmeth">Inhale Method</label>
        <select id="ctrl-inmeth">
          ${['Nose', 'Left Nostril', 'Right Nostril', 'Mouth', 'Rolled Tongue', 'Clenched Teeth'].map(m => `<option ${methods.inhale === m ? 'selected' : ''}>${m}</option>`).join('')}
        </select>
      </div>
      <div class="field-row">
        <label for="ctrl-exmeth">Exhale Method</label>
        <select id="ctrl-exmeth">
          ${['Nose', 'Left Nostril', 'Right Nostril', 'Mouth', 'Humming'].map(m => `<option ${methods.exhale === m ? 'selected' : ''}>${m}</option>`).join('')}
        </select>
      </div>
    </div>

    <button id="exportTrngBtn" type="button" class="secondary-btn" style="width:100%;">Download .trng File</button>
  `;

  main.querySelectorAll('.ctrl-unit').forEach(sl => {
    sl.oninput = e => {
      p.values[0][e.target.dataset.key] = parseInt(e.target.value, 10);
      saveState();
      render();
    };
  });
  document.getElementById('ctrl-spu').oninput = e => {
    p.values[0].mSecPerUnit = Math.round(parseFloat(e.target.value) * 1000);
    saveState();
    render();
  };
  document.getElementById('ctrl-durmode').onchange = e => {
    p.durMode = parseInt(e.target.value, 10);
    saveState();
    render();
  };
  document.getElementById('ctrl-length').oninput = e => {
    const v = parseInt(e.target.value, 10);
    if (p.durMode === 0) p.duration = v * 60;
    else p.numIterations = v;
    saveState();
    render();
  };
  const updateMethod = () => {
    const enc = encodeMethods(document.getElementById('ctrl-inmeth').value, document.getElementById('ctrl-exmeth').value);
    p.values[0].mMethodsBitSet = enc.mMethodsBitSet;
    p.values[0].mChantsBitSet = enc.mChantsBitSet;
    saveState();
  };
  document.getElementById('ctrl-inmeth').onchange = updateMethod;
  document.getElementById('ctrl-exmeth').onchange = updateMethod;
  document.getElementById('dupPatternBtn').onclick = () => {
    const copy = JSON.parse(JSON.stringify(p));
    copy.id = `custom-${Date.now()}`;
    copy.name = `${p.name} Custom`;
    copy.category = 'Custom';
    copy.isBuiltIn = false;
    state.patterns.unshift(copy);
    state.selectedId = copy.id;
    saveState();
    render();
  };
  document.getElementById('exportTrngBtn').onclick = () => {
    const payload = JSON.stringify({
      ENTRY: 'TRAINING',
      name: p.name,
      dur_mode: p.durMode,
      duration: p.duration,
      num_iterations: p.numIterations,
      dur_prep_time: p.prepTimeMs,
      dynamic_enabled: p.dynamicEnabled ? 1 : 0,
      dynamic: { mValues: p.values, mKeys: p.keys }
    }, null, 2);
    const blob = new Blob([payload], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `${p.name.replace(/\s+/g, '_')}.trng`;
    a.click();
  };
}

function renderDynamic(main) {
  const p = activePattern();
  main.innerHTML = `
    <div class="card" style="display:flex; justify-content:space-between; align-items:center;">
      <div>
        <strong>Dynamic Progression</strong>
        <div class="muted">${p.name}</div>
      </div>
      <label style="display:flex; align-items:center; gap:8px; cursor:pointer;">
        <input id="dynEnable" type="checkbox" ${p.dynamicEnabled ? 'checked' : ''} />
        <span>Enabled</span>
      </label>
    </div>

    <div class="card">
      <div class="muted" style="margin-bottom:8px;">Cycle-by-Cycle Phase Durations (sec)</div>
      <canvas id="dynChart" width="440" height="190" style="width:100%; height:auto;"></canvas>
    </div>

    <div class="card" style="display:flex; flex-direction:column; gap:10px;">
      <strong>Quick Retention Ramp Builder</strong>
      <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px;">
        <label style="display:flex; flex-direction:column; gap:4px;">
          <span class="muted">Start Retain (u)</span>
          <input id="rampStart" type="number" min="0" max="20" value="2" />
        </label>
        <label style="display:flex; flex-direction:column; gap:4px;">
          <span class="muted">End Retain (u)</span>
          <input id="rampEnd" type="number" min="0" max="20" value="6" />
        </label>
      </div>
      <button id="applyRampBtn" type="button" class="primary-btn" style="border-radius:12px;">Apply 10-Cycle Ramp</button>
    </div>
  `;

  document.getElementById('dynEnable').onchange = e => {
    p.dynamicEnabled = e.target.checked;
    saveState();
    render();
  };
  document.getElementById('applyRampBtn').onclick = () => {
    const r0 = parseInt(document.getElementById('rampStart').value || '2', 10);
    const r1 = parseInt(document.getElementById('rampEnd').value || '6', 10);
    const base = p.values[0];
    p.dynamicEnabled = true;
    p.keys = [];
    p.values = [];
    for (let i = 0; i < 10; i++) {
      p.keys.push(i);
      const copy = { ...base };
      copy.mRetainUnit = Math.round(r0 + ((r1 - r0) * i) / 9);
      p.values.push(copy);
    }
    saveState();
    render();
  };

  drawDynamicChart(p);
}

function drawDynamicChart(p) {
  const c = document.getElementById('dynChart');
  if (!c) return;
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, c.width, c.height);
  const count = 12;
  const barW = (c.width - 24) / count;
  const cs = getComputedStyle(document.documentElement);
  const colors = {
    inh: cs.getPropertyValue('--phase-inhale').trim() || '#33ccd1',
    ret: cs.getPropertyValue('--phase-retain').trim() || '#f5b847',
    exh: cs.getPropertyValue('--phase-exhale').trim() || '#7375f5',
    sus: cs.getPropertyValue('--phase-sustain').trim() || '#d161ad',
    rep: cs.getPropertyValue('--phase-repose').trim() || '#4dcc8c',
    muted: cs.getPropertyValue('--muted').trim() || '#94a3b8'
  };

  const cols = [];
  let maxS = 5;
  for (let i = 0; i < count; i++) {
    const spec = resolveCycleSpec(p, i);
    const spu = spec.mSecPerUnit || 4000;
    const segs = spec.mRepose
      ? [[Math.max(2, spu / 1000), colors.rep]]
      : [
          [phaseDurSec(spec.mInhaleUnit || 0, spu), colors.inh],
          [phaseDurSec(spec.mRetainUnit || 0, spu), colors.ret],
          [phaseDurSec(spec.mExhaleUnit || 0, spu), colors.exh],
          [phaseDurSec(spec.mSustainUnit || 0, spu), colors.sus]
        ];
    const sum = segs.reduce((a, b) => a + b[0], 0);
    if (sum > maxS) maxS = sum;
    cols.push(segs);
  }

  cols.forEach((segs, i) => {
    let y = c.height - 20;
    for (const [sec, col] of segs) {
      if (sec <= 0) continue;
      const h = (sec / maxS) * (c.height - 34);
      ctx.fillStyle = col;
      ctx.fillRect(12 + i * barW + 3, y - h, Math.max(6, barW - 6), h);
      y -= h;
    }
    ctx.fillStyle = colors.muted;
    ctx.font = '11px sans-serif';
    ctx.fillText(String(i + 1), 12 + i * barW + 6, c.height - 5);
  });
}

function renderLibrary(main) {
  const cats = ['All', 'Favorites', 'Essentials', 'Pranayama', 'Modern', 'Wiki Presets', 'Custom'];
  const filtered = state.patterns.filter(p => {
    if (state.catFilter === 'Favorites' && !state.favorites.has(p.id)) return false;
    else if (state.catFilter !== 'All' && state.catFilter !== 'Favorites' && p.category !== state.catFilter) return false;
    if (state.search && !p.name.toLowerCase().includes(state.search.toLowerCase())) return false;
    return true;
  });

  const topList = filtered.filter(p => !p.id.startsWith('wiki-trng-'));
  const bottomWiki = filtered.filter(p => p.id.startsWith('wiki-trng-'));

  const rowHTML = p => {
    const spec = p.values[0];
    const isFav = state.favorites.has(p.id);
    return `
      <div class="pattern-item ${p.id === state.selectedId ? 'is-selected' : ''}">
        <button type="button" class="pattern-pick" data-pick="${p.id}">
          <div style="font-weight:600; display:flex; align-items:center; gap:6px;">
            <span>${p.name}</span>
            ${p.dynamicEnabled ? '<span class="badge-dyn">DYN</span>' : ''}
          </div>
          <div class="muted">${p.category} • ${specRatioText(spec)} • ${((spec.mSecPerUnit || 4000) / 1000).toFixed(1)}s/u</div>
        </button>
        <button type="button" class="pill-btn" data-fav="${p.id}" aria-label="${isFav ? 'Remove favorite' : 'Add favorite'}" aria-pressed="${isFav}">
          ${isFav ? '★' : '☆'}
        </button>
      </div>
    `;
  };

  main.innerHTML = `
    <div class="card" style="display:flex; flex-direction:column; gap:8px;">
      <label for="trngFileInput"><strong>Import local .trng file</strong></label>
      <input id="trngFileInput" type="file" accept=".trng,.json,.txt" />
    </div>

    <div>
      <label class="visually-hidden" for="libSearchInput">Search trainings</label>
      <input id="libSearchInput" type="search" placeholder="Search 69 trainings..." value="${state.search}" style="width:100%;" />
    </div>

    <div class="chips-row">
      ${cats.map(c => `<button type="button" class="chip-btn" data-cat="${c}" aria-pressed="${state.catFilter === c}">${c}</button>`).join('')}
    </div>

    ${topList.length ? `<div style="display:flex; flex-direction:column; gap:8px;">${topList.map(rowHTML).join('')}</div>` : ''}

    ${bottomWiki.length ? `
      <div style="margin-top:8px; display:flex; flex-direction:column; gap:8px;">
        <div class="muted" style="font-weight:700; text-transform:uppercase; letter-spacing:0.06em;">All Wiki Presets (Offline • ${bottomWiki.length})</div>
        ${bottomWiki.map(rowHTML).join('')}
      </div>
    ` : ''}
  `;

  document.getElementById('libSearchInput').oninput = e => { state.search = e.target.value; render(); };
  main.querySelectorAll('[data-cat]').forEach(b => b.onclick = () => { state.catFilter = b.dataset.cat; render(); });
  main.querySelectorAll('[data-pick]').forEach(b => b.onclick = () => {
    state.selectedId = b.dataset.pick;
    saveState();
    state.tab = 'training';
    resetSession();
  });
  main.querySelectorAll('[data-fav]').forEach(b => b.onclick = () => {
    const id = b.dataset.fav;
    if (state.favorites.has(id)) state.favorites.delete(id);
    else state.favorites.add(id);
    saveState();
    render();
  });
  document.getElementById('trngFileInput').onchange = async e => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const pat = parseTrngText(text, file.name.replace(/\.trng$/i, '').replace(/_/g, ' '));
      state.patterns.unshift(pat);
      state.selectedId = pat.id;
      saveState();
      state.tab = 'training';
      resetSession();
    } catch (err) {
      alert('Could not parse .trng file: ' + err.message);
    }
  };
}

function renderLog(main) {
  const totalMin = Math.round(state.sessions.reduce((a, b) => a + b.duration, 0) / 60);
  const latestBolt = state.boltScores[0];

  main.innerHTML = `
    <div class="kpi-grid">
      <div class="card">
        <div class="muted">Total Practice</div>
        <div style="font-size:1.35rem; font-weight:700;" class="tabular-nums">${totalMin} min</div>
      </div>
      <div class="card">
        <div class="muted">Sessions</div>
        <div style="font-size:1.35rem; font-weight:700;" class="tabular-nums">${state.sessions.length}</div>
      </div>
      <div class="card">
        <div class="muted">Latest BOLT</div>
        <div style="font-size:1.35rem; font-weight:700;" class="tabular-nums">${latestBolt ? latestBolt.seconds.toFixed(1) + 's' : '--'}</div>
      </div>
      <div class="card" style="display:flex; align-items:center; justify-content:center;">
        <button id="openBoltBtn" type="button" class="primary-btn" style="width:100%; border-radius:12px;">Run BOLT Test</button>
      </div>
    </div>

    <div class="card" style="display:flex; flex-direction:column; gap:8px;">
      <strong>Session History</strong>
      ${state.sessions.length === 0
        ? '<p class="muted" style="margin:0;">Complete a session to record your log.</p>'
        : state.sessions.slice(0, 20).map(s => `
          <div style="display:flex; justify-content:space-between; border-bottom:1px solid var(--border); padding:6px 0;">
            <div>
              <div style="font-weight:600;">${s.name}</div>
              <div class="muted">${new Date(s.date).toLocaleString()}</div>
            </div>
            <div class="tabular-nums" style="text-align:right;">
              <div>${fmtClock(s.duration)}</div>
              <div class="muted">${s.cycles} cyc</div>
            </div>
          </div>
        `).join('')}
    </div>

    <div class="card" style="display:flex; gap:8px;">
      <button id="exportBackupBtn" type="button" class="secondary-btn" style="flex:1;">Export Backup</button>
      <label class="secondary-btn" style="flex:1; text-align:center;">
        Restore Backup
        <input id="importBackupInput" type="file" accept=".json" class="visually-hidden" />
      </label>
    </div>
  `;

  document.getElementById('openBoltBtn').onclick = openBoltDialog;
  document.getElementById('exportBackupBtn').onclick = () => {
    const data = localStorage.getItem(STORAGE_KEY) || '{}';
    const blob = new Blob([data], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `pranaflow-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
  };
  document.getElementById('importBackupInput').onchange = async e => {
    const f = e.target.files?.[0];
    if (!f) return;
    try {
      localStorage.setItem(STORAGE_KEY, await f.text());
      loadSavedState();
      render();
    } catch {}
  };
}

// Dialog Helpers
function openGuideDialog() {
  const p = activePattern();
  const body = document.getElementById('guideBody');
  document.getElementById('guideTitle').textContent = p.name;
  body.innerHTML = `
    <div style="display:flex; flex-direction:column; gap:12px; font-size:0.9rem;">
      ${p.effects?.length ? `<div><strong>Effects</strong><ul style="margin:4px 0 0; padding-left:18px;">${p.effects.map(x => `<li>${x}</li>`).join('')}</ul></div>` : ''}
      ${p.instructions?.length ? `<div><strong>Training Process</strong><ol style="margin:4px 0 0; padding-left:18px;">${p.instructions.map(x => `<li>${x}</li>`).join('')}</ol></div>` : ''}
      ${p.origin ? `<div><strong>Origin</strong><p class="muted" style="margin:4px 0 0;">${p.origin}</p></div>` : ''}
      ${p.wikiURL ? `<a href="${p.wikiURL}" target="_blank" rel="noopener noreferrer" class="secondary-btn" style="text-decoration:none;">Open Wiki Page</a>` : ''}
    </div>
  `;
  document.getElementById('guideDialog').showModal();
}

function openCueDialog() {
  const body = document.getElementById('cueBody');
  body.innerHTML = `
    <div style="display:flex; flex-direction:column; gap:10px;">
      <div class="field-row">
        <label for="dlgCueProfile">Pacing Cue Profile</label>
        <select id="dlgCueProfile">
          ${['Bells', 'Bells + Voice', 'Voice', 'Silent'].map(c => `<option ${state.cueProfile === c ? 'selected' : ''}>${c}</option>`).join('')}
        </select>
      </div>
      <div class="field-row">
        <div class="field-head">
          <label for="dlgDroneVol">Ambient Drone Volume (136.1 Hz)</label>
          <span>${Math.round(state.droneVolume * 100)}%</span>
        </div>
        <input id="dlgDroneVol" type="range" min="0.05" max="1" step="0.05" value="${state.droneVolume}" />
      </div>
    </div>
  `;
  document.getElementById('dlgCueProfile').onchange = e => { state.cueProfile = e.target.value; saveState(); render(); };
  document.getElementById('dlgDroneVol').oninput = e => {
    state.droneVolume = parseFloat(e.target.value);
    saveState();
    if (state.isRunning) audio.syncDrone(state.droneEnabled, state.droneVolume);
  };
  document.getElementById('cueDialog').showModal();
}

function openBoltDialog() {
  let running = false, t0 = 0, tid = null, elapsed = 0;
  const body = document.getElementById('boltBody');
  body.innerHTML = `
    <div style="display:flex; flex-direction:column; gap:12px; text-align:center;">
      <p class="muted" style="margin:0;">Exhale gently, pinch nose, and stop at the FIRST natural urge to breathe.</p>
      <div id="boltNum" style="font-size:2.8rem; font-weight:700;" class="tabular-nums">0.0s</div>
      <button id="boltToggle" type="button" class="primary-btn" style="border-radius:12px;">Start BOLT Timer</button>
    </div>
  `;
  const dlg = document.getElementById('boltDialog');
  document.getElementById('boltToggle').onclick = () => {
    if (!running) {
      running = true;
      t0 = performance.now();
      document.getElementById('boltToggle').textContent = 'Stop at First Urge';
      tid = setInterval(() => {
        elapsed = (performance.now() - t0) / 1000;
        document.getElementById('boltNum').textContent = `${elapsed.toFixed(1)}s`;
      }, 100);
    } else {
      clearInterval(tid);
      running = false;
      if (elapsed > 0.5) {
        state.boltScores.unshift({ seconds: elapsed, date: new Date().toISOString() });
        saveState();
      }
      dlg.close();
      render();
    }
  };
  dlg.addEventListener('close', () => clearInterval(tid), { once: true });
  dlg.showModal();
}

// Light dismiss fallback for Safari where dialog[closedby] is absent
if (!('closedBy' in HTMLDialogElement.prototype)) {
  const outside = (e, d) => {
    const r = d.getBoundingClientRect();
    return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
  };
  for (const dialog of document.querySelectorAll('dialog[closedby="any"]')) {
    let pressedOutside = false;
    dialog.addEventListener('pointerdown', e => { pressedOutside = outside(e, dialog); });
    dialog.addEventListener('pointerup', e => { if (pressedOutside && outside(e, dialog)) dialog.close(); });
  }
}

document.querySelectorAll('.tab-item').forEach(btn => {
  btn.onclick = () => { state.tab = btn.dataset.tab; render(); };
});
document.getElementById('openGuideBtn').onclick = openGuideDialog;
document.getElementById('installHelpBtn').onclick = () => document.getElementById('installDialog').showModal();

if (!window.matchMedia('(display-mode: standalone)').matches && !window.navigator.standalone) {
  document.getElementById('installHelpBtn').hidden = false;
}

window.addEventListener('themechange', () => {
  if (state.tab === 'dynamic') drawDynamicChart(activePattern());
});

async function init() {
  loadSavedState();
  try {
    const res = await fetch('./presets.json');
    if (res.ok) {
      const wikiList = await res.json();
      const existing = new Set(state.patterns.map(p => p.id));
      for (const w of wikiList) {
        if (!existing.has(w.id)) state.patterns.push(w);
      }
    }
  } catch {}
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  }
  render();
}

init();
