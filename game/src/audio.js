// Tiny WebAudio voice: no files, no network, just warm little blips.
let ctx = null;

function ensureCtx() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) ctx = new AC();
  }
  if (ctx && ctx.state === "suspended") ctx.resume();
  return ctx;
}

function tone(freq, at, dur, type = "sine", gain = 0.08) {
  const c = ensureCtx();
  if (!c) return;
  const osc = c.createOscillator();
  const amp = c.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, c.currentTime + at);
  amp.gain.setValueAtTime(0.0001, c.currentTime + at);
  amp.gain.exponentialRampToValueAtTime(gain, c.currentTime + at + 0.015);
  amp.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + at + dur);
  osc.connect(amp).connect(c.destination);
  osc.start(c.currentTime + at);
  osc.stop(c.currentTime + at + dur + 0.05);
}

export function sfxFound(combo = 1) {
  const base = 660 + Math.min(combo, 8) * 55;
  tone(base, 0, 0.16, "triangle", 0.1);
  tone(base * 1.5, 0.07, 0.22, "sine", 0.09);
}

export function sfxWrong() {
  tone(160, 0, 0.2, "sawtooth", 0.045);
  tone(118, 0.05, 0.24, "sawtooth", 0.04);
}

export function sfxHint() {
  tone(880, 0, 0.14, "sine", 0.06);
  tone(1174, 0.1, 0.2, "sine", 0.055);
}

export function sfxClear() {
  [523, 659, 784, 1046].forEach((f, i) => tone(f, i * 0.11, 0.34, "triangle", 0.09));
}

export function sfxTick() {
  tone(990, 0, 0.06, "square", 0.025);
}
