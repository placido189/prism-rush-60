// Tiny WebAudio synth: no assets, starts on first user gesture.
let ctx = null;
export function beep(kind, combo = 0) {
  try {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    const lift = 1 + Math.min(24, combo) * 0.012; // pitch climbs with your combo
    const notes = { core: [880, 1320], gold: [1046, 1568, 2093], dash: [220, 660], hit: [160, 70], shatter: [1400, 500, 240], wave: [523, 784, 1046], end: [784, 523, 392, 784], near: [1174, 1568], milestone: [784, 1046, 1318, 1568] };
    const seq = notes[kind] || notes.core;
    seq.forEach((f, i) => {
      const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + i * 0.07;
      o.type = kind === 'hit' || kind === 'shatter' ? 'sawtooth' : 'triangle'; o.frequency.setValueAtTime(f * lift, t);
      if (kind === 'dash') o.frequency.exponentialRampToValueAtTime(f * 2.4, t + 0.16);
      g.gain.setValueAtTime(kind === 'hit' ? 0.2 : 0.11, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
      o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + 0.24);
    });
  } catch { /* sound is optional */ }
}
