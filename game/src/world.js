// The game's rules and state, with no drawing and no browser in it: the garden beds, the
// crops and their growth, the seed and harvest inventories, the season calendar and the
// weather, the coins and the score. step() advances one fixed step and returns what happened
// as bit flags, so the caller can react (and play sounds) without the world knowing about
// screens or sound. Nothing here allocates after createWorld returns.
import { CROPS, GARDEN, SEASON, START, TOOLS } from './config.js';

export const EVENT_NONE = 0;
export const EVENT_PLANT = 1;
export const EVENT_WATER = 2;
export const EVENT_HARVEST = 4;
export const EVENT_DIG = 8;
export const EVENT_WEED = 16;
export const EVENT_DAY = 32;
export const EVENT_OVER = 64;
export const EVENT_ERROR = 128;
export const EVENT_SELL = 256;

function plotAt(state, col, row) {
  return state.plots[row * GARDEN.cols + col];
}

export function createWorld(random) {
  const plots = [];
  for (let i = 0; i < GARDEN.cols * GARDEN.rows; i += 1) {
    plots.push({ tilled: false, crop: -1, stage: 0, growth: 0, watered: false, weed: false });
  }
  const state = {
    plots,
    coins: START.coins,
    seeds: [...START.seeds],
    harvest: [0, 0, 0, 0, 0],
    harvested: 0,
    earned: 0,
    day: 1,
    over: false,
    weather: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    tool: 0,
    cursor: { col: 3, row: 1 },
    mouse: { x: -1, y: -1, down: false },
    hover: null,
    time: 0,
    particles: [],
    floats: [],
    message: '',
    messageT: 0,
  };

  function planWeather() {
    // A fixed mix per season: mostly sunny, some clouds, two rainy days.
    const plan = [0, 1, 0, 2, 0, 0, 1, 0, 2, 0, 1, 0];
    for (let i = plan.length - 1; i > 0; i -= 1) {
      const j = Math.floor(random() * (i + 1));
      const t = plan[i];
      plan[i] = plan[j];
      plan[j] = t;
    }
    state.weather = plan;
  }

  function reset() {
    for (const p of plots) {
      p.tilled = false;
      p.crop = -1;
      p.stage = 0;
      p.growth = 0;
      p.watered = false;
      p.weed = false;
    }
    state.coins = START.coins;
    state.seeds = [...START.seeds];
    state.harvest = [0, 0, 0, 0, 0];
    state.harvested = 0;
    state.earned = 0;
    state.day = 1;
    state.over = false;
    state.tool = 0;
    state.cursor = { col: 3, row: 1 };
    state.mouse = { x: -1, y: -1, down: false };
    state.hover = null;
    state.time = 0;
    state.particles.length = 0;
    state.floats.length = 0;
    state.message = '';
    state.messageT = 0;
    planWeather();
  }

  function say(text) {
    state.message = text;
    state.messageT = 2.5;
  }

  function burst(x, y, color, n, spread) {
    for (let i = 0; i < n; i += 1) {
      if (state.particles.length > 220) return;
      state.particles.push({
        x, y,
        vx: (random() - 0.5) * spread,
        vy: -40 - random() * 90,
        life: 0.5 + random() * 0.5,
        t: 0,
        color,
        size: 2 + random() * 3,
      });
    }
  }

  function floatText(x, y, text, color) {
    if (state.floats.length > 24) return;
    state.floats.push({ x, y, text, color, t: 0, life: 1.1 });
  }

  function plotXY(col, row) {
    return {
      x: GARDEN.x + col * (GARDEN.plotW + GARDEN.gap) + GARDEN.plotW / 2,
      y: GARDEN.y + row * (GARDEN.plotH + GARDEN.gap) + GARDEN.plotH / 2,
    };
  }

  function cropValue(crop) {
    return CROPS[crop].sell;
  }

  function score() {
    let harvestValue = 0;
    for (let i = 0; i < CROPS.length; i += 1) harvestValue += state.harvest[i] * CROPS[i].sell;
    return state.coins + harvestValue;
  }

  function stars() {
    const s = score();
    if (s >= 120) return 3;
    if (s >= 60) return 2;
    return 1;
  }

  /** Apply the selected tool to a plot. Returns an event flag. */
  function applyTool(col, row) {
    if (state.over) return EVENT_NONE;
    const p = plotAt(state, col, row);
    const tool = TOOLS[state.tool];
    const at = plotXY(col, row);
    if (tool.id === 'hoe') {
      if (p.tilled || p.crop >= 0) { say('Already tilled here'); return EVENT_ERROR; }
      p.tilled = true;
      burst(at.x, at.y + 20, '#8a6a45', 10, 120);
      return EVENT_DIG;
    }
    if (tool.id === 'water') {
      if (!p.tilled || p.crop < 0) { say('Water the crops, not bare soil'); return EVENT_ERROR; }
      if (p.watered) { say('Already watered today'); return EVENT_ERROR; }
      p.watered = true;
      burst(at.x, at.y - 10, '#5db8e8', 14, 90);
      return EVENT_WATER;
    }
    if (tool.id === 'shovel') {
      if (p.weed) {
        p.weed = false;
        burst(at.x, at.y, '#7a8a5a', 10, 110);
        return EVENT_WEED;
      }
      if (p.crop >= 0) { say('Shovel clears weeds, not crops'); return EVENT_ERROR; }
      if (p.tilled) {
        p.tilled = false;
        p.watered = false;
        burst(at.x, at.y + 20, '#8a6a45', 8, 100);
        return EVENT_DIG;
      }
      say('Nothing to clear here');
      return EVENT_ERROR;
    }
    if (tool.id === 'harvest') {
      if (p.crop < 0 || p.stage < 4) { say('Nothing ripe to harvest'); return EVENT_ERROR; }
      const crop = p.crop;
      state.harvest[crop] += 1;
      state.harvested += 1;
      p.crop = -1;
      p.stage = 0;
      p.growth = 0;
      p.watered = false;
      burst(at.x, at.y - 8, CROPS[crop].fruit, 16, 130);
      floatText(at.x, at.y - 30, `+1 ${CROPS[crop].name}`, '#2f6b2f');
      return EVENT_HARVEST;
    }
    if (tool.id.startsWith('seed-')) {
      const crop = tool.crop;
      if (!p.tilled) { say('Till the soil with the hoe first'); return EVENT_ERROR; }
      if (p.crop >= 0) { say('Something already grows here'); return EVENT_ERROR; }
      if (p.weed) { say('Clear the weeds first'); return EVENT_ERROR; }
      if (state.seeds[crop] <= 0) {
        if (state.coins < CROPS[crop].seedCost) { say(`No ${CROPS[crop].name} seeds — and not enough coins`); return EVENT_ERROR; }
        state.coins -= CROPS[crop].seedCost;
        state.seeds[crop] += 1;
        say(`Bought 1 ${CROPS[crop].name} seed`);
      }
      state.seeds[crop] -= 1;
      p.crop = crop;
      p.stage = 0;
      p.growth = 0;
      burst(at.x, at.y + 10, CROPS[crop].leaf, 8, 80);
      return EVENT_PLANT;
    }
    return EVENT_NONE;
  }

  /** Sell the whole harvest basket for coins. Returns the coins gained. */
  function sellHarvest() {
    let value = 0;
    for (let i = 0; i < CROPS.length; i += 1) value += state.harvest[i] * CROPS[i].sell;
    if (value <= 0) { say('Basket is empty — harvest something first'); return 0; }
    state.coins += value;
    state.earned += value;
    for (let i = 0; i < CROPS.length; i += 1) state.harvest[i] = 0;
    return value;
  }

  function buySeed(crop) {
    if (state.coins < CROPS[crop].seedCost) { say('Not enough coins for that seed'); return false; }
    state.coins -= CROPS[crop].seedCost;
    state.seeds[crop] += 1;
    return true;
  }

  /** End the day: watered crops grow, rain waters all, weeds may sprout, next day begins. */
  function endDay() {
    if (state.over) return EVENT_NONE;
    const rainy = state.weather[state.day - 1] === 2;
    for (const p of plots) {
      if (p.crop < 0) continue;
      if (p.weed) continue;
      if (p.watered || rainy) {
        // One watered day is 1 / crop.days of the whole grow time; the five
        // visible stages spread across it, so a 3-day carrot ripens in 3 days.
        p.growth = Math.min(1, p.growth + 1 / CROPS[p.crop].days);
        p.stage = Math.min(4, Math.floor(p.growth * 4.999));
      }
      p.watered = false;
    }
    // Weeds sprout on random tilled, empty plots from day 3 on.
    if (state.day >= 3) {
      const empty = [];
      for (let i = 0; i < plots.length; i += 1) {
        if (plots[i].tilled && plots[i].crop < 0 && !plots[i].weed) empty.push(i);
      }
      const count = 1 + Math.floor(random() * 2);
      for (let n = 0; n < count && empty.length > 0; n += 1) {
        const pick = empty.splice(Math.floor(random() * empty.length), 1)[0];
        plots[pick].weed = true;
      }
    }
    state.day += 1;
    if (state.day > SEASON.days) {
      state.over = true;
      return EVENT_DAY | EVENT_OVER;
    }
    return EVENT_DAY;
  }

  function step(dt) {
    state.time += dt;
    if (state.messageT > 0) state.messageT -= dt;
    for (let i = state.particles.length - 1; i >= 0; i -= 1) {
      const pt = state.particles[i];
      pt.t += dt;
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.vy += 260 * dt;
      if (pt.t >= pt.life) state.particles.splice(i, 1);
    }
    for (let i = state.floats.length - 1; i >= 0; i -= 1) {
      const f = state.floats[i];
      f.t += dt;
      f.y -= 34 * dt;
      if (f.t >= f.life) state.floats.splice(i, 1);
    }
    return EVENT_NONE;
  }

  reset();

  return {
    state,
    reset,
    applyTool,
    sellHarvest,
    buySeed,
    endDay,
    step,
    score,
    stars,
    cropValue,
    plotXY,
    say,
  };
}
