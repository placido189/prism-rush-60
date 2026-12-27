// PRISM RUSH 60 entry: fixed-step loop, responsive canvas, title/play/end state machine.
// ?shot=start|play|end&seed=N stages a deterministic screenshot scene (window.__shotReady).
import { FIELD } from './config.js';
import { makeInput } from './input.js';
import { makeWorld, startRun, updateWorld } from './world.js';
import { render } from './render.js';
import { stageShot } from './shots.js';
import { beep } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');
const params = new URLSearchParams(location.search);
const world = makeWorld(Number(params.get('seed') || 1));
const input = makeInput(canvas);
const shot = params.get('shot');

function resize() {
  const dpr = Math.min(2, devicePixelRatio || 1);
  canvas.width = innerWidth * dpr; canvas.height = innerHeight * dpr;
}
addEventListener('resize', resize); resize();

function draw() {
  const scale = Math.min(canvas.width / FIELD.width, canvas.height / FIELD.height);
  ctx.setTransform(scale, 0, 0, scale, (canvas.width - FIELD.width * scale) / 2, (canvas.height - FIELD.height * scale) / 2);
  render(ctx, world);
}

if (shot) {
  stageShot(shot, world); draw(); draw(); window.__shotReady = true;
} else {
  let last = performance.now(), acc = 0;
  function frame(now) {
    acc += Math.min(0.1, (now - last) / 1000); last = now;
    while (acc >= 1 / 60) {
      if (world.screen !== 'play' && input.take('enter', ' ', 'r')) { startRun(world); beep('wave'); }
      else if (world.screen === 'play' && input.take('r')) startRun(world);
      updateWorld(world, 1 / 60, input);
      for (const e of world.events.splice(0)) beep(e, world.combo);
      input.clearFrame(); acc -= 1 / 60;
    }
    draw();
    status.textContent = world.screen === 'play'
      ? `Score ${world.score}, ${Math.max(0, 60 - world.elapsed).toFixed(0)} seconds left, hull ${world.hull}`
      : world.screen === 'title' ? 'Prism Rush 60 title screen. Press Enter to launch.' : `Run complete. Score ${world.score}. Press Enter to restart.`;
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
