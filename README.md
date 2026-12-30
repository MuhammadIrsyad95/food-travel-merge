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

## Full screen

Settings has a full screen switch where the browser supports it. Adding the game to the home screen opens it without browser bars.

## Navigation

There are three tabs: Home, Merge and Game Collection. Travel, Restaurant and the Collection book open from Home; GIMBOT, Tamagotchi, Rollick and Nostalgia open from Game Collection; Settings is the gear in the header. Sub-screens have a back button in the header, and the phone back button does the same (`src/components/nav.ts`).

Nostalgia is a keypad phone for a second set of games: Space Impact, Snake Classic and Bantumi are planned, none built yet.

Rollick is a full screen platform game with 15 levels, opened from its own card in Game Collection. Arrows or A and D roll, Space, Up or W jumps, P or Esc pauses and R restarts. Levels are built in `src/rollick/levels.ts`, physics is in `engine.ts`, and progress is saved under `food-travel-merge-tumbleberry`.

## GIMBOT

GIMBOT is a handheld console. Its D-pad moves through the game library, A or Start launches and B or Select returns (from the library, back to the Game Collection). In Neon Stack, a falling-block puzzle, the D-pad moves, Down soft drops, Up hard drops, A and B rotate, Select holds and Start pauses. Keys: arrows to move and soft drop, Up or X and Z to rotate, Space to hard drop, C or Shift to hold, P or Esc to pause. Rules are in `src/arcade/stack.ts`, and scores are saved under `food-travel-merge-arcade`.

## Pocket pet

Tamagotchi (Pocket Pip) is an optional bonus game on a toy with three buttons: A confirms, B moves, C goes back (keys A, B, C or 1, 2, 3). Its code is in `src/tamagotchi`, and it has its own save, so it keeps living while the game is closed.

## Sound

Recorded CC0 audio lives in `public/audio`, with sources in `public/audio/CREDITS.md`. `src/game/audio.ts` decides which file plays for each screen, city and action.

## Graphics

All art is generated from code, so there are no image or model files to download. Settings has a graphics quality option (auto, high, battery saver). Without WebGL the board falls back to text labels.
