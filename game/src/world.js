// World simulation: 60-second run, six 10-second waves, cores, shards, dash, combo, hull.
import { FIELD, PLAYER, RUN_SECONDS, SPAWN, difficultyAt, waveAt } from './config.js';
import { makeRandom } from './random.js';

export function makeWorld(seed = 1) {
  const rng = makeRandom(seed);
  const stars = Array.from({ length: 150 }, () => ({ x: rng.range(0, FIELD.width), y: rng.range(0, FIELD.height), z: rng.range(0.25, 1), r: rng.range(0.7, 2.4) }));
  return {
    rng, stars, screen: 'title', time: 0, elapsed: 0, score: 0, best: 0, combo: 0, maxCombo: 0,
    coresGot: 0, nearMiss: 0, shattered: 0, hull: PLAYER.hull, shake: 0, flash: 0, banner: '', bannerT: 0, hitstop: 0, milestone: 0, newBest: false,
    player: { x: 640, y: 520, vx: 0, vy: 0, angle: -Math.PI / 2, dashT: 0, dashCd: 0, invuln: 0, trail: [] },
    cores: [], shards: [], particles: [], floaters: [], rings: [],
    coreTimer: 0.2, shardTimer: 0.7, starTimer: 4, lastWave: -1, events: [],
  };
}

export function startRun(w) {
  const seed = Math.floor(w.rng.next() * 1e9) + 7;
  Object.assign(w, makeWorld(seed), { screen: 'play', best: w.best });
  for (let i = 0; i < 7; i++) spawnCore(w, true);
  for (let i = 0; i < 5; i++) spawnShard(w, true);
  w.banner = 'WAVE 1 · IGNITION'; w.bannerT = 1.6;
}

function spawnCore(w, anywhere = false) {
  const golden = w.rng.next() < 0.12;
  w.cores.push({
    x: w.rng.range(70, FIELD.width - 70), y: anywhere ? w.rng.range(120, 620) : -30,
    vx: w.rng.range(-35, 35), vy: w.rng.range(55, 105) * difficultyAt(w.elapsed),
    r: golden ? 17 : 13, spin: w.rng.range(0, 6.28), golden, pulse: w.rng.range(0, 6.28),
  });
}
function spawnShard(w, anywhere = false) {
  const edge = Math.floor(w.rng.next() * 3);
  const p = w.player; const speed = w.rng.range(118, 185) * difficultyAt(w.elapsed);
  let x = w.rng.range(40, FIELD.width - 40), y = -35;
  if (anywhere) y = w.rng.range(90, 560);
  else if (edge === 1) { x = -35; y = w.rng.range(90, 620); }
  else if (edge === 2) { x = FIELD.width + 35; y = w.rng.range(90, 620); }
  const aim = Math.atan2(p.y - y, p.x - x) * 0.35 + Math.PI / 2 * 0.65 + w.rng.range(-0.55, 0.55);
  w.shards.push({ x, y, vx: Math.cos(aim) * speed, vy: Math.sin(aim) * speed, r: w.rng.range(13, 21), spin: w.rng.range(0, 6.28), vr: w.rng.range(-3, 3), counted: false });
}
function burst(w, x, y, color, n = 18, power = 260) {
  for (let i = 0; i < n; i++) {
    const a = w.rng.range(0, 6.283), s = w.rng.range(40, power);
    w.particles.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: w.rng.range(0.35, 0.85), max: 0.85, color, r: w.rng.range(1.5, 4) });
  }
}
function floater(w, x, y, text, color) { w.floaters.push({ x, y, text, color, life: 0.95 }); }

