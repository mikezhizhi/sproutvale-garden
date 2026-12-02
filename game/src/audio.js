// Tiny synthesized sound effects (WebAudio, no audio files).
// Every effect is a short oscillator blip so the game ships zero assets.
let audioContext = null;
let muted = false;

export function setMuted(value) {
  muted = value;
}

export function isMuted() {
  return muted;
}

function context() {
  if (!audioContext) {
    const Ctor = window.AudioContext || window.webkitAudioContext;
    if (!Ctor) return null;
    audioContext = new Ctor();
  }
  if (audioContext.state === 'suspended') audioContext.resume();
  return audioContext;
}

function blip(freqFrom, freqTo, durationMs, type = 'sine', volume = 0.12) {
  if (muted) return;
  const ctx = context();
  if (!ctx) return;
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freqFrom, now);
  osc.frequency.exponentialRampToValueAtTime(Math.max(1, freqTo), now + durationMs / 1000);
  gain.gain.setValueAtTime(volume, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + durationMs / 1000);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + durationMs / 1000 + 0.02);
}

export function playPlant() { blip(320, 520, 120, 'triangle'); }
export function playWater() { blip(700, 240, 220, 'sine', 0.1); }
export function playHarvest() { blip(520, 880, 140, 'triangle'); blip(780, 1180, 160, 'sine', 0.08); }
export function playCoin() { blip(990, 1320, 120, 'square', 0.06); }
export function playError() { blip(180, 120, 160, 'sawtooth', 0.07); }
export function playDay() { blip(440, 660, 180, 'triangle'); blip(660, 880, 200, 'sine', 0.08); }
