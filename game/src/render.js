// Canvas rendering: neon grid void, glowing prism ship, cores, shards, HUD, title and game-over.
import { COLORS, FIELD, RUN_SECONDS, WAVE_NAMES, waveAt } from './config.js';

function glow(ctx, color, blur, fn) { ctx.save(); ctx.shadowColor = color; ctx.shadowBlur = blur; fn(); ctx.restore(); }
function poly(ctx, x, y, r, sides, rot) {
  ctx.beginPath();
  for (let i = 0; i < sides; i++) { const a = rot + (i / sides) * Math.PI * 2; const px = x + Math.cos(a) * r, py = y + Math.sin(a) * r; i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); }
  ctx.closePath();
}
function text(ctx, str, x, y, size, color, align = 'center', weight = 900) {
  ctx.save(); ctx.font = `${weight} ${size}px system-ui, Arial, sans-serif`; ctx.textAlign = align; ctx.textBaseline = 'middle';
  ctx.shadowColor = color; ctx.shadowBlur = size > 30 ? 24 : 10; ctx.fillStyle = color; ctx.fillText(str, x, y); ctx.restore();
}

export function render(ctx, w) {
  const { width: W, height: H } = FIELD;
  ctx.save();
  if (w.shake) ctx.translate((Math.random() - 0.5) * w.shake, (Math.random() - 0.5) * w.shake);
  const g = ctx.createRadialGradient(640, 330, 60, 640, 360, 850);
  g.addColorStop(0, '#1b0750'); g.addColorStop(0.45, '#0a0430'); g.addColorStop(1, COLORS.bg);
  ctx.fillStyle = g; ctx.fillRect(-30, -30, W + 60, H + 60);
  // perspective neon grid floor
  ctx.strokeStyle = 'rgba(0,246,255,0.16)'; ctx.lineWidth = 1;
  for (let i = 0; i <= 16; i++) { const x = i * 80; ctx.beginPath(); ctx.moveTo(x, 470); ctx.lineTo(640 + (x - 640) * 2.1, H); ctx.stroke(); }
  for (let i = 0; i < 9; i++) { const y = 470 + i * i * 3.4 + ((w.time * 46) % 18); ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
  ctx.strokeStyle = 'rgba(255,43,214,0.20)';
  for (let x = 0; x <= W; x += 80) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 470); ctx.stroke(); }
  for (let y = 0; y <= 470; y += 58) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
  // giant ring planet
  glow(ctx, COLORS.magenta, 42, () => { ctx.strokeStyle = 'rgba(255,43,214,0.55)'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(1040, 150, 92, 0, 6.283); ctx.stroke(); });
  glow(ctx, COLORS.cyan, 30, () => { ctx.strokeStyle = 'rgba(0,246,255,0.7)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(1040, 150, 168, 42, -0.32, 0, 6.283); ctx.stroke(); });
  for (const s of w.stars) { ctx.globalAlpha = 0.35 + s.z * 0.65; ctx.fillStyle = s.z > 0.8 ? '#fff' : COLORS.dim; ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, 6.283); ctx.fill(); }
  ctx.globalAlpha = 1;

  for (const r of w.rings) glow(ctx, r.color, 24, () => { ctx.globalAlpha = Math.max(0, r.life); ctx.strokeStyle = r.color; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(r.x, r.y, r.r, 0, 6.283); ctx.stroke(); ctx.globalAlpha = 1; });

  for (const c of w.cores) {
    const color = c.golden ? COLORS.gold : COLORS.cyan; const r = c.r + Math.sin(c.pulse) * 2;
    glow(ctx, color, 28, () => { ctx.fillStyle = color; poly(ctx, c.x, c.y, r, 4, c.spin); ctx.fill(); });
    ctx.fillStyle = '#fff'; poly(ctx, c.x, c.y, r * 0.42, 4, c.spin); ctx.fill();
    if (c.star) text(ctx, '★', c.x, c.y - 30, 20, COLORS.gold);
  }
  for (const s of w.shards) {
    glow(ctx, COLORS.red, 26, () => { ctx.fillStyle = '#2a0214'; ctx.strokeStyle = COLORS.red; ctx.lineWidth = 3; poly(ctx, s.x, s.y, s.r, 3, s.spin); ctx.fill(); ctx.stroke(); });
    ctx.fillStyle = COLORS.red; poly(ctx, s.x, s.y, s.r * 0.38, 3, s.spin + 0.5); ctx.fill();
  }
  // player trail + ship
  const p = w.player;
  p.trail.forEach((t, i) => { ctx.globalAlpha = 0.34 * (1 - i / 18); ctx.fillStyle = i % 2 ? COLORS.magenta : COLORS.cyan; poly(ctx, t.x, t.y, 20 - i * 0.7, 3, t.a); ctx.fill(); });
  ctx.globalAlpha = 1;
  if (!(p.invuln > 0 && p.dashT <= 0 && Math.floor(w.time * 14) % 2)) {
    glow(ctx, COLORS.cyan, 34, () => {
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.angle);
      ctx.fillStyle = '#eaffff'; ctx.strokeStyle = COLORS.cyan; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(34, 0); ctx.lineTo(-22, -21); ctx.lineTo(-12, 0); ctx.lineTo(-22, 21); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = COLORS.magenta; ctx.beginPath(); ctx.moveTo(16, 0); ctx.lineTo(-8, -9); ctx.lineTo(-4, 0); ctx.lineTo(-8, 9); ctx.closePath(); ctx.fill();
      ctx.restore();
    });
    glow(ctx, COLORS.gold, 22, () => { ctx.strokeStyle = 'rgba(255,230,0,0.85)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(p.x, p.y, 34 + Math.sin(w.time * 6) * 3, 0, 6.283); ctx.stroke(); });
  }
  for (const pt of w.particles) { ctx.globalAlpha = Math.max(0, pt.life / pt.max); ctx.fillStyle = pt.color; ctx.beginPath(); ctx.arc(pt.x, pt.y, pt.r, 0, 6.283); ctx.fill(); }
  ctx.globalAlpha = 1;
  for (const f of w.floaters) text(ctx, f.text, f.x, f.y, 22, f.color);

  if (w.screen === 'title') drawTitle(ctx, w);
  else if (w.screen === 'play') drawHud(ctx, w);
  else drawEnd(ctx, w);
  if (w.flash > 0) { ctx.fillStyle = `rgba(255,51,85,${w.flash * 0.32})`; ctx.fillRect(0, 0, W, H); }
  // vignette
  const v = ctx.createRadialGradient(640, 360, 420, 640, 360, 820); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,0.55)');
  ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);
  ctx.restore();
}

