/** Arcade high scores: their own LocalStorage entry, apart from the merge and pet saves. */
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

export const ARCADE_SAVE_KEY = "food-travel-merge-arcade";

interface Records {
  best: number;
  highestLevel: number;
  gamesPlayed: number;
  last: { at: number; score: number; level: number } | null;
  started: () => void;
  /** safe to call repeatedly during one game */
  record: (score: number, level: number) => void;
}

export const useRecords = create<Records>()(
  persist(
    (set, get) => ({
      best: 0,
      highestLevel: 0,
      gamesPlayed: 0,
      last: null,
      started: () => set({ gamesPlayed: get().gamesPlayed + 1, last: { at: Date.now(), score: 0, level: 1 } }),
      record: (score, level) =>
        set({ best: Math.max(get().best, score), highestLevel: Math.max(get().highestLevel, level), last: { at: Date.now(), score, level } }),
    }),
    { name: ARCADE_SAVE_KEY, version: 1, storage: createJSONStorage(() => localStorage), skipHydration: true },
  ),
);
