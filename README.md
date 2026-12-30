# Food & Travel Merge

A cosy Merge-2 game: run a travelling restaurant across eight cities. Energy is unlimited, with no purchases or ads.

## Run it

Needs [Node.js](https://nodejs.org) 20.9 or newer.

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Deploy to Vercel

Import the repository in Vercel and keep the default Next.js settings. No environment variables are needed.

## How to play

- Tap a generator (marked with a lightning bolt) to make ingredients.
- Drag two identical items together (or tap one, then the other) to merge them.
- Merging next to a crate opens it.
- Serve customers to earn coins and stars.
- Spend coins on upgrades and decorations. Stars and coins open the next city.

## Layout

| Folder | Contents |
| --- | --- |
| `src/game` | Item chains, cities, board rules, orders, economy, sound |
| `src/store` | Zustand stores (saved game, UI state) |
| `src/assets` | Every 3D model (food, generators, characters, decorations, cities, icons), built in code |
| `src/components` | Screens, merge board, 3D scenes |

To add a food chain, add an entry in `src/game/chains.ts` and a model for each level in `src/assets/food`. To change prices or missions, edit `src/game/economy.ts`.

Progress is saved in the browser's LocalStorage, so it stays on that device and browser.

## Pocket pet

The Pet tab is an optional bonus game on a toy with three buttons: A confirms, B moves, C goes back (keys A, B, C or 1, 2, 3). Its code is in `src/tamagotchi`, and it has its own save, so it keeps living while the game is closed.

## Sound

Recorded CC0 audio lives in `public/audio`, with sources in `public/audio/CREDITS.md`. `src/game/audio.ts` decides which file plays for each screen, city and action.

## Graphics

All art is generated from code, so there are no image or model files to download. Settings has a graphics quality option (auto, high, battery saver). Without WebGL the board falls back to text labels.
