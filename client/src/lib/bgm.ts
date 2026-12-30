/**
 * Procedural Web Audio Background Music (BGM) engine for Mèo Nổ:
 * Playful-yet-suspenseful sneaky cartoon-cat theme in D minor with bouncy pizzicato bass,
 * cute xylophone/marimba melody, subtle offbeat stabs, and light ticking percussion.
 * Includes smooth real-time volume control (0..1) persisted in localStorage.
 */

const BGM_VOLUME_KEY = 'meo_no_bgm_volume_v1';

let bgmCtx: AudioContext | null = null;
let masterGain: GainNode | null = null;
let noiseBuf: AudioBuffer | null = null;
let schedulerId: number | null = null;
let isRunning = false;
let isTense = false;
let currentStep = 0;
let nextNoteTime = 0;

let volume = 0.35;
try {
  const saved = localStorage.getItem(BGM_VOLUME_KEY);
  if (saved !== null) {
    const parsed = Number(saved);
    if (!Number.isNaN(parsed)) {
      volume = Math.max(0, Math.min(1, parsed));
    }
  }
} catch {
  // Ignore
}

// Note frequency helper (MIDI -> Hz)
function midiToHz(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

// 32-step (2-bar, 16th-note) playful sneaky-cat loop in D minor!
// Null = rest
const BASS_PATTERN: (number | null)[] = [
  38, null, null, 45, null, null, 41, null, 43, null, 44, null, 45, null, 41, null,
  38, null, null, 45, null, null, 46, null, 45, null, 43, null, 41, null, 40, null,
];

const MELODY_PATTERN: (number | null)[] = [
  62, null, 65, null, 69, null, 68, 69, null, 72, null, 69, 65, null, null, null,
  62, null, 65, null, 70, null, 69, null, 67, null, 65, null, 64, 65, 64, null,
];

// Soft offbeat cheeky stabs (Dm -> Bb -> Gm -> A7)
const CHORD_STABS: (number[] | null)[] = [
  null, null, [50, 53, 57], null, null, null, [50, 53, 57], null,
  null, null, [55, 58, 62], null, null, null, [52, 55, 57], null,
  null, null, [50, 53, 57], null, null, null, [50, 55, 58], null,
  null, null, [53, 57, 62], null, null, null, [52, 55, 61], null,
];

function ensureAudio(): boolean {
  if (typeof window === 'undefined') return false;
  if (!bgmCtx) {
    const Ctor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return false;
    bgmCtx = new Ctor();
    masterGain = bgmCtx.createGain();
    masterGain.gain.setValueAtTime(volume * 0.42, bgmCtx.currentTime);
    masterGain.connect(bgmCtx.destination);

    // Pre-build tiny noise buffer for soft hi-hat / tick percussion
    const len = Math.floor(bgmCtx.sampleRate * 0.15);
    noiseBuf = bgmCtx.createBuffer(1, len, bgmCtx.sampleRate);
    const data = noiseBuf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = Math.random() * 2 - 1;
    }
  }
  if (bgmCtx.state === 'suspended') {
    bgmCtx.resume().catch(() => undefined);
  }
  return true;
}

function scheduleBass(ctx: AudioContext, dest: AudioNode, time: number, midi: number): void {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(midiToHz(midi), time);

  gain.gain.setValueAtTime(0.0001, time);
  gain.gain.linearRampToValueAtTime(0.28, time + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0008, time + 0.19);

  osc.connect(gain);
  gain.connect(dest);
  osc.start(time);
  osc.stop(time + 0.21);
}

function scheduleMarimba(ctx: AudioContext, dest: AudioNode, time: number, midi: number): void {
  const osc = ctx.createOscillator();
  const harmonic = ctx.createOscillator();
  const gain = ctx.createGain();
  const hGain = ctx.createGain();

  const hz = midiToHz(midi);
  osc.type = 'sine';
  osc.frequency.setValueAtTime(hz, time);

  harmonic.type = 'triangle';
  harmonic.frequency.setValueAtTime(hz * 2, time);

  gain.gain.setValueAtTime(0.0001, time);
  gain.gain.linearRampToValueAtTime(0.18, time + 0.008);
  gain.gain.exponentialRampToValueAtTime(0.0008, time + 0.22);

  hGain.gain.setValueAtTime(0.0001, time);
  hGain.gain.linearRampToValueAtTime(0.05, time + 0.006);
  hGain.gain.exponentialRampToValueAtTime(0.0008, time + 0.09);

  osc.connect(gain);
  harmonic.connect(hGain);
  gain.connect(dest);
  hGain.connect(dest);

  osc.start(time);
  harmonic.start(time);
  osc.stop(time + 0.24);
  harmonic.stop(time + 0.11);
}

