export type GeneratorId = "coffee" | "oven" | "fruit" | "cooking" | "drinks";

export type DestinationId =
  | "paris"
  | "tokyo"
  | "bali"
  | "venice"
  | "seoul"
  | "newyork"
  | "bangkok"
  | "london";

export type Screen = "home" | "board" | "travel" | "restaurant" | "collection" | "games" | "arcade" | "pet" | "nostalgia" | "rollick" | "settings";

export interface ItemDef {
  name: string;
}

export interface ChainDef {
  id: string;
  name: string;
  color: string;
  items: ItemDef[];
}

export interface Piece {
  uid: number;
  kind: "item" | "generator" | "bubble";
  /** chain id for items and bubbles, generator id for generators */
  id: string;
  /** 1-based level; generators always 1 */
  level: number;
  /** cell this piece flew from, used for the spawn animation */
  from?: number;
  /** true when the piece was just created by a merge */
  merged?: boolean;
}

export interface Cell {
  piece: Piece | null;
  locked: boolean;
}

export interface ItemRef {
  chain: string;
  level: number;
}

export interface OrderLine extends ItemRef {
  qty: number;
}

export interface Order {
  id: number;
  customer: number;
  lines: OrderLine[];
  coins: number;
  stars: number;
}

export interface DestinationState {
  cells: Cell[];
  inventory: ItemRef[];
  orders: Order[];
  served: number;
  upgrades: Record<string, number>;
  decorations: string[];
  topDishes: number;
  claimedMissions: string[];
}
