// Everything the eye sees, drawn on one canvas. No rules here, only paint: the sky and
// hills, the garden beds with crops at five growth stages, the watering can in the player's
// hand, the season calendar, the seed and harvest inventories, the toolbar and the screens.
import { CROPS, FIELD, FONT, GARDEN, GOAL_COINS, PALETTE, PANEL, SEASON, TOOLBAR, TOOLS, WEATHER } from './config.js';

export const SCREEN_TITLE = 0;
export const SCREEN_PLAY = 1;
export const SCREEN_PAUSED = 2;
export const SCREEN_OVER = 3;

function rrect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, str, x, y, size, color, align = 'left', weight = '600') {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px ${FONT}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(str, x, y);
}

function panel(ctx, x, y, w, h, title) {
  ctx.fillStyle = PALETTE.panel;
  rrect(ctx, x, y, w, h, 12);
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 2;
  ctx.stroke();
  if (title) {
    ctx.fillStyle = PALETTE.text;
    ctx.font = `700 17px ${FONT}`;
    ctx.textAlign = 'left';
    ctx.fillText(title, x + 14, y + 26);
    ctx.strokeStyle = PALETTE.panelEdge;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x + 14, y + 34);
    ctx.lineTo(x + w - 14, y + 34);
    ctx.stroke();
  }
}

/** A watering can, drawn at (x, y) as its handle point, tilted by `tilt` radians. */
function drawCan(ctx, x, y, scale, tilt) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(tilt);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#5d8a3c';
  rrect(ctx, -16, -14, 32, 26, 6);
  ctx.fill();
  ctx.strokeStyle = '#3f6128';
  ctx.lineWidth = 2;
  ctx.stroke();
  // Spout with rose head.
  ctx.strokeStyle = '#5d8a3c';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(14, -6);
  ctx.lineTo(30, -20);
  ctx.stroke();
  ctx.fillStyle = '#7fb069';
  ctx.beginPath();
  ctx.arc(33, -22, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#3f6128';
  for (let i = 0; i < 3; i += 1) {
    ctx.beginPath();
    ctx.arc(30 + i * 3, -18 + i * 2, 1.2, 0, Math.PI * 2);
    ctx.fill();
  }
  // Handle.
  ctx.strokeStyle = '#3f6128';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(-18, 0, 10, Math.PI * 0.6, Math.PI * 1.5);
  ctx.stroke();
  ctx.restore();
}

