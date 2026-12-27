// PRISM RUSH 60 — every tuning number and neon colour in one place.
export const FIELD = { width: 1280, height: 720 };
export const RUN_SECONDS = 60;
export const COLORS = {
  bg: '#05020f', deep: '#0d0630', grid: '#1c0f4d', cyan: '#00f6ff', magenta: '#ff2bd6',
  violet: '#8b5cff', gold: '#ffe600', red: '#ff3355', green: '#39ff88', white: '#ffffff',
  dim: '#9d8cff',
};
export const PLAYER = { radius: 22, speed: 520, dashSpeed: 980, dashTime: 0.22, dashCooldown: 1.15, hull: 3 };
export const SPAWN = { coreEvery: 0.85, shardEvery: 0.78, starEvery: 7.5 };
export const WAVE_NAMES = ['IGNITION', 'CROSSFIRE', 'PRISM STORM', 'VOID RAIN', 'OVERDRIVE', 'FINAL FLASH'];
export function waveAt(elapsed) { return Math.min(5, Math.floor(elapsed / 10)); }
// Gentle first waves to learn, steep final flash: 1.0 -> ~2.75 by 60s.
export function difficultyAt(elapsed) { return 1 + Math.pow(Math.min(60, elapsed) / 60, 1.55) * 1.75; }
