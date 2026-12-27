// Tiny WebAudio synth: no assets, starts on first user gesture.
let ctx = null;
export function beep(kind) {
  try {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    const notes = { core: [880, 1320], gold: [1046, 1568, 2093], dash: [220, 660], hit: [160, 70], shatter: [1400, 500], wave: [523, 784, 1046], end: [784, 523, 392], near: [1174, 1568] };
    const seq = notes[kind] || notes.core;
    seq.forEach((f, i) => {
      const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + i * 0.07;
      o.type = kind === 'hit' ? 'sawtooth' : 'triangle'; o.frequency.setValueAtTime(f, t);
      g.gain.setValueAtTime(0.12, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
      o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + 0.24);
    });
  } catch { /* sound is optional */ }
}
