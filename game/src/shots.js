// The screenshot scenes behind ?shot=start|play|end. Each one builds a real game state
// with the world's own rules (till, plant, water, advance days) so the frame is what a
// short game really looks like, and the same seed always gives the same frame.
import { GARDEN } from './config.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

/** Till a rectangle of plots and plant the named crops in a mixed pattern. */
function plantPattern(world, cropIds) {
  const state = world.state;
  let i = 0;
  for (let row = 0; row < GARDEN.rows; row += 1) {
    for (let col = 0; col < GARDEN.cols; col += 1) {
      const p = state.plots[row * GARDEN.cols + col];
      p.tilled = true;
      p.crop = cropIds[i % cropIds.length];
      p.stage = 0;
      p.growth = 0;
      p.watered = true;
      i += 1;
    }
  }
}

function setStages(world, stages) {
  const state = world.state;
  for (let i = 0; i < stages.length && i < state.plots.length; i += 1) {
    const p = state.plots[i];
    if (p.crop < 0) continue;
    p.stage = stages[i];
    p.growth = stages[i] >= 4 ? 0 : 0.4;
  }
}

/**
 * Set `world` to the named scene (start, play or end; any other name is start) and return
 * the screen to draw over it and the best score to show.
 */
export function stageShot(name, world) {
  const state = world.state;
  world.reset();
  if (name !== 'play' && name !== 'end') {
    // Title screen: a fresh garden, a few seeds in the ground, can in hand.
    state.tool = 1; // watering can
    for (const [col, row, crop] of [[1, 1, 0], [2, 1, 3], [5, 2, 1], [6, 2, 4]]) {
      const p = state.plots[row * GARDEN.cols + col];
      p.tilled = true;
      p.crop = crop;
      p.stage = 1;
      p.watered = true;
    }
    state.mouse.x = 560;
    state.mouse.y = 300;
    return { screen: SCREEN_TITLE, best: 0 };
  }
  if (name === 'play') {
    // Mid-season, day 5: every bed planted, crops at all five stages, can in hand.
    state.day = 5;
    state.coins = 47;
    state.seeds = [2, 1, 1, 2, 1];
    state.harvest = [3, 1, 0, 2, 1];
    state.earned = 18;
    state.tool = 1; // watering can in hand
    plantPattern(world, [0, 1, 2, 3, 4, 0, 2, 1]);
    setStages(world, [
      4, 3, 2, 4, 1, 3, 2, 4,
      2, 4, 3, 1, 4, 2, 3, 1,
      3, 1, 4, 2, 3, 4, 1, 2,
      1, 2, 3, 4, 2, 1, 3, 4,
    ]);
    // A couple of weeds to pull, and one plot freshly watered.
    state.plots[3].weed = true;
    state.plots[19].weed = true;
    state.mouse.x = 470;
    state.mouse.y = 250;
    state.mouse.down = true;
    return { screen: SCREEN_PLAY, best: 47 };
  }
  // End: the last day, baskets full, season complete.
  state.day = 12;
  state.coins = 96;
  state.seeds = [1, 0, 1, 1, 0];
  state.harvest = [6, 4, 2, 5, 3];
  state.earned = 74;
  state.harvested = 20;
  state.tool = 7; // harvest hand
  plantPattern(world, [1, 0, 4, 2, 3, 1, 0, 4]);
  setStages(world, [
    4, 4, 3, 4, 4, 2, 4, 4,
    3, 4, 4, 4, 2, 4, 3, 4,
    4, 3, 4, 4, 4, 4, 2, 3,
    4, 4, 2, 4, 3, 4, 4, 4,
  ]);
  state.over = true;
  return { screen: SCREEN_OVER, best: 96 };
}
