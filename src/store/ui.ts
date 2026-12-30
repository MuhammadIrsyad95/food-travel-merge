import { create } from "zustand";
import type { Screen } from "@/game/types";

export interface Toast {
  id: number;
  text: string;
  /** model key */
  icon: string;
}

/** A large celebration card: daily gifts, new cities, claimed rewards. */
export interface Reward {
  icon: string;
  title: string;
  text: string;
}

/** Visual effects the 3D board plays. They never affect game state. */
export type BoardFx =
  | { type: "merge"; from: number; to: number; model: string }
  | { type: "tap"; cell: number }
  | { type: "open"; cell: number }
  | { type: "vanish"; cell: number };

interface UiState {
  screen: Screen;
  selected: number | null;
  toasts: Toast[];
  celebrate: number;
  reward: Reward | null;
  go: (screen: Screen) => void;
  select: (index: number | null) => void;
  toast: (icon: string, text: string) => void;
  party: () => void;
  showReward: (reward: Reward | null) => void;
}

let toastId = 0;

export const useUi = create<UiState>((set) => ({
  screen: "home",
  selected: null,
  toasts: [],
  celebrate: 0,
  reward: null,
  go: (screen) => set({ screen, selected: null }),
  select: (selected) => set({ selected }),
  toast: (icon, text) => {
    const id = ++toastId;
    set((s) => ({ toasts: [...s.toasts.slice(-2), { id, icon, text }] }));
    setTimeout(() => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })), 2200);
  },
  party: () => set((s) => ({ celebrate: s.celebrate + 1 })),
  showReward: (reward) => set({ reward }),
}));

type FxListener = (fx: BoardFx) => void;
const listeners = new Set<FxListener>();

export const emitFx = (fx: BoardFx) => listeners.forEach((l) => l(fx));

export const onFx = (listener: FxListener) => {
  listeners.add(listener);
  return () => void listeners.delete(listener);
};
