// audio.js — one job: every sound in the game, synthesised live with the
// WebAudio API (oscillators + filtered noise). No audio files, no network.

let ctx = null;
let master = null;
let muted = false;

function ensure() {
  if (ctx) return ctx;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = 0.35;
  master.connect(ctx.destination);
  return ctx;
}

export function unlockAudio() {
  const c = ensure();
  if (c && c.state === 'suspended') c.resume();
}

export function toggleMute() {
  muted = !muted;
  if (master) master.gain.value = muted ? 0 : 0.35;
  return muted;
}

function tone({ freq = 440, freqEnd = null, dur = 0.15, type = 'sine', vol = 0.2, delay = 0 }) {
  const c = ensure();
  if (!c || muted) return;
  const t0 = c.currentTime + delay;
  const osc = c.createOscillator();
  const g = c.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (freqEnd) osc.frequency.exponentialRampToValueAtTime(Math.max(1, freqEnd), t0 + dur);
  g.gain.setValueAtTime(0, t0);
  g.gain.linearRampToValueAtTime(vol, t0 + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g);
  g.connect(master);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

function noise({ dur = 0.4, vol = 0.15, freq = 800, delay = 0 }) {
  const c = ensure();
  if (!c || muted) return;
  const t0 = c.currentTime + delay;
  const len = Math.max(1, Math.floor(c.sampleRate * dur));
  const buf = c.createBuffer(1, len, c.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = c.createBufferSource();
  src.buffer = buf;
  const filter = c.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = freq;
  const g = c.createGain();
  g.gain.value = vol;
  src.connect(filter);
  filter.connect(g);
  g.connect(master);
  src.start(t0);
}

// Named game sounds. Each is a small composition of tones / noise.
export const sfx = {
  click() { tone({ freq: 660, dur: 0.06, type: 'triangle', vol: 0.12 }); },
  hover() { tone({ freq: 880, dur: 0.04, type: 'sine', vol: 0.05 }); },
  pickup() {
    tone({ freq: 523, dur: 0.12, type: 'triangle', vol: 0.18 });
    tone({ freq: 784, dur: 0.18, type: 'triangle', vol: 0.18, delay: 0.09 });
  },
  unlock() {
    tone({ freq: 392, dur: 0.1, type: 'square', vol: 0.1 });
    tone({ freq: 523, dur: 0.14, type: 'square', vol: 0.1, delay: 0.1 });
    noise({ dur: 0.15, vol: 0.08, freq: 2400, delay: 0.02 });
  },
  pour() { noise({ dur: 0.7, vol: 0.14, freq: 500 }); },
  creak() {
    tone({ freq: 110, freqEnd: 72, dur: 0.5, type: 'sawtooth', vol: 0.07 });
    tone({ freq: 165, freqEnd: 98, dur: 0.45, type: 'sawtooth', vol: 0.05, delay: 0.08 });
  },
  wind() {
    tone({ freq: 220, freqEnd: 330, dur: 0.35, type: 'triangle', vol: 0.12 });
    tone({ freq: 330, freqEnd: 440, dur: 0.3, type: 'triangle', vol: 0.1, delay: 0.3 });
    noise({ dur: 0.5, vol: 0.05, freq: 900, delay: 0.1 });
  },
  lamp() {
    tone({ freq: 196, dur: 0.5, type: 'sine', vol: 0.16 });
    tone({ freq: 294, dur: 0.6, type: 'sine', vol: 0.12, delay: 0.1 });
    tone({ freq: 392, dur: 0.8, type: 'sine', vol: 0.1, delay: 0.2 });
  },
  bell() {
    tone({ freq: 1046, dur: 0.9, type: 'sine', vol: 0.16 });
    tone({ freq: 1568, dur: 0.7, type: 'sine', vol: 0.08, delay: 0.02 });
  },
  thunder() { noise({ dur: 1.4, vol: 0.22, freq: 160 }); },
  win() {
    [523, 659, 784, 1046, 1318].forEach((f, i) =>
      tone({ freq: f, dur: 0.5, type: 'triangle', vol: 0.16, delay: i * 0.14 }));
  },
  deny() { tone({ freq: 160, freqEnd: 110, dur: 0.18, type: 'square', vol: 0.08 }); },
};
