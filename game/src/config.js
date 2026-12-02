// Every tuning number and colour in one place. The playfield is a fixed 1280x720 logical
// area; the renderer scales it to the window, so no rule below depends on the screen size.
export const FIELD = { width: 1280, height: 720 };

/** The simulation's fixed step, in seconds: 60 updates a second whatever the display rate. */
export const STEP = 1 / 60;

/** One season is 12 days of spring; the game ends after day 12. */
export const SEASON = { name: 'Spring', days: 12 };
export const GOAL_COINS = 120;

/** Garden grid: 8 columns by 4 rows of plots. */
export const GARDEN = { x: 32, y: 84, cols: 8, rows: 4, plotW: 92, plotH: 118, gap: 8 };
export const PANEL = { x: 832, y: 72, w: 424, h: 576 };
export const TOOLBAR = { y: 656, h: 56 };

/** Crops: days to mature, seed price, sell price, colours and stage names. */
export const CROPS = [
  { id: 'carrot', name: 'Carrot', days: 3, seedCost: 2, sell: 6, leaf: '#5da244', fruit: '#e8823a', top: '#f2a65a' },
  { id: 'tomato', name: 'Tomato', days: 4, seedCost: 3, sell: 10, leaf: '#4e8f3e', fruit: '#e14b3a', top: '#c93a2c' },
  { id: 'pumpkin', name: 'Pumpkin', days: 5, seedCost: 5, sell: 15, leaf: '#5d8a3c', fruit: '#e8821e', top: '#f2a63c' },
  { id: 'sunflower', name: 'Sunflower', days: 3, seedCost: 3, sell: 8, leaf: '#5d8a3c', fruit: '#f2c230', top: '#7a4a21' },
  { id: 'strawberry', name: 'Strawberry', days: 4, seedCost: 4, sell: 12, leaf: '#4e8f3e', fruit: '#e83a5c', top: '#c92c48' },
];

/** Tools in toolbar order; keys 1..9 select them. */
export const TOOLS = [
  { id: 'hoe', name: 'Hoe', key: '1' },
  { id: 'water', name: 'Watering Can', key: '2' },
  { id: 'seed-0', name: 'Carrot Seed', key: '3', crop: 0 },
  { id: 'seed-1', name: 'Tomato Seed', key: '4', crop: 1 },
  { id: 'seed-2', name: 'Pumpkin Seed', key: '5', crop: 2 },
  { id: 'seed-3', name: 'Sunflower Seed', key: '6', crop: 3 },
  { id: 'seed-4', name: 'Strawberry Seed', key: '7', crop: 4 },
  { id: 'harvest', name: 'Harvest', key: '8' },
  { id: 'shovel', name: 'Shovel', key: '9' },
];

export const START = { coins: 24, seeds: [4, 3, 2, 3, 2] };

/** Weather per day: 0 sunny, 1 cloudy, 2 rainy. Rain waters every plot. */
export const WEATHER = [
  { id: 'sunny', name: 'Sunny', glyph: '☀' },
  { id: 'cloudy', name: 'Cloudy', glyph: '☁' },
  { id: 'rainy', name: 'Rainy', glyph: '🌧' },
];

export const PALETTE = {
  skyTop: '#8ec9ee',
  skyBottom: '#dcefb4',
  hill: '#7fb069',
  hillDark: '#6a9a58',
  fence: '#a9805a',
  soilDry: '#9a6b45',
  soilWet: '#6e4a2e',
  soilLine: '#7d5535',
  bedEdge: '#6b4a2f',
  panel: '#fff8e7',
  panelEdge: '#d9c49a',
  text: '#3a2c1e',
  muted: '#8a7a63',
  gold: '#d9a521',
  green: '#4e8f3e',
  red: '#c94b3a',
  toolbar: '#fff3d6',
  toolbarEdge: '#d9c49a',
  selected: '#ffe08a',
  button: '#5da244',
  buttonText: '#ffffff',
};

export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';

/** Where the best score is kept between visits (this browser only). */
export const BEST_KEY = 'sunpetal-acres.best';
