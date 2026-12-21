// audio.js — every sound is synthesised with WebAudio; no audio files.

let ctx = null;
let rainNodes = null;

export function ensureAudio() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return ctx; }
  try { ctx = new (window.AudioContext || window.webkitAudioContext)(); }
  catch { ctx = null; }
  return ctx;
}

function tone(freq, dur, type = 'sine', gain = 0.12, slideTo = null, delay = 0) {
  if (!ensureAudio()) return;
  const t0 = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  amp.gain.setValueAtTime(gain, t0);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(ctx.destination);
  osc.start(t0); osc.stop(t0 + dur + 0.02);
}

function noise(dur, filterFreq, gain = 0.1, delay = 0, type = 'lowpass') {
  if (!ensureAudio()) return;
  const t0 = ctx.currentTime + delay;
  const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
  const src = ctx.createBufferSource(); src.buffer = buf;
  const filter = ctx.createBiquadFilter();
  filter.type = type; filter.frequency.value = filterFreq;
  const amp = ctx.createGain();
  amp.gain.setValueAtTime(gain, t0);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  src.connect(filter).connect(amp).connect(ctx.destination);
  src.start(t0);
}

export const sfx = {
  click()    { tone(1400, 0.05, 'square', 0.03); noise(0.04, 3000, 0.04); },
  pickup()   { tone(660, 0.09, 'triangle', 0.1); tone(990, 0.12, 'triangle', 0.1, null, 0.07); },
  drawer()   { noise(0.28, 700, 0.12); tone(120, 0.2, 'sine', 0.06, 80); },
  dialTick() { tone(2100, 0.03, 'square', 0.035); },
  dialTry()  { noise(0.12, 1800, 0.07); tone(300, 0.14, 'triangle', 0.08, 210); },
  unlock()   { tone(520, 0.1, 'triangle', 0.12); tone(780, 0.16, 'triangle', 0.12, null, 0.09);
               noise(0.08, 4000, 0.06, 0.02, 'highpass'); },
  clunk()    { tone(90, 0.3, 'sine', 0.22, 55); noise(0.16, 500, 0.14); },
  beep(n)    { tone(880 + n * 60, 0.08, 'square', 0.045); },
  error()    { tone(160, 0.22, 'sawtooth', 0.07, 120); tone(160, 0.22, 'sawtooth', 0.07, 120, 0.16); },
  screw()    { for (let i = 0; i < 4; i++) tone(1800 - i * 150, 0.04, 'square', 0.03, null, i * 0.09); },
  fuseIn()   { tone(440, 0.08, 'triangle', 0.1); tone(440, 0.08, 'triangle', 0.1, null, 0.12); },
  power()    { tone(70, 0.7, 'sawtooth', 0.05, 140); noise(0.5, 2400, 0.03, 0, 'highpass');
               tone(1180, 0.25, 'sine', 0.06, null, 0.35); },
  chain()    { for (let i = 0; i < 6; i++) noise(0.05, 5200, 0.05, i * 0.07, 'highpass'); },
  creak()    { tone(180, 1.1, 'sawtooth', 0.035, 90); tone(240, 0.9, 'triangle', 0.03, 130, 0.15); },
  bell()     { tone(392, 1.6, 'sine', 0.14); tone(587, 1.2, 'sine', 0.07); tone(784, 0.9, 'sine', 0.04); },
  meow()     { tone(620, 0.32, 'sawtooth', 0.028, 880); tone(880, 0.25, 'sawtooth', 0.02, 540, 0.3); },
  thunder()  { noise(1.4, 220, 0.16); noise(0.7, 90, 0.2, 0.25); },
  splash()   { noise(0.5, 900, 0.08); },
};

export function startRain() {
  if (!ensureAudio() || rainNodes) return;
  const len = ctx.sampleRate * 2;
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  let last = 0;
  for (let i = 0; i < len; i++) {
    const white = Math.random() * 2 - 1;
    last = last * 0.72 + white * 0.28;      // soften into rainfall
    data[i] = last * 0.7;
  }
  const src = ctx.createBufferSource();
  src.buffer = buf; src.loop = true;
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass'; filter.frequency.value = 1600; filter.Q.value = 0.4;
  const amp = ctx.createGain(); amp.gain.value = 0.045;
  src.connect(filter).connect(amp).connect(ctx.destination);
  src.start();
  rainNodes = { src, amp };
}
