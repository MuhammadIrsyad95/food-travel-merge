import type { DestinationId } from "@/game/types";
import { place, type Part } from "../kit";
import { palm, tree } from "../decorations/props";
import { bali, bangkok, candiBentar, pagoda, prang, seoul, seoulTower, tokyo } from "./east";
import { upgrades, type Owned, type World } from "./shared";
import { bigBen, campanile, eiffel, liberty, london, newyork, paris, venice } from "./west";

export type { Owned, World, Mover, Sign } from "./shared";

const BUILDERS: Record<DestinationId, (o: Owned) => World> = { paris, tokyo, bali, venice, seoul, newyork, bangkok, london };

export function createWorld(dest: DestinationId, owned: Omit<Owned, "dest">, accent: string, seat: string): World {
  const o = { ...owned, dest };
  const world = BUILDERS[dest](o);
  upgrades(world, o, accent, seat);
  return world;
}

/** Landmark miniatures, used as city emblems in menus. */
export const EMBLEMS: Record<DestinationId, () => Part[]> = {
  paris: () => eiffel("#8f6a7a"),
  tokyo: () => [...pagoda(), ...tree([1.5, 0, 0.6], "#ffb3cb", 1.3, true)],
  bali: () => [...candiBentar(), ...palm([2.4, 0, 0], 1.1, -0.1)],
  venice: () => campanile(),
  seoul: () => place(seoulTower(), [0, 0, 0], [0.55, 1, 0.55]),
  newyork: () => liberty(),
  bangkok: () => [...prang(), ...place(prang("#e8a317"), [1.3, 0, 0.3], 0.55), ...place(prang("#e8a317"), [-1.3, 0, 0.3], 0.55)],
  london: () => bigBen(),
};
