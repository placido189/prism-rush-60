// Keyboard + pointer input: arrows/WASD steer, Space dashes, Enter starts/restarts.
export function makeInput(canvas) {
  const keys = new Set(); let pressed = new Set(); let pointer = null;
  const down = (e) => {
    const k = e.key.toLowerCase();
    if (['arrowup','arrowdown','arrowleft','arrowright',' '].includes(k)) e.preventDefault();
    if (!keys.has(k)) pressed.add(k);
    keys.add(k);
  };
  const up = (e) => keys.delete(e.key.toLowerCase());
  addEventListener('keydown', down); addEventListener('keyup', up);
  canvas.addEventListener('pointerdown', (e) => { pointer = { x: e.clientX, y: e.clientY }; pressed.add('enter'); });
  canvas.addEventListener('pointermove', (e) => { if (pointer) pointer = { x: e.clientX, y: e.clientY }; });
  addEventListener('pointerup', () => { pointer = null; });
  return {
    axis() {
      let x = (keys.has('arrowright') || keys.has('d') ? 1 : 0) - (keys.has('arrowleft') || keys.has('a') ? 1 : 0);
      let y = (keys.has('arrowdown') || keys.has('s') ? 1 : 0) - (keys.has('arrowup') || keys.has('w') ? 1 : 0);
      const m = Math.hypot(x, y) || 1; return { x: x / m, y: y / m, active: x !== 0 || y !== 0 };
    },
    take(...names) { const hit = names.some((n) => pressed.has(n)); names.forEach((n) => pressed.delete(n)); return hit; },
    clearFrame() { pressed = new Set(); },
    pointerTarget(scaleX, scaleY) { return pointer ? { x: pointer.x * scaleX, y: pointer.y * scaleY } : null; },
  };
}
