// Tiny WebAudio synth: no audio files, everything is oscillators. Created lazily
// on the first user gesture so browsers never block it.
let ctx = null;
let muted = false;

export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }

function ensure() {
  if (!ctx) {
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; }
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type = 'sine', gain = 0.16, delay = 0, slideTo = null) {
  if (muted) return;
  const ac = ensure();
  if (!ac) return;
  const t0 = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(gain, t0 + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g).connect(ac.destination);
  osc.start(t0); osc.stop(t0 + dur + 0.05);
}

export const sfx = {
  found(combo = 0) {
    const base = 660 * Math.pow(1.059, Math.min(combo, 6));
    tone(base, 0.16, 'sine', 0.18);
    tone(base * 1.5, 0.22, 'sine', 0.14, 0.07);
  },
  wrong() { tone(180, 0.22, 'triangle', 0.16, 0, 120); },
  hint() { tone(1180, 0.14, 'sine', 0.1); tone(1560, 0.2, 'sine', 0.09, 0.09); },
  tick() { tone(980, 0.06, 'square', 0.045); },
  click() { tone(520, 0.07, 'triangle', 0.1); },
  complete() { [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.3, 'sine', 0.16, i * 0.11)); },
  win() { [523, 659, 784, 1046, 784, 1046, 1318].forEach((f, i) => tone(f, 0.36, 'triangle', 0.16, i * 0.13)); },
  timeup() { [392, 330, 262].forEach((f, i) => tone(f, 0.3, 'triangle', 0.15, i * 0.16)); },
};