function scheduleChord(ctx: AudioContext, dest: AudioNode, time: number, notes: number[]): void {
  for (const m of notes) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(midiToHz(m), time);
    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.linearRampToValueAtTime(0.045, time + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0008, time + 0.11);
    osc.connect(gain);
    gain.connect(dest);
    osc.start(time);
    osc.stop(time + 0.13);
  }
}

function scheduleTickHat(ctx: AudioContext, dest: AudioNode, time: number, accent: boolean): void {
  if (!noiseBuf) return;
  const src = ctx.createBufferSource();
  src.buffer = noiseBuf;
  const filter = ctx.createBiquadFilter();
  filter.type = 'highpass';
  filter.frequency.setValueAtTime(accent ? 5200 : 7200, time);

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, time);
  gain.gain.linearRampToValueAtTime(accent ? 0.07 : 0.035, time + 0.004);
  gain.gain.exponentialRampToValueAtTime(0.0006, time + (accent ? 0.055 : 0.035));

  src.connect(filter);
  filter.connect(gain);
  gain.connect(dest);
  src.start(time);
  src.stop(time + 0.065);
}

function tickScheduler(): void {
  if (!bgmCtx || !masterGain || !isRunning) return;
  const bpm = isTense ? 136 : 116;
  const stepDur = 60 / bpm / 4; // 16th note

  // Prevent massive note burst if the browser tab was backgrounded/throttled
  if (nextNoteTime < bgmCtx.currentTime - 0.12) {
    nextNoteTime = bgmCtx.currentTime + 0.05;
  }

  while (nextNoteTime < bgmCtx.currentTime + 0.16) {
    const step = currentStep % 32;
    const bassNote = BASS_PATTERN[step];
    const leadNote = MELODY_PATTERN[step];
    const chord = CHORD_STABS[step];

    if (bassNote !== null) {
      scheduleBass(bgmCtx, masterGain, nextNoteTime, bassNote);
    }
    if (leadNote !== null) {
      // Shift melody up slightly during tense moments for extra thrill!
      scheduleMarimba(bgmCtx, masterGain, nextNoteTime, isTense ? leadNote + 12 : leadNote);
    }
    if (chord !== null) {
      scheduleChord(bgmCtx, masterGain, nextNoteTime, chord);
    }
    if (step % 2 === 0) {
      scheduleTickHat(bgmCtx, masterGain, nextNoteTime, step % 4 === 2);
    }

    nextNoteTime += stepDur;
    currentStep = (currentStep + 1) % 32;
  }
}

export function getBgmVolume(): number {
  return volume;
}

export function setBgmVolume(nextVol: number): void {
  volume = Math.max(0, Math.min(1, nextVol));
  try {
    localStorage.setItem(BGM_VOLUME_KEY, String(volume));
  } catch {
    // Ignore
  }
  if (bgmCtx && masterGain) {
    masterGain.gain.setTargetAtTime(volume * 0.42, bgmCtx.currentTime, 0.04);
  }
  if (volume > 0 && !isRunning) {
    startBgm();
  } else if (volume <= 0 && isRunning) {
    stopBgm();
  }
}

export function setBgmTense(tense: boolean): void {
  isTense = tense;
}

export function startBgm(): void {
  if (volume <= 0) return;
  if (!ensureAudio() || !bgmCtx) return;
  if (isRunning) {
    if (bgmCtx.state === 'suspended') {
      bgmCtx.resume().catch(() => undefined);
    }
    return;
  }
  isRunning = true;
  nextNoteTime = bgmCtx.currentTime + 0.06;
  schedulerId = window.setInterval(tickScheduler, 40);
}

export function stopBgm(): void {
  isRunning = false;
  if (schedulerId !== null) {
    window.clearInterval(schedulerId);
    schedulerId = null;
  }
}
