// All sound is synthesized with WebAudio: no audio files, nothing to load.
// A catch climbs in pitch with the combo, a shard hit is a low thud, a dash
// is a breath of noise, a new wave gets a little horn, and game over gets a
// short falling melody. M toggles mute. Everything here is defensive: if the
// browser has no AudioContext yet (no gesture happened), sounds are skipped.

export function createAudio() {
  return { ctx: null, muted: false };
}

// Called from a user gesture (key, click). Safe to call any number of times.
export function ensureAudio(audio) {
  if (audio.ctx) {
    if (audio.ctx.state === 'suspended') audio.ctx.resume().catch(() => {});
    return;
  }
  try {
    const Ctor = window.AudioContext || window.webkitAudioContext;
    if (!Ctor) return;
    audio.ctx = new Ctor();
  } catch {
    audio.ctx = null;
  }
}

function tone(audio, freq, dur, type, peak, slideTo) {
  if (!audio.ctx || audio.muted) return;
  try {
    const ctx = audio.ctx;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const now = ctx.currentTime;
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), now + dur);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(peak, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    osc.connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + dur + 0.05);
  } catch {
    // Sound is garnish; a failure here must never break the game.
  }
}

function noiseBurst(audio, dur, peak, fromFreq, toFreq) {
  if (!audio.ctx || audio.muted) return;
  try {
    const ctx = audio.ctx;
    const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
    const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(fromFreq, ctx.currentTime);
    filter.frequency.exponentialRampToValueAtTime(Math.max(40, toFreq), ctx.currentTime + dur);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(peak, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + dur);
    src.connect(filter).connect(gain).connect(ctx.destination);
    src.start();
  } catch {
    // Sound is garnish; a failure here must never break the game.
  }
}

// Catch: a bright pluck that climbs a little with every combo step.
export function sfxCatch(audio, combo) {
  const base = 520 * Math.pow(1.059, Math.min(combo, 8));
  tone(audio, base, 0.16, 'sine', 0.22, base * 1.5);
  tone(audio, base * 2, 0.1, 'triangle', 0.07);
}

// Nova: a warm two-note chime.
export function sfxNova(audio) {
  tone(audio, 880, 0.22, 'sine', 0.2, 1320);
  tone(audio, 1174, 0.3, 'sine', 0.12, 1760);
}

// Heart: a soft low-high pair.
export function sfxHeart(audio) {
  tone(audio, 392, 0.14, 'sine', 0.18, 523);
  tone(audio, 523, 0.2, 'sine', 0.14, 659);
}

// Shard hit: a low thud plus a dull noise knock.
export function sfxHurt(audio) {
  tone(audio, 140, 0.28, 'sawtooth', 0.2, 55);
  noiseBurst(audio, 0.18, 0.22, 900, 120);
}

// Dash: a quick rising whoosh.
export function sfxDash(audio) {
  noiseBurst(audio, 0.22, 0.2, 500, 3200);
}

// Smashing a shard: a crisp pop.
export function sfxSmash(audio) {
  tone(audio, 720, 0.09, 'square', 0.1, 240);
  noiseBurst(audio, 0.08, 0.14, 2400, 900);
}

// New wave: a small two-note horn.
export function sfxWave(audio, wave) {
  const base = 330 + wave * 12;
  tone(audio, base, 0.16, 'triangle', 0.16);
  setTimeout(() => tone(audio, base * 1.335, 0.24, 'triangle', 0.16), 110);
}

// Game over: three notes walking down.
export function sfxOver(audio) {
  const notes = [392, 330, 262];
  notes.forEach((freq, i) => {
    setTimeout(() => tone(audio, freq, 0.34, 'triangle', 0.18), i * 170);
  });
}