function drawTitle(ctx, w) {
  text(ctx, 'PRISM RUSH', 640, 168, 104, COLORS.cyan);
  text(ctx, '60', 640, 272, 92, COLORS.magenta);
  text(ctx, 'COLLECT CORES · SHATTER SHARDS · SURVIVE THE WAVES', 640, 352, 25, '#ffffff');
  const pulse = 1 + Math.sin(w.time * 5) * 0.035;
  ctx.save(); ctx.translate(640, 438); ctx.scale(pulse, pulse);
  ctx.fillStyle = 'rgba(255,43,214,0.92)'; ctx.shadowColor = COLORS.magenta; ctx.shadowBlur = 30;
  ctx.beginPath(); ctx.roundRect(-230, -36, 460, 72, 36); ctx.fill(); ctx.restore();
  text(ctx, '▶  PRESS ENTER TO LAUNCH', 640, 438, 30, '#ffffff');
  text(ctx, 'ARROWS / WASD  STEER        SPACE  DASH (INVINCIBLE + SHATTER)', 640, 528, 24, COLORS.gold);
  text(ctx, 'DASH THROUGH RED SHARDS · NEAR MISSES PAY · GOLD STARS REPAIR HULL', 640, 572, 21, COLORS.dim);
  legend(ctx, 300, 630, COLORS.cyan, '= CORE +100'); legend(ctx, 560, 630, COLORS.red, '= SHARD: DASH IT'); legend(ctx, 880, 630, COLORS.gold, '= STAR +HULL');
  text(ctx, w.best ? `BEST ${w.best.toLocaleString()} · BEAT IT` : '6 WAVES · 60 SECONDS · ONE MORE RUN?', 640, 678, 20, COLORS.green);
}

