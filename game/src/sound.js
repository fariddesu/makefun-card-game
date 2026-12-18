// Procedural Web Audio API sound effects (zero external audio files).

let audioCtx = null;
let muted = false;

function getCtx() {
  if (muted) return null;
  if (!audioCtx && typeof window !== 'undefined') {
    const Ctor = window.AudioContext || window.webkitAudioContext;
    if (Ctor) audioCtx = new Ctor();
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function isMuted() {
  return muted;
}

export function toggleMute() {
  muted = !muted;
  return muted;
}

function playTone(freq, duration, type = 'triangle', gainPeak = 0.08, delay = 0) {
  const ctx = getCtx();
  if (!ctx) return;
  try {
    const t0 = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(gainPeak, t0 + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t0);
    osc.stop(t0 + duration + 0.02);
  } catch {
    // Ignore audio context errors in restricted environments.
  }
}

export function playCardSelect() {
  playTone(540, 0.07, 'triangle', 0.07);
}

export function playScaleClack(scaleValue) {
  const pitch = 240 + (scaleValue + 10) * 14;
  playTone(pitch, 0.14, 'square', 0.05);
  playTone(pitch * 1.5, 0.1, 'triangle', 0.06, 0.04);
}

export function playPassCards() {
  playTone(390, 0.08, 'sine', 0.04, 0.02);
  playTone(470, 0.08, 'sine', 0.04, 0.09);
}

export function playVictoryChime() {
  playTone(440, 0.16, 'triangle', 0.09, 0);
  playTone(554.37, 0.16, 'triangle', 0.09, 0.1);
  playTone(659.25, 0.28, 'triangle', 0.1, 0.2);
}

export function playDefeatThud() {
  playTone(180, 0.22, 'sawtooth', 0.08, 0);
  playTone(120, 0.34, 'triangle', 0.09, 0.12);
}
