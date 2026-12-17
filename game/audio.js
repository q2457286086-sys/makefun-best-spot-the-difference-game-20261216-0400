// audio.js — tiny WebAudio synth for Paper Cranes: no audio files, every
// sound is a few oscillators. The context is created on the first user
// gesture so browsers never block it.

let ctx = null;
let muted = false;

function ensureContext() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) ctx = new AC();
  }
  if (ctx && ctx.state === "suspended") ctx.resume();
  return ctx;
}

function tone(freq, start, length, type, volume) {
  if (muted || !ensureContext()) return;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  const t = ctx.currentTime + start;
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  gain.gain.setValueAtTime(volume, t);
  gain.gain.exponentialRampToValueAtTime(0.001, t + length);
  osc.connect(gain).connect(ctx.destination);
  osc.start(t);
  osc.stop(t + length + 0.02);
}

export function setMuted(value) {
  muted = value;
}

export function isMuted() {
  return muted;
}

export function playFind() {
  tone(880, 0, 0.12, "sine", 0.18);
  tone(1318, 0.07, 0.16, "sine", 0.16);
}

export function playWrong() {
  tone(160, 0, 0.18, "sawtooth", 0.08);
  tone(120, 0.05, 0.2, "sawtooth", 0.06);
}

export function playHint() {
  tone(660, 0, 0.1, "triangle", 0.12);
  tone(990, 0.09, 0.14, "triangle", 0.12);
}

export function playClick() {
  tone(520, 0, 0.06, "triangle", 0.08);
}

export function playLevelWin() {
  [523, 659, 784, 1046].forEach((f, i) => tone(f, i * 0.1, 0.22, "sine", 0.15));
}

export function playGameWin() {
  [523, 659, 784, 1046, 1318, 1568].forEach((f, i) => tone(f, i * 0.12, 0.3, "sine", 0.15));
}

export function playTimeUp() {
  tone(392, 0, 0.2, "triangle", 0.12);
  tone(311, 0.18, 0.3, "triangle", 0.12);
}