export function updateWorld(w, dt, input) {
  if (w.hitstop > 0 && w.screen === 'play') { w.hitstop -= dt; dt *= 0.12; } // impact freeze-frame
  w.time += dt;
  for (const s of w.stars) { s.y += (18 + s.z * 75) * dt * (w.screen === 'play' ? 1.7 : 0.55); if (s.y > FIELD.height + 4) { s.y = -4; s.x = w.rng.range(0, FIELD.width); } }
  w.particles = w.particles.filter((p) => (p.life -= dt) > 0);
  for (const p of w.particles) { p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 0.94; p.vy *= 0.94; }
  w.floaters = w.floaters.filter((f) => (f.life -= dt) > 0);
  for (const f of w.floaters) f.y -= 52 * dt;
  w.rings = w.rings.filter((r) => (r.life -= dt) > 0);
  for (const r of w.rings) r.r += 340 * dt;
  if (w.bannerT > 0) w.bannerT -= dt;
  if (w.shake > 0) w.shake = Math.max(0, w.shake - dt * 26);
  if (w.flash > 0) w.flash = Math.max(0, w.flash - dt * 2.4);
  if (w.screen !== 'play') return;

  w.elapsed += dt;
  const left = RUN_SECONDS - w.elapsed;
  const wave = waveAt(w.elapsed);
  if (wave !== w.lastWave && w.elapsed > 0.2) {
    w.lastWave = wave;
    const names = ['IGNITION','CROSSFIRE','PRISM STORM','VOID RAIN','OVERDRIVE','FINAL FLASH'];
    w.banner = `WAVE ${wave + 1} · ${names[wave]}`; w.bannerT = 1.5; w.events.push('wave');
    for (let i = 0; i < 3 + wave; i++) spawnShard(w);
    w.rings.push({ x: 640, y: 360, r: 30, life: 0.8, color: '#ff2bd6' });
  }
  if (left <= 0 || w.hull <= 0) {
    w.screen = 'end'; w.newBest = w.score > w.best && w.best > 0; w.best = Math.max(w.best, w.score); w.events.push('end');
    burst(w, w.player.x, w.player.y, '#00f6ff', 46, 380); return;
  }

  const p = w.player;
  p.dashCd = Math.max(0, p.dashCd - dt); p.invuln = Math.max(0, p.invuln - dt);
  const axis = input.axis();
  const target = input.pointerTarget(1, 1);
  let mx = axis.x, my = axis.y;
  if (target) { const dx = target.x - p.x, dy = target.y - p.y, d = Math.hypot(dx, dy); if (d > 18) { mx = dx / d; my = dy / d; } }
  if ((mx || my) && input.take(' ', 'shift') && p.dashCd <= 0) {
    p.dashT = PLAYER.dashTime; p.dashCd = PLAYER.dashCooldown; p.invuln = Math.max(p.invuln, PLAYER.dashTime + 0.08);
    w.events.push('dash'); w.rings.push({ x: p.x, y: p.y, r: 18, life: 0.45, color: '#00f6ff' });
  } else input.take(' ', 'shift');
  const speed = p.dashT > 0 ? PLAYER.dashSpeed : PLAYER.speed;
  p.dashT = Math.max(0, p.dashT - dt);
  p.vx += ((mx * speed) - p.vx) * Math.min(1, dt * 11);
  p.vy += ((my * speed) - p.vy) * Math.min(1, dt * 11);
  p.x = Math.max(34, Math.min(FIELD.width - 34, p.x + p.vx * dt));
  p.y = Math.max(96, Math.min(FIELD.height - 38, p.y + p.vy * dt));
  if (Math.hypot(p.vx, p.vy) > 35) p.angle = Math.atan2(p.vy, p.vx);
  p.trail.unshift({ x: p.x, y: p.y, a: p.angle }); p.trail = p.trail.slice(0, 18);

  w.coreTimer -= dt; w.shardTimer -= dt; w.starTimer -= dt;
  if (w.coreTimer <= 0) { spawnCore(w); w.coreTimer = SPAWN.coreEvery / difficultyAt(w.elapsed); }
  if (w.shardTimer <= 0) { spawnShard(w); if (wave >= 3 && w.rng.next() < 0.45) spawnShard(w); w.shardTimer = SPAWN.shardEvery / difficultyAt(w.elapsed); }
  if (w.starTimer <= 0) { w.cores.push({ x: w.rng.range(100, 1180), y: -30, vx: 0, vy: 80, r: 18, spin: 0, golden: true, star: true, pulse: 0 }); w.starTimer = SPAWN.starEvery; }

  for (const c of w.cores) {
    c.spin += dt * 2.6; c.pulse += dt * 5;
    const dx = p.x - c.x, dy = p.y - c.y, d = Math.hypot(dx, dy);
    const magnet = p.dashT > 0 ? 210 : 105;
    if (d < magnet) { c.x += (dx / (d || 1)) * dt * (p.dashT > 0 ? 620 : 300); c.y += (dy / (d || 1)) * dt * (p.dashT > 0 ? 620 : 300); }
    else { c.x += c.vx * dt; c.y += c.vy * dt; }
    if (d < PLAYER.radius + c.r + 4) {
      c.dead = true; w.combo += 1; w.maxCombo = Math.max(w.maxCombo, w.combo); w.coresGot += 1;
      if (w.combo >= 10 && w.combo % 10 === 0 && w.combo > w.milestone) { w.milestone = w.combo; floater(w, p.x, p.y - 70, `COMBO ×${w.combo} ON FIRE`, '#ffe600'); w.rings.push({ x: p.x, y: p.y, r: 24, life: 0.6, color: '#ffe600' }); w.events.push('milestone'); }
      const gain = (c.star ? 500 : c.golden ? 250 : 100) + Math.min(400, w.combo * 10);
      w.score += gain; floater(w, c.x, c.y - 18, `+${gain}`, c.golden ? '#ffe600' : '#00f6ff');
      burst(w, c.x, c.y, c.golden ? '#ffe600' : '#00f6ff', c.golden ? 30 : 18);
      if (c.star && w.hull < 3) { w.hull += 1; floater(w, p.x, p.y - 44, '+HULL', '#39ff88'); }
      w.events.push(c.golden ? 'gold' : 'core');
    }
    if (c.y > FIELD.height + 45) { c.dead = true; if (!c.golden) w.combo = 0; }
  }
  w.cores = w.cores.filter((c) => !c.dead);

  for (const s of w.shards) {
    s.x += s.vx * dt; s.y += s.vy * dt; s.spin += s.vr * dt;
    const d = Math.hypot(p.x - s.x, p.y - s.y);
    if (!s.counted && d < 72 && d > 40 && p.dashT > 0) {
      s.counted = true; w.nearMiss += 1; w.score += 75; floater(w, s.x, s.y - 16, 'NEAR MISS +75', '#ff2bd6'); w.events.push('near');
    }
    if (d < PLAYER.radius + s.r - 7) {
      if (p.dashT > 0) {
        s.dead = true; w.score += 150; w.combo += 2; w.shattered += 1; w.hitstop = 0.045; w.shake = Math.max(w.shake, 5); floater(w, s.x, s.y, 'SHATTER +150', '#ff2bd6');
        w.rings.push({ x: s.x, y: s.y, r: 12, life: 0.4, color: '#ff3355' });
        burst(w, s.x, s.y, '#ff3355', 28, 340); w.events.push('shatter');
      } else if (p.invuln <= 0) {
        s.dead = true; w.hull -= 1; w.combo = 0; p.invuln = 1.25; w.shake = 15; w.flash = 0.75;
        floater(w, p.x, p.y - 42, 'HULL BREACH', '#ff3355'); burst(w, p.x, p.y, '#ff3355', 34, 360); w.events.push('hit');
      }
    }
    if (s.x < -70 || s.x > FIELD.width + 70 || s.y < -80 || s.y > FIELD.height + 80) s.dead = true;
  }
  w.shards = w.shards.filter((s) => !s.dead);
  w.score += Math.round(dt * 12 * (1 + wave * 0.35));
}
