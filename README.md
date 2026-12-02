# Sunpetal Acres

A cozy gardening game — an entry for the make.fun **best gardening game** bounty
(`best-gardening-game-20261201-2200`).

Till the soil, plant seeds, water your crops and harvest them before the 12-day
Spring season ends. Reach **120 coins** to win the season.

## How to play

- **Hoe (1)** — till a bare plot.
- **Watering can (2)** — water a planted crop. Watered crops grow overnight.
- **Seeds (3–7)** — carrot, tomato, pumpkin, sunflower, strawberry. Each has its
  own grow time and sell price; planting buys a seed automatically if your pouch
  is empty and you can afford it.
- **Harvest (8)** — pick ripe crops (they sparkle).
- **Shovel (9)** — pull weeds or clear a plot.
- **End Day (button or E)** — advance to the next day. Rainy days water every
  bed for free. Weeds sprout from day 3 — pull them or they block planting.
- **Sell Harvest** — sell everything in your basket for coins.
- **P** pauses, **M** mutes, **R** restarts after the season ends. Mouse, touch
  and keyboard (arrow keys + Space) all work. Best score is saved locally.

## Run it

```sh
node serve.ts        # serves game/ at http://localhost:8080
```

Open http://localhost:8080 and play. The game is plain static files — no build
step, no network requests, no dependencies. Sound is synthesized with WebAudio.

`?seed=N` fixes the weather and weed pattern; `?shot=start|play|end` stages a
screenshot scene instead of running the loop.

## Entry

- `game/` — the game itself (`index.html` + ES modules under `src/`).
- `screenshots/` — 1-start.jpg (cover), 2-play.jpg, 3-end.jpg.
- `main.ts` — builds the make.fun dossier (`MAKEFUN_OUTPUT_DIR=out node main.ts`).
- `vendor/makefun-game.ts` — the make.fun kit library, unchanged.

MIT licensed. Built with Muse.
