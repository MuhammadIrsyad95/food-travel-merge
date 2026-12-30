import { generatorChain } from "./destinations";
import type { Cell, DestinationId, DestinationState, GeneratorId, ItemRef, Piece } from "./types";

export const COLS = 7;
export const ROWS = 9;
export const BASE_INVENTORY = 6;

export const neighbors = (i: number) => {
  const col = i % COLS;
  const row = Math.floor(i / COLS);
  const out: number[] = [];
  if (col > 0) out.push(i - 1);
  if (col < COLS - 1) out.push(i + 1);
  if (row > 0) out.push(i - COLS);
  if (row < ROWS - 1) out.push(i + COLS);
  return out;
};

const distance = (a: number, b: number) =>
  Math.abs((a % COLS) - (b % COLS)) + Math.abs(Math.floor(a / COLS) - Math.floor(b / COLS));

/** Closest free, unlocked cell to `origin`, or -1 when the board is full. */
export function nearestFree(cells: Cell[], origin: number): number {
  let best = -1;
  let bestDist = Infinity;
  cells.forEach((cell, i) => {
    if (cell.locked || cell.piece) return;
    const d = distance(origin, i);
    if (d < bestDist) {
      best = i;
      bestDist = d;
    }
  });
  return best;
}

// "." free, "#" crate, letters are starting pieces
const LAYOUT = [
  "#######",
  "#######",
  "#.....#",
  ".......",
  ".C.O.F.",
  "..aabb.",
  "...cc..",
  "#.....#",
  "##...##",
];

export function createDestinationState(dest: DestinationId, nextUid: () => number): DestinationState {
  const local = [generatorChain("coffee", dest), generatorChain("oven", dest), generatorChain("fruit", dest)];
  const make = (kind: Piece["kind"], id: string, level = 1): Piece => ({ uid: nextUid(), kind, id, level });
  const starters: Record<string, () => Piece> = {
    C: () => make("generator", "coffee"),
    O: () => make("generator", "oven"),
    F: () => make("generator", "fruit"),
    a: () => make("item", local[0]),
    b: () => make("item", local[1]),
    c: () => make("item", local[2]),
  };
  let crate = 0;
  const cells: Cell[] = LAYOUT.join("")
    .split("")
    .map((ch) => {
      if (ch === "#") {
        const n = crate++;
        // Crates hide small items that become usable once opened
        return { locked: true, piece: make("item", local[(n * 5) % 3], 1 + (n % 4 === 0 ? 2 : n % 2)) };
      }
      return { locked: false, piece: starters[ch]?.() ?? null };
    });
  return {
    cells,
    inventory: [],
    orders: [],
    served: 0,
    upgrades: {},
    decorations: [],
    topDishes: 0,
    claimedMissions: [],
  };
}

/** Where an item can be found, board cells first (skipping crates), then storage. */
export function countItem(state: DestinationState, ref: ItemRef): number {
  const onBoard = state.cells.filter(
    (c) => !c.locked && c.piece?.kind === "item" && c.piece.id === ref.chain && c.piece.level === ref.level,
  ).length;
  const stored = state.inventory.filter((i) => i.chain === ref.chain && i.level === ref.level).length;
  return onBoard + stored;
}

export function hasGenerator(state: DestinationState, gen: GeneratorId): boolean {
  return state.cells.some((c) => c.piece?.kind === "generator" && c.piece.id === gen);
}
