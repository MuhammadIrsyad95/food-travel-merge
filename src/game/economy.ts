import type { DestinationState } from "./types";

export const UPGRADES = [
  { id: "seating", name: "Cosy Seating", icon: "chair", text: "One more customer order (up to 4)", costs: [200, 600] },
  { id: "kitchen", name: "Chef's Kitchen", icon: "chefhat", text: "Generators give more level 2 items", costs: [250, 700, 1400] },
  { id: "pantry", name: "Pantry Shelves", icon: "shelves", text: "+2 storage slots", costs: [180, 450, 900] },
  { id: "charm", name: "Charming Façade", icon: "ribbon", text: "+10% coins from orders", costs: [300, 800, 1600] },
];

export interface Stats {
  merges: number;
  served: number;
  generated: number;
  coinsEarned: number;
  topItems: number;
}

export interface ProgressSnapshot {
  stats: Stats;
  stars: number;
  discovered: number;
  cities: number;
  decorations: number;
}

export interface Achievement {
  id: string;
  name: string;
  icon: string;
  goal: number;
  coins: number;
  value: (s: ProgressSnapshot) => number;
}

const ach = (
  id: string,
  icon: string,
  name: string,
  goal: number,
  coins: number,
  value: Achievement["value"],
): Achievement => ({ id, icon, name, goal, coins, value });

export const ACHIEVEMENTS: Achievement[] = [
  ach("merge-10", "merge", "First Mix: 10 merges", 10, 40, (s) => s.stats.merges),
  ach("merge-100", "merge", "Merge Maestro: 100 merges", 100, 200, (s) => s.stats.merges),
  ach("merge-500", "merge", "Merge Legend: 500 merges", 500, 600, (s) => s.stats.merges),
  ach("serve-5", "smile", "Warm Welcome: 5 orders", 5, 80, (s) => s.stats.served),
  ach("serve-25", "medal", "Local Favourite: 25 orders", 25, 250, (s) => s.stats.served),
  ach("serve-100", "trophy", "World Famous: 100 orders", 100, 900, (s) => s.stats.served),
  ach("top-1", "star", "Masterpiece: make a final item", 1, 150, (s) => s.stats.topItems),
  ach("disc-30", "book", "Food Explorer: 30 discoveries", 30, 250, (s) => s.discovered),
  ach("disc-80", "compass", "Gourmet Atlas: 80 discoveries", 80, 800, (s) => s.discovered),
  ach("city-3", "plane", "Jet Setter: open 3 cities", 3, 400, (s) => s.cities),
  ach("city-8", "map", "Around the World: open all cities", 8, 2000, (s) => s.cities),
  ach("decor-5", "palette", "Decorator: own 5 decorations", 5, 300, (s) => s.decorations),
];

export const MISSIONS = [
  { id: "orders", icon: "receipt", text: "Serve 10 local orders", goal: 10, coins: 200, stars: 3, value: (d: DestinationState) => d.served },
  {
    id: "master",
    icon: "chefhat",
    text: "Create a final local dish or drink",
    goal: 1,
    coins: 300,
    stars: 5,
    value: (d: DestinationState) => d.topDishes,
  },
  {
    id: "style",
    icon: "tools",
    text: "Buy 3 upgrades or decorations",
    goal: 3,
    coins: 250,
    stars: 4,
    value: (d: DestinationState) => d.decorations.length + Object.values(d.upgrades).reduce((a, b) => a + b, 0),
  },
];

const EVENTS = [
  { chain: "bakery", icon: "food:bakery:3", name: "Sunday Bake Fair" },
  { chain: "coffee", icon: "food:coffee:4", name: "Monday Coffee Club" },
  { chain: "fruit", icon: "food:fruit:4", name: "Orchard Day" },
  { chain: "dish", icon: "food:paris-dish:3", name: "Local Flavours Festival" },
  { chain: "drink", icon: "food:paris-drink:3", name: "Sip & Stroll" },
  { chain: "coffee", icon: "food:coffee:4", name: "Friday Roast" },
  { chain: "bakery", icon: "food:bakery:5", name: "Celebration Saturday" },
];

/** A friendly event that rotates with the weekday. Nothing is ever missed for good. */
export function todaysEvent(date = new Date()) {
  return EVENTS[date.getDay()];
}

export const eventMatches = (eventChain: string, chain: string) =>
  chain === eventChain || chain.endsWith(`-${eventChain}`);

export const dayKey = (date = new Date()) => `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`;

export const DAILY_REWARDS = [60, 80, 100, 130, 160, 200, 300];
