// Boot and the one loop: input is read every frame, the world advances in fixed 1/60 s
// steps (several in a slow frame, none in a fast one), and the renderer paints what is
// there. The game moves between four screens: title, play, paused and season over.
//
// ?seed=N fixes the weather and weed pattern. ?shot=start|play|end (with &seed=N) stages
// that scene instead of running the loop, paints it twice and sets window.__shotReady.
import { BEST_KEY, STEP } from './config.js';
import { createRandom } from './random.js';
import { createWorld, EVENT_DAY, EVENT_DIG, EVENT_ERROR, EVENT_HARVEST, EVENT_OVER, EVENT_PLANT, EVENT_WATER, EVENT_WEED } from './world.js';
import { ACTION_CONFIRM, ACTION_END_DAY, ACTION_PAUSE, createInput } from './input.js';
import { createRenderer, SCREEN_OVER, SCREEN_PAUSED, SCREEN_PLAY, SCREEN_TITLE } from './render.js';
import { createSound } from './sound.js';
import { stageShot } from './shots.js';

/** The longest frame the loop catches up on; a longer stall (a hidden tab) is dropped. */
const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const world = createWorld(createRandom(seed));
const renderer = createRenderer(canvas);
const sound = createSound();

function readBest() {
  try {
    return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0;
  } catch {
    return 0;
  }
}

function saveBest(value) {
  try {
    window.localStorage.setItem(BEST_KEY, String(value));
  } catch {
    // Storage can be off (private windows): the best score then lasts this visit only.
  }
}

function runShot(name) {
  const scene = stageShot(name, world);
  let painted = 0;
  function paint() {
    renderer.draw(world.state, scene.screen, scene.best, world.score(), world.stars());
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createInput(canvas, world);
  let screen = SCREEN_TITLE;
  let best = readBest();
  let accumulator = 0;
  let last = performance.now();

  function announce(message) {
    status.textContent = message;
  }

  function startGame() {
    world.reset();
    input.takeClicks();
    accumulator = 0;
    screen = SCREEN_PLAY;
    announce('Playing. Till the soil, plant seeds, water them and harvest before day 12.');
  }

  function endGame() {
    screen = SCREEN_OVER;
    const s = world.score();
    if (s > best) {
      best = s;
      saveBest(best);
    }
    sound.win();
    announce(`Season over. Final score ${s}. Best ${best}.`);
  }

  function react(event) {
    if (event & EVENT_PLANT) sound.plant();
    if (event & EVENT_WATER) sound.water();
    if (event & EVENT_HARVEST) sound.harvest();
    if (event & EVENT_DIG) sound.dig();
    if (event & EVENT_WEED) sound.weed();
    if (event & EVENT_ERROR) sound.error();
    if (event & EVENT_DAY) {
      sound.day();
      announce(`Day ${world.state.day} of 12.`);
    }
    if (event & EVENT_OVER) endGame();
  }

  function applyClicks() {
    const clicks = input.takeClicks();
    if (clicks.sell) {
      const gained = world.sellHarvest();
      if (gained > 0) {
        sound.coin();
        world.say(`Sold the harvest for ${gained} coins`);
      }
      return;
    }
    if (clicks.endDay) {
      react(world.endDay());
      return;
    }
    if (clicks.tool >= 0) {
      world.state.tool = clicks.tool;
      sound.click();
      return;
    }
    if (clicks.seed >= 0) {
      const crop = clicks.seed;
      if (world.state.seeds[crop] <= 0) {
        if (world.buySeed(crop)) sound.coin();
        else sound.error();
      } else {
        world.state.tool = 2 + crop;
        sound.click();
      }
      return;
    }
    if (clicks.plot) {
      world.state.cursor = clicks.plot;
      react(world.applyTool(clicks.plot.col, clicks.plot.row));
    }
  }

  function frame(now) {
    const elapsed = Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    accumulator += elapsed;
    const actions = input.takeActions();
    if (world.state.toggleMute) {
      world.state.toggleMute = false;
      const muted = sound.toggleMute();
      world.say(muted ? 'Sound off' : 'Sound on');
    }
    if (world.state.restart) {
      world.state.restart = false;
      if (screen === SCREEN_OVER || screen === SCREEN_TITLE) startGame();
    }
    if (actions & ACTION_PAUSE) {
      if (screen === SCREEN_PLAY) {
        screen = SCREEN_PAUSED;
        announce('Paused.');
      } else if (screen === SCREEN_PAUSED) {
        screen = SCREEN_PLAY;
        announce('Playing.');
      }
    }
    if (screen === SCREEN_TITLE && (actions & ACTION_CONFIRM)) {
      sound.unlock();
      startGame();
    } else if (screen === SCREEN_OVER && (actions & ACTION_CONFIRM)) {
      startGame();
    } else if (screen === SCREEN_PLAY) {
      if (actions & ACTION_CONFIRM) {
        const c = world.state.cursor;
        react(world.applyTool(c.col, c.row));
      }
      applyClicks();
      if (actions & ACTION_END_DAY) react(world.endDay());
      while (accumulator >= STEP) {
        world.step(STEP);
        accumulator -= STEP;
      }
    } else {
      applyClicks();
      accumulator = 0;
    }
    const s = world.score();
    renderer.draw(world.state, screen, best, s, world.stars());
    requestAnimationFrame(frame);
  }

  // Clicking anywhere on the title screen starts the game.
  canvas.addEventListener('pointerdown', () => {
    sound.unlock();
    if (screen === SCREEN_TITLE) startGame();
  });
  announce('Sunpetal Acres. Click or press Enter to play.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
