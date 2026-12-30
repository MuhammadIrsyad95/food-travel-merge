import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { playSfx } from "@/game/audio";
import { BASE_INVENTORY, countItem, createDestinationState, hasGenerator, nearestFree, neighbors } from "@/game/board";
import { getItem, itemKey, maxLevel } from "@/game/chains";
import { destById, generatorChain, GENERATORS } from "@/game/destinations";
import {
  ACHIEVEMENTS,
  DAILY_REWARDS,
  dayKey,
  eventMatches,
  MISSIONS,
  todaysEvent,
  UPGRADES,
  type ProgressSnapshot,
  type Stats,
} from "@/game/economy";
import { createOrder, orderSlots } from "@/game/orders";
import type { Cell, DestinationId, DestinationState, GeneratorId, ItemRef, Order, Piece } from "@/game/types";
import { emitFx, useUi } from "./ui";

export const SAVE_KEY = "food-travel-merge-save";

export type Quality = "auto" | "high" | "low";

interface SaveData {
  coins: number;
  stars: number;
  current: DestinationId;
  unlocked: DestinationId[];
  places: Partial<Record<DestinationId, DestinationState>>;
  discovered: string[];
  stats: Stats;
  claimedAchievements: string[];
  lastDaily: string;
  dailyCount: number;
  uid: number;
  sound: boolean;
  music: boolean;
  /** volumes run from 0 to 1 */
  musicVolume: number;
  sfxVolume: number;
  ambienceVolume: number;
  quality: Quality;
  /** keep a touch device in portrait while in full screen */
  upright: boolean;
}

interface Actions {
  tapGenerator: (index: number) => void;
  move: (from: number, to: number) => void;
  stash: (index: number) => void;
  retrieve: (slot: number) => void;
  sell: (index: number) => void;
  openBubble: (index: number) => void;
  popBubble: (index: number) => void;
  serve: (orderId: number) => boolean;
  skipOrder: (orderId: number) => void;
  buyUpgrade: (id: string) => void;
  buyDecoration: (id: string) => void;
  unlock: (id: DestinationId) => void;
  travel: (id: DestinationId) => void;
  claimDaily: () => void;
  claimMission: (id: string) => void;
  claimAchievement: (id: string) => void;
  toggleSound: () => void;
  toggleMusic: () => void;
  setVolume: (channel: "musicVolume" | "sfxVolume" | "ambienceVolume", value: number) => void;
  setQuality: (quality: Quality) => void;
  toggleUpright: () => void;
  reset: () => void;
  /** bonus income from outside the merge board (the pet) */
  grant: (coins: number, stars: number) => void;
  /** removes one item, from storage first; false if there is none */
  takeItem: (chain: string, level: number) => boolean;
}

export type GameState = SaveData & Actions;

export const sellValue = (level: number) => 2 ** (level - 1) * 2;
export const bubbleCost = (level: number) => 2 ** (level - 1) * 6;
export const inventorySize = (d: DestinationState) => BASE_INVENTORY + (d.upgrades.pantry ?? 0) * 2;

export const snapshot = (s: SaveData): ProgressSnapshot => ({
  stats: s.stats,
  stars: s.stars,
  discovered: s.discovered.length,
  cities: s.unlocked.length,
  decorations: Object.values(s.places).reduce((n, p) => n + (p?.decorations.length ?? 0), 0),
});

/** Keeps every unlocked generator on the board and every order slot filled. */
function settle(place: DestinationState, dest: DestinationId, uid: () => number): DestinationState {
  let cells = place.cells;
  for (const gen of Object.keys(GENERATORS) as GeneratorId[]) {
    if (place.served < GENERATORS[gen].unlockAt || hasGenerator({ ...place, cells }, gen)) continue;
    const spot = nearestFree(cells, 31);
    if (spot < 0) break; // waits for a free cell
    cells = [...cells];
    cells[spot] = { locked: false, piece: { uid: uid(), kind: "generator", id: gen, level: 1 } };
  }
  const slots = orderSlots(place.upgrades.seating ?? 0);
  const orders = [...place.orders];
  while (orders.length < slots) {
    orders.push(createOrder(uid(), dest, place.served, orders.map((o) => o.customer)));
  }
  return { ...place, cells, orders };
}

function newSave(): SaveData {
  let n = 0;
  const uid = () => ++n;
  const paris = settle(createDestinationState("paris", uid), "paris", uid);
  return {
    coins: 100,
    stars: 0,
    current: "paris",
    unlocked: ["paris"],
    places: { paris },
    discovered: ["coffee:1", "bakery:1", "fruit:1"],
    stats: { merges: 0, served: 0, generated: 0, coinsEarned: 0, topItems: 0 },
    claimedAchievements: [],
    lastDaily: "",
    dailyCount: 0,
    uid: n,
    sound: true,
    music: false,
    musicVolume: 0.5,
    sfxVolume: 0.8,
    ambienceVolume: 0.6,
    quality: "auto",
    upright: true,
  };
}