function drawCrop(ctx, crop, stage, x, y, sway, t) {
  const c = CROPS[crop];
  const s = 1 + 0.04 * Math.sin(t * 2 + x * 0.05);
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.rotate(sway * 0.05);
  if (stage === 0) {
    ctx.fillStyle = '#7a4a21';
    for (const [dx, dy] of [[-10, 0], [0, -3], [10, 1]]) {
      ctx.beginPath();
      ctx.arc(dx, dy, 3, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (stage === 1) {
    ctx.strokeStyle = c.leaf;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -12);
    ctx.stroke();
    ctx.fillStyle = c.leaf;
    for (const dir of [-1, 1]) {
      ctx.beginPath();
      ctx.ellipse(dir * 7, -10, 7, 3.5, dir * 0.6, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (stage === 2) {
    ctx.strokeStyle = c.leaf;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -24);
    ctx.stroke();
    ctx.fillStyle = c.leaf;
    for (const [dx, dy, r] of [[-9, -14, 0.7], [9, -18, -0.7], [0, -26, 0]]) {
      ctx.beginPath();
      ctx.ellipse(dx, dy, 9, 4, r, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (stage === 3) {
    ctx.strokeStyle = c.leaf;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -34);
    ctx.stroke();
    ctx.fillStyle = c.leaf;
    for (const [dx, dy, r] of [[-13, -18, 0.8], [13, -24, -0.8], [-8, -30, 0.4], [8, -32, -0.4]]) {
      ctx.beginPath();
      ctx.ellipse(dx, dy, 11, 5, r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = c.top;
    ctx.beginPath();
    ctx.arc(0, -38, 4, 0, Math.PI * 2);
    ctx.fill();
  } else {
    if (crop === 0) {
      // Carrot: leafy tops with orange shoulders peeking out.
      ctx.strokeStyle = c.leaf;
      ctx.lineWidth = 4;
      for (const dx of [-8, 0, 8]) {
        ctx.beginPath();
        ctx.moveTo(dx, 0);
        ctx.quadraticCurveTo(dx + 3, -22, dx - 2, -34);
        ctx.stroke();
      }
      ctx.fillStyle = c.fruit;
      ctx.beginPath();
      ctx.moveTo(-12, 0);
      ctx.lineTo(12, 0);
      ctx.lineTo(7, 14);
      ctx.lineTo(-7, 14);
      ctx.closePath();
      ctx.fill();
    } else if (crop === 1) {
      // Tomato: bush with red fruits.
      ctx.fillStyle = c.leaf;
      for (const [dx, dy] of [[-12, -8], [10, -14], [0, -24]]) {
        ctx.beginPath();
        ctx.ellipse(dx, dy, 13, 8, dx * 0.04, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = c.fruit;
      for (const [dx, dy] of [[-8, -4], [9, -10], [2, -20]]) {
        ctx.beginPath();
        ctx.arc(dx, dy, 6.5, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (crop === 2) {
      // Pumpkin: sprawling vine with one big pumpkin.
      ctx.strokeStyle = c.leaf;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(-20, 0);
      ctx.quadraticCurveTo(0, -14, 22, -2);
      ctx.stroke();
      ctx.fillStyle = c.fruit;
      ctx.beginPath();
      ctx.ellipse(4, -6, 17, 13, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#c96a12';
      ctx.lineWidth = 2;
      for (const dx of [-7, 0, 7]) {
        ctx.beginPath();
        ctx.moveTo(4 + dx, -18);
        ctx.quadraticCurveTo(4 + dx * 0.7, -6, 4 + dx, 6);
        ctx.stroke();
      }
    } else if (crop === 3) {
      // Sunflower: tall stem, big yellow bloom.
      ctx.strokeStyle = c.leaf;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, -46);
      ctx.stroke();
      ctx.fillStyle = c.leaf;
      ctx.beginPath();
      ctx.ellipse(-10, -24, 10, 4.5, 0.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = c.fruit;
      for (let i = 0; i < 10; i += 1) {
        const a = (i / 10) * Math.PI * 2;
        ctx.beginPath();
        ctx.ellipse(Math.cos(a) * 15, -50 + Math.sin(a) * 15, 7, 3.5, a, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = c.top;
      ctx.beginPath();
      ctx.arc(0, -50, 10, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // Strawberry: low bush with red berries.
      ctx.fillStyle = c.leaf;
      for (const [dx, dy] of [[-12, -6], [11, -10], [0, -16]]) {
        ctx.beginPath();
        ctx.ellipse(dx, dy, 12, 7, dx * 0.03, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = c.fruit;
      for (const [dx, dy] of [[-9, 0], [10, -4], [1, -12]]) {
        ctx.beginPath();
        ctx.arc(dx, dy, 5, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    // Ready sparkle.
    const tw = 0.5 + 0.5 * Math.sin(t * 5 + x);
    ctx.fillStyle = `rgba(255, 240, 140, ${0.4 + 0.6 * tw})`;
    ctx.beginPath();
    ctx.arc(-18, -34, 2.5, 0, Math.PI * 2);
    ctx.arc(18, -28, 2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawWeed(ctx, x, y, t) {
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = '#6d7a4a';
  ctx.lineWidth = 3;
  for (let i = -2; i <= 2; i += 1) {
    const sway = Math.sin(t * 1.5 + i) * 2;
    ctx.beginPath();
    ctx.moveTo(i * 6, 0);
    ctx.quadraticCurveTo(i * 6 + sway, -16, i * 7 + sway * 2, -26 - Math.abs(i) * -2);
    ctx.stroke();
  }
  ctx.restore();
}

function drawPlot(ctx, state, col, row) {
  const p = state.plots[row * GARDEN.cols + col];
  const x = GARDEN.x + col * (GARDEN.plotW + GARDEN.gap);
  const y = GARDEN.y + row * (GARDEN.plotH + GARDEN.gap);
  const cx = x + GARDEN.plotW / 2;
  const base = y + GARDEN.plotH - 14;
  // Bed.
  ctx.fillStyle = p.tilled ? (p.watered ? PALETTE.soilWet : PALETTE.soilDry) : '#b8a06a';
  rrect(ctx, x, y, GARDEN.plotW, GARDEN.plotH, 8);
  ctx.fill();
  ctx.strokeStyle = PALETTE.bedEdge;
  ctx.lineWidth = 2;
  ctx.stroke();
  if (p.tilled) {
    // Furrows.
    ctx.strokeStyle = 'rgba(0,0,0,0.18)';
    ctx.lineWidth = 2;
    for (let i = 1; i <= 3; i += 1) {
      const fy = y + (GARDEN.plotH / 4) * i;
      ctx.beginPath();
      ctx.moveTo(x + 8, fy);
      ctx.lineTo(x + GARDEN.plotW - 8, fy);
      ctx.stroke();
    }
    if (p.watered) {
      ctx.fillStyle = 'rgba(120,180,230,0.5)';
      for (const [dx, dy] of [[-24, -30], [14, -44], [26, -18]]) {
        ctx.beginPath();
        ctx.ellipse(cx + dx, base + dy, 5, 2.5, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
  if (p.weed) drawWeed(ctx, cx, base, state.time);
  else if (p.crop >= 0) {
    const sway = Math.sin(state.time * 1.2 + col * 1.7 + row);
    drawCrop(ctx, p.crop, p.stage, cx, base, sway, state.time);
    // Growth dots under a growing crop.
    if (p.stage < 4) {
      ctx.fillStyle = 'rgba(255,255,255,0.55)';
      const w = 26;
      ctx.fillRect(cx - w / 2, base + 6, w, 3);
      ctx.fillStyle = '#8fd07a';
      ctx.fillRect(cx - w / 2, base + 6, w * (p.stage / 4 + p.growth / 4), 3);
    }
  }
  // Hover / keyboard cursor.
  const hov = state.hover;
  if (hov && hov.col === col && hov.row === row) {
    ctx.strokeStyle = '#ffd94d';
    ctx.lineWidth = 3;
    rrect(ctx, x - 2, y - 2, GARDEN.plotW + 4, GARDEN.plotH + 4, 10);
    ctx.stroke();
  }
  if (state.kb && state.cursor.col === col && state.cursor.row === row) {
    ctx.strokeStyle = 'rgba(255,255,255,0.9)';
    ctx.setLineDash([6, 5]);
    ctx.lineWidth = 2;
    rrect(ctx, x - 4, y - 4, GARDEN.plotW + 8, GARDEN.plotH + 8, 12);
    ctx.stroke();
    ctx.setLineDash([]);
  }
}

function drawSky(ctx, state) {
  const g = ctx.createLinearGradient(0, 0, 0, 720);
  g.addColorStop(0, PALETTE.skyTop);
  g.addColorStop(0.55, PALETTE.skyBottom);
  g.addColorStop(1, '#cfe8a8');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  // Sun.
  const sx = 1120;
  const sy = 66;
  ctx.fillStyle = '#ffd94d';
  ctx.beginPath();
  ctx.arc(sx, sy, 30, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,217,77,0.7)';
  ctx.lineWidth = 4;
  for (let i = 0; i < 8; i += 1) {
    const a = (i / 8) * Math.PI * 2 + state.time * 0.05;
    ctx.beginPath();
    ctx.moveTo(sx + Math.cos(a) * 38, sy + Math.sin(a) * 38);
    ctx.lineTo(sx + Math.cos(a) * 48, sy + Math.sin(a) * 48);
    ctx.stroke();
  }
  // Clouds.
  ctx.fillStyle = 'rgba(255,255,255,0.9)';
  for (let i = 0; i < 3; i += 1) {
    const cx = ((i * 430 + state.time * (6 + i * 3)) % 1500) - 120;
    const cy = 46 + i * 26;
    for (const [dx, dy, r] of [[0, 0, 22], [24, -6, 18], [-24, -4, 16]]) {
      ctx.beginPath();
      ctx.arc(cx + dx, cy + dy, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // Hills and fence behind the beds.
  ctx.fillStyle = PALETTE.hill;
  ctx.beginPath();
  ctx.moveTo(0, 120);
  ctx.quadraticCurveTo(320, 60, 640, 110);
  ctx.quadraticCurveTo(960, 150, 1280, 90);
  ctx.lineTo(1280, 720);
  ctx.lineTo(0, 720);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.hillDark;
  ctx.beginPath();
  ctx.moveTo(0, 160);
  ctx.quadraticCurveTo(400, 110, 800, 150);
  ctx.quadraticCurveTo(1080, 180, 1280, 140);
  ctx.lineTo(1280, 720);
  ctx.lineTo(0, 720);
  ctx.closePath();
  ctx.fill();
  // Rain.
  if (state.weather[state.day - 1] === 2 && !state.over) {
    ctx.strokeStyle = 'rgba(160,200,240,0.55)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 40; i += 1) {
      const rx = (i * 97 + state.time * 320) % 1280;
      const ry = (i * 53 + state.time * 480) % 720;
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx - 6, ry + 16);
      ctx.stroke();
    }
  }
}

function drawTopBar(ctx, state, best) {
  ctx.fillStyle = 'rgba(255,248,231,0.92)';
  rrect(ctx, 16, 8, 1248, 48, 12);
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 2;
  ctx.stroke();
  text(ctx, '🌻 Sunpetal Acres', 32, 40, 24, PALETTE.text, 'left', '800');
  text(ctx, `🪙 ${state.coins}`, 300, 40, 20, PALETTE.text);
  const w = WEATHER[state.weather[Math.min(state.day, SEASON.days) - 1]];
  text(ctx, `${SEASON.name} · Day ${Math.min(state.day, SEASON.days)} / ${SEASON.days} · ${w.glyph} ${w.name}`, 470, 40, 18, PALETTE.text);
  let harvestValue = 0;
  for (let i = 0; i < CROPS.length; i += 1) harvestValue += state.harvest[i] * CROPS[i].sell;
  const score = state.coins + harvestValue;
  text(ctx, `Score ${score} / ${GOAL_COINS}`, 850, 40, 18, score >= GOAL_COINS ? '#2f6b2f' : PALETTE.text);
  text(ctx, `Best ${best}`, 1000, 40, 16, PALETTE.muted);
  // End Day button.
  ctx.fillStyle = state.over ? '#b9b09a' : PALETTE.button;
  rrect(ctx, 1108, 16, 140, 32, 8);
  ctx.fill();
  text(ctx, state.over ? 'Season Over' : 'End Day ⏎', 1178, 38, 16, PALETTE.buttonText, 'center', '700');
}

function drawCalendar(ctx, state) {
  const x = PANEL.x;
  const y = PANEL.y;
  panel(ctx, x, y, PANEL.w, 168, `${SEASON.name} Calendar`);
  const cw = 62;
  const ch = 44;
  const gx = x + 14;
  const gy = y + 46;
  for (let d = 0; d < SEASON.days; d += 1) {
    const col = d % 6;
    const row = Math.floor(d / 6);
    const cx = gx + col * (cw + 4);
    const cy = gy + row * (ch + 6);
    const day = d + 1;
    const isToday = day === state.day && !state.over;
    const isPast = day < state.day;
    ctx.fillStyle = isToday ? '#ffe08a' : isPast ? '#efe6cf' : '#ffffff';
    rrect(ctx, cx, cy, cw, ch, 8);
    ctx.fill();
    ctx.strokeStyle = isToday ? PALETTE.gold : PALETTE.panelEdge;
    ctx.lineWidth = isToday ? 3 : 1;
    ctx.stroke();
    text(ctx, String(day), cx + 8, cy + 20, 15, isPast ? PALETTE.muted : PALETTE.text, 'left', '700');
    const w = WEATHER[state.weather[d]];
    text(ctx, w.glyph, cx + cw - 10, cy + 22, 16, PALETTE.text, 'right');
    if (isToday) text(ctx, 'today', cx + cw / 2, cy + 38, 10, '#8a6a1d', 'center');
  }
  text(ctx, 'Rainy days water every bed for free.', x + 14, y + 158, 13, PALETTE.muted);
}

function drawSeeds(ctx, state) {
  const x = PANEL.x;
  const y = PANEL.y + 176;
  panel(ctx, x, y, PANEL.w, 192, 'Seed Pouch — click to select · click again to buy');
  for (let i = 0; i < CROPS.length; i += 1) {
    const c = CROPS[i];
    const ry = y + 44 + i * 28;
    const selected = TOOLS[state.tool].crop === i;
    if (selected) {
      ctx.fillStyle = PALETTE.selected;
      rrect(ctx, x + 8, ry - 16, PANEL.w - 16, 26, 6);
      ctx.fill();
    }
    ctx.fillStyle = c.fruit;
    ctx.beginPath();
    ctx.arc(x + 24, ry - 3, 7, 0, Math.PI * 2);
    ctx.fill();
    text(ctx, c.name, x + 40, ry, 15, PALETTE.text);
    text(ctx, `grows ${c.days}d · sells ${c.sell}🪙`, x + 150, ry, 13, PALETTE.muted);
    text(ctx, `× ${state.seeds[i]}`, x + 320, ry, 15, PALETTE.text, 'right', '700');
    text(ctx, `buy ${c.seedCost}🪙`, x + PANEL.w - 16, ry, 13, '#2f6b2f', 'right');
  }
}

function drawHarvest(ctx, state) {
  const x = PANEL.x;
  const y = PANEL.y + 376;
  panel(ctx, x, y, PANEL.w, 200, 'Harvest Basket');
  let value = 0;
  for (let i = 0; i < CROPS.length; i += 1) {
    const c = CROPS[i];
    const ry = y + 44 + i * 24;
    ctx.fillStyle = c.fruit;
    ctx.beginPath();
    ctx.arc(x + 24, ry - 3, 6, 0, Math.PI * 2);
    ctx.fill();
    text(ctx, c.name, x + 40, ry, 14, PALETTE.text);
    text(ctx, `× ${state.harvest[i]}`, x + 200, ry, 14, PALETTE.text, 'right', '700');
    text(ctx, `${state.harvest[i] * c.sell} 🪙`, x + PANEL.w - 16, ry, 14, PALETTE.text, 'right');
    value += state.harvest[i] * c.sell;
  }
  text(ctx, `Basket value: ${value} 🪙`, x + 14, y + 178, 15, PALETTE.text, 'left', '700');
  ctx.fillStyle = value > 0 ? PALETTE.button : '#b9b09a';
  rrect(ctx, x + PANEL.w - 150, y + 156, 136, 32, 8);
  ctx.fill();
  text(ctx, 'Sell Harvest', x + PANEL.w - 82, y + 178, 15, PALETTE.buttonText, 'center', '700');
}

function drawToolbar(ctx, state) {
  const slotW = 64;
  const slotH = 48;
  const gap = 8;
  const total = TOOLS.length * slotW + (TOOLS.length - 1) * gap;
  const x0 = (FIELD.width - total) / 2;
  const y = TOOLBAR.y;
  ctx.fillStyle = PALETTE.toolbar;
  rrect(ctx, x0 - 16, y - 4, total + 32, slotH + 12, 12);
  ctx.fill();
  ctx.strokeStyle = PALETTE.toolbarEdge;
  ctx.lineWidth = 2;
  ctx.stroke();
  for (let i = 0; i < TOOLS.length; i += 1) {
    const t = TOOLS[i];
    const sx = x0 + i * (slotW + gap);
    const selected = state.tool === i;
    ctx.fillStyle = selected ? PALETTE.selected : '#ffffff';
    rrect(ctx, sx, y, slotW, slotH, 8);
    ctx.fill();
    ctx.strokeStyle = selected ? PALETTE.gold : PALETTE.toolbarEdge;
    ctx.lineWidth = selected ? 3 : 1;
    ctx.stroke();
    // Glyph per tool.
    ctx.save();
    ctx.translate(sx + slotW / 2, y + 20);
    if (t.id === 'hoe') {
      ctx.strokeStyle = '#8a6a45';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(-8, 10);
      ctx.lineTo(8, -8);
      ctx.stroke();
      ctx.fillStyle = '#c9c9c9';
      ctx.beginPath();
      ctx.moveTo(8, -8);
      ctx.lineTo(16, -2);
      ctx.lineTo(12, 4);
      ctx.closePath();
      ctx.fill();
    } else if (t.id === 'water') {
      drawCan(ctx, 0, 2, 0.7, -0.3);
    } else if (t.id === 'harvest') {
      ctx.fillStyle = '#e8823a';
      ctx.beginPath();
      ctx.arc(0, 0, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#5da244';
      ctx.beginPath();
      ctx.ellipse(0, -10, 7, 3.5, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (t.id === 'shovel') {
      ctx.strokeStyle = '#8a6a45';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(0, -12);
      ctx.lineTo(0, 6);
      ctx.stroke();
      ctx.fillStyle = '#9aa0a6';
      ctx.beginPath();
      ctx.moveTo(-7, 4);
      ctx.lineTo(7, 4);
      ctx.lineTo(0, 14);
      ctx.closePath();
      ctx.fill();
    } else {
      const c = CROPS[t.crop];
      ctx.fillStyle = c.fruit;
      ctx.beginPath();
      ctx.arc(0, 0, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = c.leaf;
      ctx.beginPath();
      ctx.ellipse(0, -9, 6, 3, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    text(ctx, t.key, sx + 6, y + 14, 11, PALETTE.muted);
    const label = t.id.startsWith('seed-') ? CROPS[t.crop].name : t.name;
    text(ctx, label, sx + slotW / 2, y + slotH - 6, 10, PALETTE.text, 'center');
  }
}

function drawStatusStrip(ctx, state) {
  const y = 592;
  ctx.fillStyle = 'rgba(255,248,231,0.85)';
  rrect(ctx, 32, y, 784, 52, 10);
  ctx.fill();
  const tool = TOOLS[state.tool];
  const tip = state.messageT > 0 ? state.message
    : tool.id === 'hoe' ? 'Hoe: click a grass plot to till the soil.'
    : tool.id === 'water' ? 'Watering can: click a crop to water it. Watered crops grow overnight.'
    : tool.id.startsWith('seed-') ? `Plant ${CROPS[tool.crop].name}: click a tilled plot.`
    : tool.id === 'harvest' ? 'Harvest: click a ripe crop (sparkles) to pick it.'
    : tool.id === 'shovel' ? 'Shovel: click weeds to pull them, or a tilled plot to untill it.'
    : 'Click a plot to use the selected tool.';
  text(ctx, `🛠 ${tool.name}  —  ${tip}`, 48, y + 32, 15, PALETTE.text);
}

function drawParticles(ctx, state) {
  for (const pt of state.particles) {
    const a = 1 - pt.t / pt.life;
    ctx.fillStyle = pt.color;
    ctx.globalAlpha = a;
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  for (const f of state.floats) {
    ctx.globalAlpha = 1 - f.t / f.life;
    text(ctx, f.text, f.x, f.y, 16, f.color, 'center', '800');
  }
  ctx.globalAlpha = 1;
}

function drawCursorTool(ctx, state) {
  if (state.mouse.x < 0 || state.over) return;
  const tool = TOOLS[state.tool];
  if (tool.id === 'water') {
    drawCan(ctx, state.mouse.x, state.mouse.y - 6, 1, -0.25);
    // Dripping water while the button is held.
    if (state.mouse.down) {
      ctx.fillStyle = 'rgba(93,184,232,0.8)';
      for (let i = 0; i < 4; i += 1) {
        ctx.beginPath();
        ctx.arc(state.mouse.x + 26 + i * 4, state.mouse.y + 4 + i * 9, 2.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  } else if (tool.id === 'hoe' || tool.id === 'shovel') {
    ctx.strokeStyle = '#8a6a45';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(state.mouse.x - 10, state.mouse.y + 12);
    ctx.lineTo(state.mouse.x + 10, state.mouse.y - 10);
    ctx.stroke();
  }
}

function overlay(ctx, title, lines, foot) {
  ctx.fillStyle = 'rgba(30,40,25,0.55)';
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  ctx.fillStyle = PALETTE.panel;
  rrect(ctx, 340, 150, 600, 420, 18);
  ctx.fill();
  ctx.strokeStyle = PALETTE.gold;
  ctx.lineWidth = 3;
  ctx.stroke();
  text(ctx, title, 640, 210, 40, PALETTE.text, 'center', '800');
  let y = 258;
  for (const line of lines) {
    text(ctx, line, 640, y, 17, PALETTE.text, 'center');
    y += 30;
  }
  if (foot) text(ctx, foot, 640, 530, 16, PALETTE.muted, 'center');
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  function fit() {
    const scale = Math.min(window.innerWidth / FIELD.width, window.innerHeight / FIELD.height);
    canvas.width = Math.floor(FIELD.width * scale);
    canvas.height = Math.floor(FIELD.height * scale);
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
  }
  fit();
  window.addEventListener('resize', fit);

  function draw(state, screen, best, score, starsCount) {
    ctx.clearRect(0, 0, FIELD.width, FIELD.height);
    drawSky(ctx, state);
    drawTopBar(ctx, state, best);
    // Garden beds.
    for (let row = 0; row < GARDEN.rows; row += 1) {
      for (let col = 0; col < GARDEN.cols; col += 1) drawPlot(ctx, state, col, row);
    }
    drawStatusStrip(ctx, state);
    drawCalendar(ctx, state);
    drawSeeds(ctx, state);
    drawHarvest(ctx, state);
    drawToolbar(ctx, state);
    drawParticles(ctx, state);
    if (screen === SCREEN_PLAY) drawCursorTool(ctx, state);
    if (screen === SCREEN_TITLE) {
      overlay(ctx, '🌻 Sunpetal Acres', [
        'A cozy gardening game: till the soil, plant seeds,',
        'water your crops and harvest them before the season ends.',
        '',
        'Click a plot to use the selected tool · Keys 1–9 pick tools',
        'Space uses the tool · E ends the day · Rainy days water everything free',
        `Goal: reach ${GOAL_COINS} coins by the end of Spring (12 days).`,
      ], `Best score: ${best}  ·  Click or press Enter to play`);
    } else if (screen === SCREEN_PAUSED) {
      overlay(ctx, 'Paused', ['Take a breath — your garden will wait.'], 'Press P or Esc to keep gardening');
    } else if (screen === SCREEN_OVER) {
      const s = score;
      const starLine = '★'.repeat(starsCount) + '☆'.repeat(3 - starsCount);
      overlay(ctx, 'Season Complete!', [
        starLine,
        `Final score: ${s} coins   (goal ${GOAL_COINS})`,
        `Crops harvested: ${state.harvested}   ·   Coins earned selling: ${state.earned}`,
        s >= GOAL_COINS ? 'A bumper harvest — the village feasts tonight!' : 'A modest harvest — next spring will be better.',
      ], 'Press R to play again');
    }
  }

  return { draw };
}
