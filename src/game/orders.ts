import { itemKey, maxLevel } from "./chains";
import { destById, generatorChain, GENERATORS } from "./destinations";
import type { DestinationId, GeneratorId, Order, OrderLine } from "./types";

const randInt = (min: number, max: number) => min + Math.floor(Math.random() * (max - min + 1));
const pick = <T,>(list: T[]) => list[Math.floor(Math.random() * list.length)];

export function availableChains(dest: DestinationId, served: number): string[] {
  return (Object.keys(GENERATORS) as GeneratorId[])
    .filter((g) => served >= GENERATORS[g].unlockAt)
    .map((g) => generatorChain(g, dest));
}

export const orderSlots = (seating: number) => Math.min(4, 2 + (seating > 0 ? 1 : 0) + (seating > 1 ? 1 : 0));

export function createOrder(
  id: number,
  dest: DestinationId,
  served: number,
  busyCustomers: number[],
): Order {
  const chains = availableChains(dest, served);
  // Difficulty ramps gently: +1 max level every 4 orders, capped at 5
  const ceiling = Math.min(5, 2 + Math.floor(served / 4));
  const lineCount = served < 2 ? 1 : Math.random() < 0.55 ? 1 : 2;
  const lines: OrderLine[] = [];
  const used = new Set<string>();
  for (let i = 0; i < lineCount; i++) {
    const chain = pick(chains);
    const level = randInt(2, Math.min(ceiling, maxLevel(chain)));
    if (used.has(itemKey(chain, level))) continue;
    used.add(itemKey(chain, level));
    const qty = level <= 2 && served > 1 && Math.random() < 0.4 ? 2 : 1;
    lines.push({ chain, level, qty });
  }
  // Effort is the number of level-1 items needed
  const effort = lines.reduce((n, l) => n + l.qty * 2 ** (l.level - 1), 0);
  const customers = destById(dest).customers.map((_, i) => i);
  const free = customers.filter((c) => !busyCustomers.includes(c));
  return {
    id,
    customer: pick(free.length ? free : customers),
    lines,
    coins: 20 + effort * 8,
    stars: effort <= 4 ? 1 : effort <= 10 ? 2 : 3,
  };
}
