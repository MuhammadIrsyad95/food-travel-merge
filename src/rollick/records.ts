/**
 * Rollick progress: its own LocalStorage entry, apart from every other save.
 * The key and field names are from the game's first version and stay, so no progress is lost.
 * "seeds" counts golden rings.
 */
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

export const SAVE_KEY = "food-travel-merge-tumbleberry";

export interface LevelRecord {
  seeds: number;
  bonus: number;
  /** seconds */
  time: number;
  score: number;
}

interface Records {
  /** how many levels may be chosen */
  unlocked: number;
  /** completed levels by index */
  levels: Record<number, LevelRecord>;
  /** every ring ever picked up */
  totalSeeds: number;
  addSeeds: (count: number) => void;
  /** keeps the best of each figure, so a weaker replay takes nothing away */
  complete: (index: number, result: LevelRecord) => void;
}

export const useRollick = create<Records>()(
  persist(
    (set, get) => ({
      unlocked: 1,
      levels: {},
      totalSeeds: 0,
      addSeeds: (count) => set({ totalSeeds: get().totalSeeds + count }),
      complete: (index, result) => {
        const old = get().levels[index];
        set({
          unlocked: Math.max(get().unlocked, index + 2),
          levels: {
            ...get().levels,
            [index]: old
              ? { seeds: Math.max(old.seeds, result.seeds), bonus: Math.max(old.bonus, result.bonus), time: Math.min(old.time, result.time), score: Math.max(old.score, result.score) }
              : result,
          },
        });
      },
    }),
    { name: SAVE_KEY, version: 1, storage: createJSONStorage(() => localStorage), skipHydration: true },
  ),
);
