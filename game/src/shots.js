// Deterministic screenshot scenes: ?shot=start|play|end stages a rich, readable frame.
import { startRun } from './world.js';
export function stageShot(name, w) {
  if (name === 'start') { w.screen = 'title'; w.time = 1.2; seedScene(w, 8, 6); return; }
  startRun(w);
  w.elapsed = name === 'end' ? 60 : 34.6;
  w.score = name === 'end' ? 8740 : 6125;
  w.combo = 18; w.maxCombo = 24; w.shattered = 11; w.best = 9200; w.coresGot = name === 'end' ? 41 : 29; w.nearMiss = 7; w.hull = 2;
  w.banner = name === 'play' ? 'WAVE 4 · VOID RAIN' : ''; w.bannerT = name === 'play' ? 1.2 : 0;
  seedScene(w, 16, 14);
  w.player.x = 560; w.player.y = 470; w.player.angle = -0.5; w.player.dashT = 0.15;
  w.player.trail = Array.from({ length: 16 }, (_, i) => ({ x: 560 - i * 17, y: 470 + i * 9, a: -0.5 }));
  w.floaters = [{ x: 690, y: 390, text: '+280', color: '#00f6ff', life: 0.9 }, { x: 430, y: 300, text: 'SHATTER +150', color: '#ff2bd6', life: 0.9 }];
  if (name === 'end') w.screen = 'end';
}
function seedScene(w, cores, shards) {
  w.cores = Array.from({ length: cores }, (_, i) => ({
    x: 90 + ((i * 173) % 1100), y: 120 + ((i * 97) % 500), vx: 0, vy: 60,
    r: i % 5 === 0 ? 17 : 13, spin: i * 0.7, golden: i % 5 === 0, star: i === 3, pulse: i,
  }));
  w.shards = Array.from({ length: shards }, (_, i) => ({
    x: 70 + ((i * 211) % 1140), y: 110 + ((i * 131) % 520), vx: 80, vy: 150,
    r: 14 + (i % 4) * 2, spin: i * 0.9, vr: 2, counted: false,
  }));
  w.particles = Array.from({ length: 42 }, (_, i) => ({
    x: 480 + ((i * 67) % 360), y: 330 + ((i * 43) % 260), vx: 0, vy: 0,
    life: 0.7, max: 0.85, color: ['#00f6ff', '#ff2bd6', '#ffe600'][i % 3], r: 2 + (i % 3),
  }));
}