function drawHud(ctx, w) {
  const left = Math.max(0, RUN_SECONDS - w.elapsed); const wave = waveAt(w.elapsed);
  ctx.fillStyle = 'rgba(5,2,20,0.72)'; ctx.fillRect(0, 0, FIELD.width, 78);
  ctx.fillStyle = COLORS.cyan; ctx.fillRect(0, 78, FIELD.width * (left / RUN_SECONDS), 5);
  text(ctx, `SCORE ${w.score.toLocaleString()}`, 28, 38, 34, '#ffffff', 'left');
  text(ctx, `${left.toFixed(1)}s`, 640, 38, 44, left < 10 ? COLORS.red : COLORS.gold);
  text(ctx, `COMBO ×${w.combo}`, 1252, 30, 28, COLORS.magenta, 'right');
  text(ctx, `WAVE ${wave + 1}/6 ${WAVE_NAMES[wave]}`, 1252, 60, 19, COLORS.dim, 'right');
  for (let i = 0; i < 3; i++) text(ctx, i < w.hull ? '◆' : '◇', 42 + i * 38, 112, 30, i < w.hull ? COLORS.green : '#554477', 'left');
  const dashReady = w.player.dashCd <= 0;
  text(ctx, dashReady ? 'DASH READY [SPACE]' : 'DASH CHARGING…', 28, 682, 21, dashReady ? COLORS.cyan : COLORS.dim, 'left');
  text(ctx, `CORES ${w.coresGot}   NEAR MISS ${w.nearMiss}`, 1252, 682, 21, COLORS.dim, 'right');
  if (w.bannerT > 0) {
    ctx.globalAlpha = Math.min(1, w.bannerT);
    text(ctx, w.banner, 640, 150, 52, COLORS.magenta); ctx.globalAlpha = 1;
  }
  if (w.elapsed < 6 && w.bannerT <= 0) text(ctx, w.elapsed < 3 ? 'STEER INTO CYAN CORES' : 'SPACE = DASH: INVINCIBLE, SHATTERS RED SHARDS', 640, 150, 27, '#ffffff');
  if (w.combo >= 10) text(ctx, 'ON FIRE', 1252, 92, 19, COLORS.gold, 'right');
  if (left < 5.05 && left > 0) text(ctx, String(Math.ceil(left)), 640, 300, 110, COLORS.red);
}

function drawEnd(ctx, w) {
  ctx.fillStyle = 'rgba(5,2,20,0.58)'; ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  text(ctx, w.hull <= 0 ? 'SHIP DOWN' : 'TIME! RUN COMPLETE', 640, 150, 72, w.hull <= 0 ? COLORS.red : COLORS.green);
  text(ctx, w.score.toLocaleString(), 640, 262, 104, COLORS.gold);
  text(ctx, `CORES ${w.coresGot}    SHATTERED ${w.shattered || 0}    MAX COMBO ×${w.maxCombo}    NEAR MISSES ${w.nearMiss}`, 640, 360, 27, '#ffffff');
  if (w.newBest) text(ctx, '★ NEW BEST ★', 640, 212, 26, COLORS.green);
  else if (w.best) text(ctx, `BEST ${w.best.toLocaleString()}`, 640, 212, 22, COLORS.dim);
  const rank = w.score > 9000 ? 'S — PRISM LEGEND' : w.score > 6500 ? 'A — NEON ACE' : w.score > 4200 ? 'B — VOID RUNNER' : w.score > 2200 ? 'C — ROOKIE SPARK' : 'D — KEEP DASHING';
  text(ctx, `RANK  ${rank}`, 640, 424, 36, COLORS.cyan);
  ctx.save(); ctx.fillStyle = 'rgba(0,246,255,0.92)'; ctx.shadowColor = COLORS.cyan; ctx.shadowBlur = 28;
  ctx.beginPath(); ctx.roundRect(410, 486, 460, 72, 36); ctx.fill(); ctx.restore();
  text(ctx, '↻  ENTER — RUN IT BACK', 640, 522, 30, '#04121a');
  text(ctx, 'TIP: DASH IS YOUR WEAPON — SHATTER SHARDS, DON’T JUST DODGE THEM', 640, 620, 22, COLORS.dim);
}

function legend(ctx, x, y, color, label) {
  glow(ctx, color, 18, () => { ctx.fillStyle = color; poly(ctx, x, y, 13, color === COLORS.red ? 3 : 4, 0.6); ctx.fill(); });
  text(ctx, label, x + 22, y, 19, '#ffffff', 'left');
}