const notify = (icon: string, text: string) => useUi.getState().toast(icon, text);

export const useGame = create<GameState>()(
  persist(
    (set, get) => {
      /** Run an edit against a draft of the current destination, then commit once. */
      function edit(
        change: (ctx: { place: DestinationState; cells: Cell[]; s: GameState; patch: Partial<SaveData>; uid: () => number }) => boolean | void,
      ): boolean {
        const s = get();
        const source = s.places[s.current]!;
        let n = s.uid;
        const uid = () => ++n;
        const cells = source.cells.map((c) => ({
          locked: c.locked,
          piece: c.piece ? { ...c.piece, from: undefined, merged: undefined } : null,
        }));
        const place: DestinationState = { ...source, cells, inventory: [...source.inventory], orders: [...source.orders] };
        const patch: Partial<SaveData> = {};
        if (change({ place, cells: place.cells, s, patch, uid }) === false) return false;
        const settled = settle(place, s.current, uid);
        set({ ...patch, places: { ...s.places, [s.current]: settled }, uid: n });
        return true;
      }

      const discover = (patch: Partial<SaveData>, s: SaveData, chain: string, level: number) => {
        const key = itemKey(chain, level);
        if (!s.discovered.includes(key)) patch.discovered = [...s.discovered, key];
      };

      const earn = (patch: Partial<SaveData>, s: SaveData, coins: number) => {
        patch.coins = s.coins + coins;
        const stats = patch.stats ?? s.stats;
        patch.stats = { ...stats, coinsEarned: stats.coinsEarned + coins };
      };

      return {
        ...newSave(),

        tapGenerator: (index) => {
          const ok = edit(({ place, cells, s, patch, uid }) => {
            const gen = cells[index].piece;
            if (gen?.kind !== "generator") return false;
            const spot = nearestFree(cells, index);
            if (spot < 0) return false;
            const chain = generatorChain(gen.id as GeneratorId, s.current);
            const level = Math.random() < 0.05 + (place.upgrades.kitchen ?? 0) * 0.07 ? 2 : 1;
            cells[spot].piece = { uid: uid(), kind: "item", id: chain, level, from: index };
            emitFx({ type: "tap", cell: index });
            patch.stats = { ...s.stats, generated: s.stats.generated + 1 };
            discover(patch, s, chain, level);
          });
          if (ok) playSfx("spawn");
          else {
            playSfx("nope");
            notify("ui:crate", "Board is full. Merge, store or sell something!");
          }
        },

        move: (from, to) => {
          if (from === to) return;
          let mergedLevel = 0;
          let opened = 0;
          const crates: number[] = [];
          let mergedChain = "";
          edit(({ place, cells, s, patch, uid }) => {
            const a = cells[from].piece;
            const target = cells[to];
            if (!a || cells[from].locked || target.locked) return false;
            const b = target.piece;
            const canMerge =
              b && a.kind === "item" && b.kind === "item" && a.id === b.id && a.level === b.level && a.level < maxLevel(a.id);
            if (!canMerge) {
              target.piece = a;
              cells[from].piece = b;
              return;
            }
            const level = a.level + 1;
            mergedLevel = level;
            mergedChain = a.id;
            cells[from].piece = null;
            target.piece = { uid: uid(), kind: "item", id: a.id, level, merged: true };
            patch.stats = { ...s.stats, merges: s.stats.merges + 1 };
            discover(patch, s, a.id, level);
            if (level === maxLevel(a.id)) {
              patch.stats.topItems += 1;
              if (a.id.startsWith(s.current)) place.topDishes += 1;
            }
            for (const n of neighbors(to)) {
              if (cells[n].locked) {
                cells[n].locked = false;
                opened++;
                crates.push(n);
              }
            }
            // Occasionally a bonus bubble floats up with a copy of what you just made
            if (level >= 3 && Math.random() < 0.14) {
              const spot = nearestFree(cells, to);
              if (spot >= 0) cells[spot].piece = { uid: uid(), kind: "bubble", id: a.id, level, from: to };
            }
          });
          if (mergedLevel) {
            playSfx("merge", mergedLevel);
            emitFx({ type: "merge", from, to, model: `food:${mergedChain}:${mergedLevel - 1}` });
          }
          if (opened) playSfx("crate");
          crates.forEach((cell) => emitFx({ type: "open", cell }));
          if (opened) notify("ui:crate", opened > 1 ? `${opened} crates opened!` : "Crate opened!");
        },

        stash: (index) => {
          const ok = edit(({ place, cells }) => {
            const p = cells[index].piece;
            if (p?.kind !== "item" || place.inventory.length >= inventorySize(place)) return false;
            place.inventory.push({ chain: p.id, level: p.level });
            cells[index].piece = null;
          });
          if (ok) {
            playSfx("store");
            emitFx({ type: "vanish", cell: index });
          } else {
            playSfx("nope");
            notify("ui:shelves", "Storage is full");
          }
        },

        retrieve: (slot) => {
          const ok = edit(({ place, cells, uid }) => {
            const ref = place.inventory[slot];
            const spot = nearestFree(cells, 31);
            if (!ref || spot < 0) return false;
            cells[spot].piece = { uid: uid(), kind: "item", id: ref.chain, level: ref.level, merged: true };
            place.inventory.splice(slot, 1);
          });
          if (ok) playSfx("store");
          else {
            playSfx("nope");
            notify("ui:crate", "No free space on the board");
          }
        },

        sell: (index) => {
          const ok = edit(({ cells, s, patch }) => {
            const p = cells[index].piece;
            if (p?.kind !== "item") return false;
            earn(patch, s, sellValue(p.level));
            cells[index].piece = null;
          });
          if (ok) {
            playSfx("coin");
            emitFx({ type: "vanish", cell: index });
          }
        },

        openBubble: (index) => {
          const ok = edit(({ cells, s, patch, uid }) => {
            const p = cells[index].piece;
            if (p?.kind !== "bubble" || s.coins < bubbleCost(p.level)) return false;
            patch.coins = s.coins - bubbleCost(p.level);
            cells[index].piece = { uid: uid(), kind: "item", id: p.id, level: p.level, merged: true };
          });
          if (ok) playSfx("bubble");
          else {
            playSfx("nope");
            notify("ui:coin", "Not enough coins yet");
          }
        },

        popBubble: (index) => {
          const ok = edit(({ cells, s, patch }) => {
            if (cells[index].piece?.kind !== "bubble") return false;
            earn(patch, s, 5);
            cells[index].piece = null;
          });
          if (ok) {
            playSfx("bubble");
            emitFx({ type: "vanish", cell: index });
          }
        },

        serve: (orderId) => {
          let reward: Order | undefined;
          let coins = 0;
          let unlockedGen = "";
          const ok = edit(({ place, cells, s, patch }) => {
            const order = place.orders.find((o) => o.id === orderId);
            if (!order || order.lines.some((l) => countItem(place, l) < l.qty)) return false;
            for (const line of order.lines) {
              let need = line.qty;
              const matches = (p: Piece) => p.kind === "item" && p.id === line.chain && p.level === line.level;
              for (const cell of cells) {
                if (need && !cell.locked && cell.piece && matches(cell.piece)) {
                  cell.piece = null;
                  need--;
                }
              }
              for (let i = place.inventory.length - 1; i >= 0 && need; i--) {
                const it: ItemRef = place.inventory[i];
                if (it.chain === line.chain && it.level === line.level) {
                  place.inventory.splice(i, 1);
                  need--;
                }
              }
            }
            const event = todaysEvent();
            const festive = order.lines.some((l) => eventMatches(event.chain, l.chain));
            coins = Math.round(order.coins * (1 + (place.upgrades.charm ?? 0) * 0.1) * (festive ? 1.5 : 1));
            reward = order;
            place.orders = place.orders.filter((o) => o.id !== orderId);
            place.served += 1;
            patch.stats = { ...s.stats, served: s.stats.served + 1 };
            patch.stars = s.stars + order.stars;
            earn(patch, s, coins);
            const fresh = Object.values(GENERATORS).find((g) => g.unlockAt === place.served);
            if (fresh) unlockedGen = fresh.name;
          });
          if (ok && reward) {
            playSfx("serve");
            notify("ui:party", `+${coins} coins · +${reward.stars} ${reward.stars === 1 ? "star" : "stars"}`);
            useUi.getState().party();
            if (unlockedGen) notify("ui:gift", `New: ${unlockedGen}!`);
          }
          return ok;
        },

        skipOrder: (orderId) => {
          edit(({ place }) => {
            place.orders = place.orders.filter((o) => o.id !== orderId);
          });
        },

        buyUpgrade: (id) => {
          const up = UPGRADES.find((u) => u.id === id)!;
          const ok = edit(({ place, s, patch }) => {
            const level = place.upgrades[id] ?? 0;
            const cost = up.costs[level];
            if (cost === undefined || s.coins < cost) return false;
            patch.coins = s.coins - cost;
            place.upgrades = { ...place.upgrades, [id]: level + 1 };
          });
          if (ok) {
            playSfx("upgrade");
            notify(`ui:${up.icon}`, `${up.name} upgraded!`);
          }
        },

        buyDecoration: (id) => {
          const ok = edit(({ place, s, patch }) => {
            const deco = destById(s.current).decorations.find((d) => d.id === id);
            if (!deco || place.decorations.includes(id) || s.coins < deco.cost) return false;
            patch.coins = s.coins - deco.cost;
            place.decorations = [...place.decorations, id];
          });
          if (ok) {
            playSfx("upgrade");
            useUi.getState().party();
          }
        },

        unlock: (id) => {
          const s = get();
          const dest = destById(id);
          if (s.unlocked.includes(id) || s.stars < dest.stars || s.coins < dest.cost) return;
          let n = s.uid;
          const uid = () => ++n;
          const place = settle(createDestinationState(id, uid), id, uid);
          set({
            coins: s.coins - dest.cost,
            unlocked: [...s.unlocked, id],
            places: { ...s.places, [id]: place },
            current: id,
            uid: n,
          });
          playSfx("city");
          useUi.getState().party();
          useUi.getState().select(null);
          useUi.getState().showReward({ icon: `city:${id}`, title: `Welcome to ${dest.city}!`, text: `${dest.restaurant} is open for business.` });
        },

        travel: (id) => {
          if (!get().unlocked.includes(id)) return;
          set({ current: id });
          useUi.getState().select(null);
        },

        claimDaily: () => {
          const s = get();
          const today = dayKey();
          if (s.lastDaily === today) return;
          const patch: Partial<SaveData> = {};
          const coins = DAILY_REWARDS[s.dailyCount % DAILY_REWARDS.length];
          earn(patch, s, coins);
          set({ ...patch, lastDaily: today, dailyCount: s.dailyCount + 1 });
          playSfx("reward");
          useUi.getState().party();
          useUi.getState().showReward({ icon: "ui:gift", title: "Daily gift", text: `+${coins} coins. Come back any day for more.` });
        },

        claimMission: (id) => {
          const mission = MISSIONS.find((m) => m.id === id)!;
          const ok = edit(({ place, s, patch }) => {
            if (place.claimedMissions.includes(id) || mission.value(place) < mission.goal) return false;
            place.claimedMissions = [...place.claimedMissions, id];
            patch.stars = s.stars + mission.stars;
            earn(patch, s, mission.coins);
          });
          if (ok) {
            playSfx("reward");
            useUi.getState().party();
            useUi.getState().showReward({ icon: `ui:${mission.icon}`, title: "Mission complete!", text: `+${mission.coins} coins and +${mission.stars} stars` });
          }
        },

        claimAchievement: (id) => {
          const s = get();
          const a = ACHIEVEMENTS.find((x) => x.id === id)!;
          if (s.claimedAchievements.includes(id) || a.value(snapshot(s)) < a.goal) return;
          const patch: Partial<SaveData> = {};
          earn(patch, s, a.coins);
          set({ ...patch, claimedAchievements: [...s.claimedAchievements, id] });
          playSfx("reward");
          useUi.getState().party();
          useUi.getState().showReward({ icon: `ui:${a.icon}`, title: a.name, text: `Achievement reward: +${a.coins} coins` });
        },

        // the audio engine follows these through a subscription, see components/Game
        toggleSound: () => set({ sound: !get().sound }),
        toggleMusic: () => set({ music: !get().music }),
        setVolume: (channel, value) => set({ [channel]: Math.min(1, Math.max(0, value)) }),

        setQuality: (quality) => set({ quality }),
        toggleUpright: () => set({ upright: !get().upright }),

        grant: (coins, stars) => {
          const s = get();
          set({ coins: s.coins + coins, stars: s.stars + stars, stats: { ...s.stats, coinsEarned: s.stats.coinsEarned + coins } });
        },

        takeItem: (chain, level) =>
          edit(({ place, cells }) => {
            const stored = place.inventory.findIndex((i) => i.chain === chain && i.level === level);
            if (stored >= 0) {
              place.inventory.splice(stored, 1);
              return;
            }
            const cell = cells.find((c) => !c.locked && c.piece?.kind === "item" && c.piece.id === chain && c.piece.level === level);
            if (!cell) return false;
            cell.piece = null;
          }),

        reset: () => {
          const { sound, music, musicVolume, sfxVolume, ambienceVolume, quality, upright } = get();
          set({ ...newSave(), sound, music, musicVolume, sfxVolume, ambienceVolume, quality, upright });
          useUi.getState().select(null);
          notify("ui:sprout", "A fresh journey begins");
        },
      };
    },
    {
      name: SAVE_KEY,
      version: 1,
      storage: createJSONStorage(() => localStorage),
      // Hydrated from the client after mount so server and client markup match
      skipHydration: true,
    },
  ),
);

export const usePlace = () => useGame((s) => s.places[s.current]!);

export const itemName = (ref: ItemRef) => getItem(ref.chain, ref.level).name;
