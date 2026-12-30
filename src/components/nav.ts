/**
 * Three main tabs; every other screen belongs to one of them.
 * The browser history remembers where each screen was opened from, so that the
 * in-app back button and the phone's back button always agree.
 */
import type { Screen } from "@/game/types";
import { useUi } from "@/store/ui";

export const TABS: { id: Screen; label: string; icon: string }[] = [
  { id: "home", label: "Home", icon: "home" },
  { id: "board", label: "Merge", icon: "merge" },
  { id: "games", label: "Game Collection", icon: "gamepad" },
];

export const TITLES: Record<Screen, string> = {
  home: "Home",
  board: "Merge",
  games: "Game Collection",
  travel: "Travel",
  restaurant: "Restaurant",
  collection: "Collection book",
  arcade: "GIMBOT",
  pet: "Tamagotchi",
  nostalgia: "Nostalgia",
  rollick: "Rollick",
  settings: "Settings",
};

/** The screen a sub-screen belongs under. Settings has none: it returns to wherever it was opened. */
export const PARENT: Partial<Record<Screen, Screen>> = {
  travel: "home",
  restaurant: "home",
  collection: "home",
  arcade: "games",
  pet: "games",
  nostalgia: "games",
  rollick: "games",
};

export function goBack() {
  const { screen, go } = useUi.getState();
  const from: Screen | undefined = window.history.state?.from;
  const parent = PARENT[screen] ?? from ?? "home";
  if (from === parent) window.history.back();
  else go(parent);
}
