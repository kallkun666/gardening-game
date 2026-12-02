// Keyboard and pointer input. One-shot presses (confirm, pause, end day, tool keys) are
// queued as bit flags and taken once by the loop, so a press between two frames is never
// lost and never counted twice. Pointer moves track the hovered plot and the toolbar.
import { FIELD, GARDEN, PANEL, TOOLS } from './config.js';

export const ACTION_CONFIRM = 1;
export const ACTION_PAUSE = 2;
export const ACTION_END_DAY = 4;
export const ACTION_SELL = 8;

function scaleOf(canvas) {
  return canvas.width / FIELD.width;
}

function toField(canvas, clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  const s = scaleOf(canvas);
  return { x: (clientX - rect.left) / s, y: (clientY - rect.top) / s };
}

export function plotAtPoint(x, y) {
  if (x < GARDEN.x || y < GARDEN.y) return null;
  const col = Math.floor((x - GARDEN.x) / (GARDEN.plotW + GARDEN.gap));
  const row = Math.floor((y - GARDEN.y) / (GARDEN.plotH + GARDEN.gap));
  if (col < 0 || col >= GARDEN.cols || row < 0 || row >= GARDEN.rows) return null;
  const px = GARDEN.x + col * (GARDEN.plotW + GARDEN.gap);
  const py = GARDEN.y + row * (GARDEN.plotH + GARDEN.gap);
  if (x > px + GARDEN.plotW || y > py + GARDEN.plotH) return null;
  return { col, row };
}

function toolbarAtPoint(x, y) {
  const slotW = 64;
  const gap = 8;
  const total = TOOLS.length * slotW + (TOOLS.length - 1) * gap;
  const x0 = (FIELD.width - total) / 2;
  if (y < 656 || y > 712 || x < x0 - 16 || x > x0 + total + 16) return -1;
  const i = Math.floor((x - x0) / (slotW + gap));
  if (i < 0 || i >= TOOLS.length) return -1;
  const sx = x0 + i * (slotW + gap);
  return x >= sx && x <= sx + slotW ? i : -1;
}

function seedRowAtPoint(x, y) {
  if (x < PANEL.x || x > PANEL.x + PANEL.w) return -1;
  const y0 = PANEL.y + 176 + 44;
  if (y < y0 - 16) return -1;
  const i = Math.floor((y - (y0 - 16)) / 28);
  return i >= 0 && i < 5 ? i : -1;
}

export function createInput(canvas, world) {
  let actions = 0;
  let clickPlot = null;
  let clickTool = -1;
  let clickSeed = -1;
  let clickSell = false;
  let clickEndDay = false;

  function pointerPos(event) {
    return toField(canvas, event.clientX, event.clientY);
  }

  window.addEventListener('keydown', (event) => {
    const state = world.state;
    if (event.code === 'Space' || event.code === 'Enter') {
      if (!event.repeat) actions |= ACTION_CONFIRM;
      event.preventDefault();
    } else if (event.code === 'KeyP' || event.code === 'Escape') {
      if (!event.repeat) actions |= ACTION_PAUSE;
      event.preventDefault();
    } else if (event.code === 'KeyE') {
      if (!event.repeat) actions |= ACTION_END_DAY;
    } else if (event.code === 'KeyM') {
      if (!event.repeat) state.toggleMute = true;
    } else if (event.code === 'KeyR') {
      if (!event.repeat) state.restart = true;
    } else if (event.code.startsWith('Digit')) {
      const n = Number(event.code.slice(5));
      if (n >= 1 && n <= TOOLS.length) state.tool = n - 1;
    } else if (event.code.startsWith('Arrow')) {
      const c = state.cursor;
      if (event.code === 'ArrowLeft') c.col = Math.max(0, c.col - 1);
      else if (event.code === 'ArrowRight') c.col = Math.min(GARDEN.cols - 1, c.col + 1);
      else if (event.code === 'ArrowUp') c.row = Math.max(0, c.row - 1);
      else if (event.code === 'ArrowDown') c.row = Math.min(GARDEN.rows - 1, c.row + 1);
      state.kb = true;
      event.preventDefault();
    }
  });
  window.addEventListener('blur', () => {
    world.state.mouse.down = false;
  });

  canvas.addEventListener('pointermove', (event) => {
    const p = pointerPos(event);
    world.state.mouse.x = p.x;
    world.state.mouse.y = p.y;
    world.state.hover = plotAtPoint(p.x, p.y);
    world.state.kb = false;
  });
  canvas.addEventListener('pointerdown', (event) => {
    const p = pointerPos(event);
    world.state.mouse.x = p.x;
    world.state.mouse.y = p.y;
    world.state.mouse.down = true;
    world.state.kb = false;
    const plot = plotAtPoint(p.x, p.y);
    const tool = toolbarAtPoint(p.x, p.y);
    const seed = seedRowAtPoint(p.x, p.y);
    // Sell button (harvest panel).
    const sellX = PANEL.x + PANEL.w - 150;
    const sellY = PANEL.y + 376 + 156;
    if (p.x >= sellX && p.x <= sellX + 136 && p.y >= sellY && p.y <= sellY + 32) clickSell = true;
    // End Day button (top bar).
    if (p.x >= 1108 && p.x <= 1248 && p.y >= 16 && p.y <= 48) clickEndDay = true;
    if (plot) clickPlot = plot;
    else if (tool >= 0) clickTool = tool;
    else if (seed >= 0) clickSeed = seed;
  });
  window.addEventListener('pointerup', () => {
    world.state.mouse.down = false;
  });

  return {
    takeActions() {
      const taken = actions;
      actions = 0;
      return taken;
    },
    takeClicks() {
      const out = { plot: clickPlot, tool: clickTool, seed: clickSeed, sell: clickSell, endDay: clickEndDay };
      clickPlot = null;
      clickTool = -1;
      clickSeed = -1;
      clickSell = false;
      clickEndDay = false;
      return out;
    },
    clickEndDay() {
      const v = clickEndDay;
      clickEndDay = false;
      return v;
    },
  };
}
