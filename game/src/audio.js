// Spanwright — tiny WebAudio sounds: tile clicks, plank thuds, gusts, and the
// lighthouse chime. Everything is synthesized; no audio files, no network.

let ctx = null;
let muted = false;

function ensureCtx() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) ctx = new AC();
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type = 'sine', gain = 0.12, when = 0) {
  if (muted) return;
  const ac = ensureCtx();
  if (!ac) return;
  const t0 = ac.currentTime + when;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  g.gain.setValueAtTime(gain, t0);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

function noiseBurst(dur, gain = 0.15, freq = 800) {
  if (muted) return;
  const ac = ensureCtx();
  if (!ac) return;
  const len = Math.floor(ac.sampleRate * dur);
  const buffer = ac.createBuffer(1, len, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ac.createBufferSource();
  src.buffer = buffer;
  const filter = ac.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = freq;
  const g = ac.createGain();
  g.gain.value = gain;
  src.connect(filter).connect(g).connect(ac.destination);
  src.start();
}

export const sfx = {
  tile() { tone(620, 0.06, 'triangle', 0.08); },
  erase() { tone(330, 0.05, 'triangle', 0.06); },
  invalid() { tone(160, 0.12, 'sawtooth', 0.05); },
  plank() { noiseBurst(0.12, 0.2, 500); tone(140, 0.14, 'sine', 0.16); },
  gust() { noiseBurst(0.7, 0.22, 1400); },
  crack() { noiseBurst(0.25, 0.25, 2400); tone(90, 0.3, 'sawtooth', 0.08); },
  win() { [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.35, 'sine', 0.12, i * 0.12)); },
  lose() { [392, 330, 262].forEach((f, i) => tone(f, 0.3, 'sine', 0.1, i * 0.16)); },
  hint() { tone(880, 0.1, 'sine', 0.08); tone(1175, 0.12, 'sine', 0.06, 0.08); },
};

export function setMuted(value) {
  muted = value;
}

export function isMuted() {
  return muted;
}
