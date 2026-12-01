// PranaFlow Offline PWA — PranaCore Engine + Loud Harmonic Bells + iOS Speech Unlock + Lung Tests

const STORAGE_KEY = 'pranaflow_pwa_state_v1';

const PHASE_META = {
  prepare: { title: 'Prepare', sanskrit: 'Sthiti', color: 'var(--phase-prepare)', short: 'PRP' },
  inhale:  { title: 'Inhale',  sanskrit: 'Puraka', color: 'var(--phase-inhale)',  short: 'IN' },
  retain:  { title: 'Retain',  sanskrit: 'Antara Kumbhaka', color: 'var(--phase-retain)', short: 'RET' },
  exhale:  { title: 'Exhale',  sanskrit: 'Rechaka', color: 'var(--phase-exhale)', short: 'EX' },
  sustain: { title: 'Sustain', sanskrit: 'Bahya Kumbhaka', color: 'var(--phase-sustain)', short: 'SUS' },
  repose:  { title: 'Repose',  sanskrit: 'Vishrama', color: 'var(--phase-repose)', short: 'RST' }
};

const LUNG_TESTS = {
  shtange: {
    id: 'shtange',
    title: 'Shtange Test (Inhale Hold)',
    instructions: 'Sit quietly 3 minutes. Take two normal breaths, then inhale ~85–90% full, pinch your nose, and start the timer. Stop when you must breathe out.',
    assess: (s) => {
      if (s < 30) return 'Below 30s — Low breath-hold reserve; start with Beginner levels.';
      if (s < 50) return '30–49s — Normal healthy range.';
      return '50s+ — Strong pulmonary & CO2 tolerance.';
    }
  },
  genchi: {
    id: 'genchi',
    title: 'Genchi Test (Exhale Hold)',
    instructions: 'Breathe calmly, make a normal unforced exhalation (do not empty violently), pinch nose, and start. Stop at strong urge to inhale.',
    assess: (s) => {
      if (s < 20) return 'Below 20s — Low hypoxic tolerance.';
      if (s < 35) return '20–34s — Normal healthy range.';
      return '35s+ — High respiratory endurance.';
    }
  },
  bolt: {
    id: 'bolt',
    title: 'Buteyko / BOLT (Control Pause)',
    instructions: 'Exhale gently through nose, pinch nose, and start. Stop immediately at the FIRST subtle urge to breathe or diaphragm twitch (do NOT force).',
    assess: (s) => {
      if (s < 15) return 'Below 15s — Fast breathing baseline; practice Coherent & Relax.';
      if (s < 25) return '15–25s — Average baseline.';
      if (s < 40) return '25–40s — Strong breathing efficiency.';
      return '40s+ — Optimal breath control.';
    }
  }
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

// Audio Engine with High-Presence Harmonic Bells & iOS Safari Speech Unlock
class AudioEngine {
  constructor() {
    this.ctx = null;
    this.compressor = null;
    this.bellBus = null;
    this.droneOsc = null;
    this.droneGain = null;
    this.cachedVoice = null;
    this.speechUnlocked = false;

    if ('speechSynthesis' in window) {
      const pickVoice = () => {
        const voices = window.speechSynthesis.getVoices() || [];
        this.cachedVoice =
          voices.find(v => v.lang.startsWith('en') && v.localService) ||
          voices.find(v => v.lang.startsWith('en')) ||
          voices[0] ||
          null;
      };
      pickVoice();
      window.speechSynthesis.addEventListener?.('voiceschanged', pickVoice);
    }
  }

  ensure() {
    if (!this.ctx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (Ctx) {
        this.ctx = new Ctx();
        this.compressor = this.ctx.createDynamicsCompressor();
        this.compressor.threshold.value = -14;
        this.compressor.ratio.value = 4;
        this.bellBus = this.ctx.createGain();
        this.bellBus.gain.value = 0.9;
        this.bellBus.connect(this.compressor).connect(this.ctx.destination);
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  unlockFromGesture() {
    this.ensure();
    // Play a 1-sample silent buffer to unlock iOS Web Audio immediately on tap
    if (this.ctx) {
      try {
        const buf = this.ctx.createBuffer(1, 1, 22050);
        const src = this.ctx.createBufferSource();
        src.buffer = buf;
        src.connect(this.ctx.destination);
        src.start(0);
      } catch {}
    }
    // Unlock iOS Safari speechSynthesis synchronously inside the click gesture
    if (!this.speechUnlocked && 'speechSynthesis' in window) {
      try {
        const u = new SpeechSynthesisUtterance(' ');
        u.volume = 0;
        u.rate = 2;
        window.speechSynthesis.speak(u);
        this.speechUnlocked = true;
      } catch {}
    }
  }

  playBellTone(phase, method, bellVolume) {
    this.ensure();
    if (!this.ctx || !this.bellBus) return;
    this.bellBus.gain.value = Math.max(0.05, Math.min(1.0, bellVolume));

    const now = this.ctx.currentTime;
    // Higher presence frequencies (528–1188 Hz) so iPhone speakers project clearly
    const freqMap = {
      prepare: [528, 528],
      inhale:  [528, 792],
      retain:  [880, 880],
      exhale:  [660, 440],
      sustain: [396, 396],
      repose:  [495, 495]
    };
    const [f1, f2] = freqMap[phase] || [528, 528];

    const masterGain = this.ctx.createGain();
    masterGain.gain.setValueAtTime(0.001, now);
    masterGain.gain.linearRampToValueAtTime(0.85, now + 0.015);
    masterGain.gain.exponentialRampToValueAtTime(0.0008, now + 0.85);

    let pan = 0;
    if (method === 'Left Nostril') pan = -0.85;
    else if (method === 'Right Nostril') pan = 0.85;

    const panner = this.ctx.createStereoPanner ? this.ctx.createStereoPanner() : null;
    if (panner) {
      panner.pan.setValueAtTime(pan, now);
      masterGain.connect(panner).connect(this.bellBus);
    } else {
      masterGain.connect(this.bellBus);
    }

    // Layer fundamental + bright singing-bowl partials (2x and 2.76x)
    const partials = [
      { mult: 1.0, amp: 0.60, dur: 0.85 },
      { mult: 2.0, amp: 0.28, dur: 0.55 },
      { mult: 2.756, amp: 0.14, dur: 0.35 }
    ];
    for (const part of partials) {
      const osc = this.ctx.createOscillator();
      const pGain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f1 * part.mult, now);
      if (f1 !== f2) {
        osc.frequency.linearRampToValueAtTime(f2 * part.mult, now + 0.38);
      }
      pGain.gain.setValueAtTime(part.amp, now);
      pGain.gain.exponentialRampToValueAtTime(0.001, now + part.dur);
      osc.connect(pGain).connect(masterGain);
      osc.start(now);
      osc.stop(now + 0.9);
    }
  }

  speakCue(text, voiceVolume) {
    if (!('speechSynthesis' in window)) return;
    const synth = window.speechSynthesis;
    const speakNow = () => {
      try {
        const u = new SpeechSynthesisUtterance(text);
        if (this.cachedVoice) u.voice = this.cachedVoice;
        u.lang = 'en-US';
        u.rate = 0.95;
        u.pitch = 1.0;
        u.volume = Math.max(0.1, Math.min(1.0, voiceVolume));
        synth.speak(u);
      } catch {}
    };
    // Avoid WebKit's synchronous cancel()+speak() race that swallows utterances on iOS
    if (synth.speaking || synth.pending) {
      synth.cancel();
      setTimeout(speakNow, 40);
    } else {
      speakNow();
    }
  }

  playCue(phase, method) {
    if (state.bellsEnabled) {
      this.playBellTone(phase, method, state.bellVolume);
    }
    if (state.voiceEnabled) {
      const label = method.includes('Nostril')
        ? `${PHASE_META[phase].title} ${method}`
        : PHASE_META[phase].title;
      this.speakCue(label, state.voiceVolume);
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
      this.droneGain.gain.value = volume * 0.16;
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
    if (active && !wakeLock) wakeLock = await navigator.wakeLock.request('screen');
    else if (!active && wakeLock) { await wakeLock.release(); wakeLock = null; }
  } catch {}
}

// App State
const state = {
  tab: 'training',
  patterns: [...CORE_PRESETS],
  selectedId: CORE_PRESETS[4].id,
  levelIdx: 0,
  bellsEnabled: true,
  bellVolume: 0.90,
  voiceEnabled: true,
  voiceVolume: 1.0,
  droneEnabled: false,
  droneVolume: 0.30,
  visualizer: 'orb',
  favorites: new Set(['core-clear-mind', 'core-478', 'core-anulom']),
  sessions: [],
  lungTests: [], // { id, type, title, seconds, date }
  checkIns: [],  // { id, date, calmness, energy, focus, stress, sleep, note }
  search: '',
  catFilter: 'All',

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
    if (typeof saved.bellsEnabled === 'boolean') state.bellsEnabled = saved.bellsEnabled;
    if (typeof saved.bellVolume === 'number') state.bellVolume = saved.bellVolume;
    if (typeof saved.voiceEnabled === 'boolean') state.voiceEnabled = saved.voiceEnabled;
    if (typeof saved.voiceVolume === 'number') state.voiceVolume = saved.voiceVolume;
    if (typeof saved.droneEnabled === 'boolean') state.droneEnabled = saved.droneEnabled;
    if (typeof saved.droneVolume === 'number') state.droneVolume = saved.droneVolume;
    if (saved.visualizer) state.visualizer = saved.visualizer;
    if (Array.isArray(saved.sessions)) state.sessions = saved.sessions;
    if (Array.isArray(saved.lungTests)) state.lungTests = saved.lungTests;
    // Migrate legacy boltScores if present
    if (Array.isArray(saved.boltScores) && !saved.lungTests) {
      state.lungTests = saved.boltScores.map((b, idx) => ({
        id: `migrated-${idx}-${b.date}`,
        type: 'bolt',
        title: LUNG_TESTS.bolt.title,
        seconds: b.seconds,
        date: b.date
      }));
    }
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
      bellsEnabled: state.bellsEnabled,
      bellVolume: state.bellVolume,
      voiceEnabled: state.voiceEnabled,
      voiceVolume: state.voiceVolume,
      droneEnabled: state.droneEnabled,
      droneVolume: state.droneVolume,
      visualizer: state.visualizer,
      sessions: state.sessions,
      lungTests: state.lungTests,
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

function recordSession(elapsedSeconds) {
  const cur = currentStepState();
  const completedCycles = Math.max(1, cur.step.cycle + 1);
  state.sessions.unshift({
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    name: cur.p.name,
    duration: Math.max(1, Math.round(elapsedSeconds)),
    cycles: completedCycles,
    date: new Date().toISOString()
  });
  saveState();
}

function startOrPause() {
  audio.unlockFromGesture();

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

  state.isRunning = true;
  state.isPaused = false;
  state.lastTick = performance.now();
  audio.syncDrone(state.droneEnabled, state.droneVolume);
  syncWakeLock(true);

  const info = currentStepState();
  if (state.lastCueStepId !== info.step.id) {
    state.lastCueStepId = info.step.id;
    audio.playCue(info.step.phase, info.step.method);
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
      recordSession(cur.tl.totalDuration);
      state.elapsed = 0;
      state.lastCueStepId = null;
      announce('Session complete');
      render();
      return;
    }
    if (state.lastCueStepId !== cur.step.id) {
      state.lastCueStepId = cur.step.id;
      audio.playCue(cur.step.phase, cur.step.method);
      announce(`${PHASE_META[cur.step.phase].title} ${cur.step.method}`);
    }
    if (state.tab === 'training') updateTrainingLive();
  }, 40);
  render();
}

function resetSession(saveBeforeReset = false) {
  const hadProgress = state.elapsed >= 10;
  clearInterval(state.timerId);
  state.timerId = null;
  state.isRunning = false;
  state.isPaused = false;
  if (saveBeforeReset && hadProgress) {
    recordSession(state.elapsed);
  }
  state.elapsed = 0;
  state.lastCueStepId = null;
  audio.syncDrone(false, state.droneVolume);
  syncWakeLock(false);
  render();
}

function updateTrainingLive() {
  const { tl, step, prog, rem } = currentStepState();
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

function calculateStreakDays() {
  if (!state.sessions.length) return 0;
  const dayKey = (d) => {
    const dt = new Date(d);
    return `${dt.getFullYear()}-${dt.getMonth()}-${dt.getDate()}`;
  };
  const days = new Set(state.sessions.map(s => dayKey(s.date)));
  let streak = 0;
  const cursor = new Date();
  if (!days.has(dayKey(cursor))) {
    cursor.setDate(cursor.getDate() - 1);
  }
  while (days.has(dayKey(cursor))) {
    streak++;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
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

    ${state.elapsed >= 10 && !state.isRunning ? `
      <button id="savePartialBtn" type="button" class="secondary-btn" style="width:100%;">Finish &amp; Save to Log (${fmtClock(state.elapsed)})</button>
    ` : ''}

    <div style="display:flex; justify-content:center; gap:8px; flex-wrap:wrap;">
      <button id="bellsBtn" type="button" class="pill-btn" aria-pressed="${state.bellsEnabled}">Bells ${state.bellsEnabled ? 'On' : 'Off'}</button>
      <button id="voiceBtn" type="button" class="pill-btn" aria-pressed="${state.voiceEnabled}">Voice ${state.voiceEnabled ? 'On' : 'Off'}</button>
      <button id="droneBtn" type="button" class="pill-btn" aria-pressed="${state.droneEnabled}">Drone ${state.droneEnabled ? 'On' : 'Off'}</button>
      <button id="openCuesBtn" type="button" class="pill-btn">Volumes</button>
      <button id="visBtn" type="button" class="pill-btn">${state.visualizer === 'orb' ? 'Orb' : 'Wave'}</button>
    </div>
  `;

  document.getElementById('quickPatternSelect').onchange = e => { state.selectedId = e.target.value; saveState(); resetSession(false); };
  document.getElementById('levelSelect').onchange = e => { state.levelIdx = parseInt(e.target.value, 10); saveState(); resetSession(false); };
  document.getElementById('playBtn').onclick = startOrPause;
  document.getElementById('resetBtn').onclick = () => resetSession(false);
  const partialBtn = document.getElementById('savePartialBtn');
  if (partialBtn) partialBtn.onclick = () => resetSession(true);

  document.getElementById('skipBtn').onclick = () => {
    const cur = currentStepState();
    const idx = cur.tl.steps.findIndex(s => s.id === cur.step.id);
    if (idx >= 0 && idx + 1 < cur.tl.steps.length) {
      state.elapsed = cur.tl.steps[idx + 1].start + 0.01;
      state.lastCueStepId = null;
      render();
    }
  };
  document.getElementById('bellsBtn').onclick = () => {
    audio.unlockFromGesture();
    state.bellsEnabled = !state.bellsEnabled;
    if (state.bellsEnabled) audio.playBellTone('inhale', 'Nose', state.bellVolume);
    saveState();
    render();
  };
  document.getElementById('voiceBtn').onclick = () => {
    audio.unlockFromGesture();
    state.voiceEnabled = !state.voiceEnabled;
    if (state.voiceEnabled) audio.speakCue('Voice enabled', state.voiceVolume);
    saveState();
    render();
  };
  document.getElementById('droneBtn').onclick = () => {
    audio.unlockFromGesture();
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
      <input id="libSearchInput" type="search" placeholder="Search ${state.patterns.length} trainings..." value="${state.search}" style="width:100%;" />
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
    resetSession(false);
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
      resetSession(false);
    } catch (err) {
      alert('Could not parse .trng file: ' + err.message);
    }
  };
}

function renderLog(main) {
  const totalSec = state.sessions.reduce((a, b) => a + b.duration, 0);
  const totalMin = Math.floor(totalSec / 60);
  const streak = calculateStreakDays();
  const latestOf = (type) => state.lungTests.find(t => t.type === type);
  const sht = latestOf('shtange');
  const gen = latestOf('genchi');
  const blt = latestOf('bolt');

  main.innerHTML = `
    <div class="kpi-grid">
      <div class="card">
        <div class="muted">Total Practice</div>
        <div style="font-size:1.3rem; font-weight:700;" class="tabular-nums">${totalMin} min</div>
      </div>
      <div class="card">
        <div class="muted">Streak • Sessions</div>
        <div style="font-size:1.3rem; font-weight:700;" class="tabular-nums">${streak}d • ${state.sessions.length}</div>
      </div>
    </div>

    <div class="card" style="display:flex; flex-direction:column; gap:10px;">
      <div style="display:flex; justify-content:space-between; align-items:center;">
        <strong>Lung Capacity &amp; Breath-Hold Tests</strong>
        <span class="muted">Prana Breath Health</span>
      </div>
      <div style="display:grid; grid-template-columns:1fr; gap:8px;">
        <button type="button" class="secondary-btn lung-btn" data-test="shtange" style="justify-content:space-between;">
          <span>Shtange (Full Inhale Hold)</span>
          <strong class="tabular-nums">${sht ? sht.seconds.toFixed(1) + 's' : 'Start →'}</strong>
        </button>
        <button type="button" class="secondary-btn lung-btn" data-test="genchi" style="justify-content:space-between;">
          <span>Genchi (Exhale Hold)</span>
          <strong class="tabular-nums">${gen ? gen.seconds.toFixed(1) + 's' : 'Start →'}</strong>
        </button>
        <button type="button" class="secondary-btn lung-btn" data-test="bolt" style="justify-content:space-between;">
          <span>Buteyko / BOLT (Control Pause)</span>
          <strong class="tabular-nums">${blt ? blt.seconds.toFixed(1) + 's' : 'Start →'}</strong>
        </button>
      </div>
      ${state.lungTests.length ? `
        <div style="margin-top:4px; display:flex; flex-direction:column; gap:4px;">
          <div class="muted" style="font-weight:600;">Recent Lung Tests</div>
          ${state.lungTests.slice(0, 6).map(t => `
            <div style="display:flex; justify-content:space-between; align-items:center; font-size:0.82rem; border-bottom:1px solid var(--border); padding:4px 0;">
              <span>${t.title} <span class="muted">(${new Date(t.date).toLocaleDateString()})</span></span>
              <span style="display:flex; align-items:center; gap:8px;">
                <strong class="tabular-nums">${t.seconds.toFixed(1)}s</strong>
                <button type="button" class="pill-btn del-test" data-id="${t.id}" aria-label="Delete test" style="padding:2px 8px; min-block-size:28px;">✕</button>
              </span>
            </div>
          `).join('')}
        </div>
      ` : ''}
    </div>

    <div class="card" style="display:flex; justify-content:space-between; align-items:center;">
      <div>
        <strong>Daily Health Check-In</strong>
        <div class="muted">${state.checkIns.length ? `Latest: Calm ${state.checkIns[0].calmness}/10 • Energy ${state.checkIns[0].energy}/10` : 'Track Calmness, Energy, Focus, Stress, Sleep'}</div>
      </div>
      <button id="openCheckInBtn" type="button" class="primary-btn" style="border-radius:12px;">Check In</button>
    </div>

    ${state.sessions.length ? `
      <div class="card">
        <div class="muted" style="margin-bottom:6px;">Recent Sessions Duration (min)</div>
        <canvas id="logChart" width="440" height="140" style="width:100%; height:auto;"></canvas>
      </div>
    ` : ''}

    <div class="card" style="display:flex; flex-direction:column; gap:8px;">
      <div style="display:flex; justify-content:space-between; align-items:center;">
        <strong>Session History (${state.sessions.length})</strong>
        <button id="addManualLogBtn" type="button" class="pill-btn">+ Log Quick</button>
      </div>
      ${state.sessions.length === 0
        ? '<p class="muted" style="margin:0;">Complete a session (or tap Finish &amp; Save when paused) to record your log.</p>'
        : state.sessions.slice(0, 25).map(s => `
          <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid var(--border); padding:6px 0;">
            <div>
              <div style="font-weight:600;">${s.name}</div>
              <div class="muted">${new Date(s.date).toLocaleString()}</div>
            </div>
            <div style="display:flex; align-items:center; gap:8px;">
              <div class="tabular-nums" style="text-align:right;">
                <div>${fmtClock(s.duration)}</div>
                <div class="muted">${s.cycles} cyc</div>
              </div>
              <button type="button" class="pill-btn del-sess" data-id="${s.id}" aria-label="Delete session" style="padding:2px 8px; min-block-size:28px;">✕</button>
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

  main.querySelectorAll('.lung-btn').forEach(b => {
    b.onclick = () => openLungTestDialog(b.dataset.test);
  });
  main.querySelectorAll('.del-test').forEach(b => {
    b.onclick = () => {
      state.lungTests = state.lungTests.filter(t => t.id !== b.dataset.id);
      saveState();
      render();
    };
  });
  main.querySelectorAll('.del-sess').forEach(b => {
    b.onclick = () => {
      state.sessions = state.sessions.filter(s => s.id !== b.dataset.id);
      saveState();
      render();
    };
  });
  document.getElementById('openCheckInBtn').onclick = openCheckInDialog;
  document.getElementById('addManualLogBtn').onclick = () => {
    const p = activePattern();
    state.sessions.unshift({
      id: `${Date.now()}`,
      name: p.name,
      duration: 300,
      cycles: p.numIterations || 15,
      date: new Date().toISOString()
    });
    saveState();
    render();
  };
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

  if (state.sessions.length) drawLogChart();
}

function drawLogChart() {
  const c = document.getElementById('logChart');
  if (!c) return;
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, c.width, c.height);
  const items = state.sessions.slice(0, 12).reverse();
  const maxMin = Math.max(5, ...items.map(s => s.duration / 60));
  const barW = (c.width - 24) / Math.max(1, items.length);
  const cs = getComputedStyle(document.documentElement);
  const accent = cs.getPropertyValue('--phase-inhale').trim() || '#33ccd1';
  const muted = cs.getPropertyValue('--muted').trim() || '#94a3b8';

  items.forEach((s, i) => {
    const mins = s.duration / 60;
    const h = Math.max(4, (mins / maxMin) * (c.height - 32));
    const x = 12 + i * barW + 4;
    const y = c.height - 18 - h;
    ctx.fillStyle = accent;
    ctx.fillRect(x, y, Math.max(8, barW - 8), h);
    ctx.fillStyle = muted;
    ctx.font = '10px sans-serif';
    ctx.fillText(`${mins.toFixed(0)}m`, x, c.height - 4);
  });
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
        <div class="field-head">
          <label for="dlgBellOn">Phase Bells</label>
          <input id="dlgBellOn" type="checkbox" ${state.bellsEnabled ? 'checked' : ''} />
        </div>
        <div class="field-head">
          <label for="dlgBellVol">Bell Volume</label>
          <span>${Math.round(state.bellVolume * 100)}%</span>
        </div>
        <input id="dlgBellVol" type="range" min="0.1" max="1" step="0.05" value="${state.bellVolume}" />
      </div>

      <div class="field-row">
        <div class="field-head">
          <label for="dlgVoiceOn">Spoken Voice Cues</label>
          <input id="dlgVoiceOn" type="checkbox" ${state.voiceEnabled ? 'checked' : ''} />
        </div>
        <div class="field-head">
          <label for="dlgVoiceVol">Voice Volume</label>
          <span>${Math.round(state.voiceVolume * 100)}%</span>
        </div>
        <input id="dlgVoiceVol" type="range" min="0.2" max="1" step="0.05" value="${state.voiceVolume}" />
      </div>

      <div class="field-row">
        <div class="field-head">
          <label for="dlgDroneVol">Ambient Drone Volume (136.1 Hz)</label>
          <span>${Math.round(state.droneVolume * 100)}%</span>
        </div>
        <input id="dlgDroneVol" type="range" min="0.05" max="1" step="0.05" value="${state.droneVolume}" />
      </div>

      <button id="testAudioBtn" type="button" class="primary-btn" style="border-radius:12px;">Test Bell &amp; Voice Now</button>
    </div>
  `;
  wireRangeFallback(body);

  document.getElementById('dlgBellOn').onchange = e => { state.bellsEnabled = e.target.checked; saveState(); render(); };
  document.getElementById('dlgBellVol').oninput = e => { state.bellVolume = parseFloat(e.target.value); saveState(); };
  document.getElementById('dlgVoiceOn').onchange = e => { state.voiceEnabled = e.target.checked; saveState(); render(); };
  document.getElementById('dlgVoiceVol').oninput = e => { state.voiceVolume = parseFloat(e.target.value); saveState(); };
  document.getElementById('dlgDroneVol').oninput = e => {
    state.droneVolume = parseFloat(e.target.value);
    saveState();
    if (state.isRunning) audio.syncDrone(state.droneEnabled, state.droneVolume);
  };
  document.getElementById('testAudioBtn').onclick = () => {
    audio.unlockFromGesture();
    audio.playBellTone('inhale', 'Left Nostril', state.bellVolume);
    audio.speakCue('Inhale left nostril', state.voiceVolume);
  };
  document.getElementById('cueDialog').showModal();
}

function openLungTestDialog(testKey) {
  const cfg = LUNG_TESTS[testKey] || LUNG_TESTS.shtange;
  let running = false, t0 = 0, tid = null, elapsed = 0;

  document.getElementById('lungTestTitle').textContent = cfg.title;
  const body = document.getElementById('lungTestBody');
  body.innerHTML = `
    <div style="display:flex; flex-direction:column; gap:12px; text-align:center;">
      <p class="muted" style="margin:0; text-align:left;">${cfg.instructions}</p>
      <div id="lungClock" style="font-size:3rem; font-weight:700;" class="tabular-nums">0.0s</div>
      <div id="lungResultText" class="muted" style="min-height:20px;"></div>
      <button id="lungToggleBtn" type="button" class="primary-btn" style="border-radius:12px;">Start Timer</button>
      <button id="lungSaveBtn" type="button" class="secondary-btn" hidden>Save Result</button>
    </div>
  `;

  const dlg = document.getElementById('lungTestDialog');
  const toggleBtn = document.getElementById('lungToggleBtn');
  const saveBtn = document.getElementById('lungSaveBtn');
  const resultEl = document.getElementById('lungResultText');

  toggleBtn.onclick = () => {
    if (!running) {
      running = true;
      elapsed = 0;
      t0 = performance.now();
      saveBtn.hidden = true;
      resultEl.textContent = '';
      toggleBtn.textContent = 'Stop Timer';
      tid = setInterval(() => {
        elapsed = (performance.now() - t0) / 1000;
        document.getElementById('lungClock').textContent = `${elapsed.toFixed(1)}s`;
      }, 100);
    } else {
      clearInterval(tid);
      running = false;
      toggleBtn.textContent = 'Retest';
      resultEl.textContent = cfg.assess(elapsed);
      if (elapsed >= 1.0) saveBtn.hidden = false;
    }
  };

  saveBtn.onclick = () => {
    state.lungTests.unshift({
      id: `${Date.now()}`,
      type: cfg.id,
      title: cfg.title,
      seconds: elapsed,
      date: new Date().toISOString()
    });
    saveState();
    dlg.close();
    render();
  };

  dlg.addEventListener('close', () => clearInterval(tid), { once: true });
  dlg.showModal();
}

function openCheckInDialog() {
  const body = document.getElementById('checkInBody');
  const fields = [
    ['calmness', 'Calmness', 7],
    ['energy', 'Energy', 7],
    ['focus', 'Focus', 7],
    ['stress', 'Stress', 3],
    ['sleep', 'Sleep Quality', 7]
  ];
  body.innerHTML = `
    <form id="checkInForm" style="display:flex; flex-direction:column; gap:8px;">
      ${fields.map(([id, label, def]) => `
        <div class="field-row">
          <div class="field-head">
            <label for="ci-${id}">${label}</label>
            <span id="ci-val-${id}" class="tabular-nums">${def}/10</span>
          </div>
          <input id="ci-${id}" type="range" min="1" max="10" step="1" value="${def}" />
        </div>
      `).join('')}
      <label for="ci-note" class="muted">Optional Note</label>
      <input id="ci-note" type="text" placeholder="How do you feel after practice?" />
      <button type="submit" class="primary-btn" style="border-radius:12px; margin-top:6px;">Save Check-In</button>
    </form>
  `;
  wireRangeFallback(body);
  for (const [id] of fields) {
    document.getElementById(`ci-${id}`).oninput = e => {
      document.getElementById(`ci-val-${id}`).textContent = `${e.target.value}/10`;
    };
  }
  document.getElementById('checkInForm').onsubmit = e => {
    e.preventDefault();
    state.checkIns.unshift({
      id: `${Date.now()}`,
      date: new Date().toISOString(),
      calmness: parseInt(document.getElementById('ci-calmness').value, 10),
      energy: parseInt(document.getElementById('ci-energy').value, 10),
      focus: parseInt(document.getElementById('ci-focus').value, 10),
      stress: parseInt(document.getElementById('ci-stress').value, 10),
      sleep: parseInt(document.getElementById('ci-sleep').value, 10),
      note: document.getElementById('ci-note').value.trim()
    });
    saveState();
    document.getElementById('checkInDialog').close();
    render();
  };
  document.getElementById('checkInDialog').showModal();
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

window.addEventListener('themechange', () => {
  if (state.tab === 'dynamic') drawDynamicChart(activePattern());
  if (state.tab === 'log' && state.sessions.length) drawLogChart();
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
    navigator.serviceWorker.register('./sw.js').then(reg => reg.update().catch(() => {})).catch(() => {});
  }
  render();
}

init();
