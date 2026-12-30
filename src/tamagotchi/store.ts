/** The pet's own save. It lives beside the merge save and never rewrites it. */
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { dayKey } from "@/game/economy";
import { useGame } from "@/store/game";
import { useUi } from "@/store/ui";
import { AWAY_AFTER, clamp, HOUR, isAsleep, newPet, simulate, type PetState, type Stage } from "./sim";

export const PET_SAVE_KEY = "food-travel-merge-pet";

/** Paid once ever, so raising a second egg does not pay again. */
const MILESTONES: Partial<Record<Stage, { coins: number; stars: number; text: string }>> = {
  baby: { coins: 20, stars: 0, text: "Your pet hatched" },
  child: { coins: 50, stars: 0, text: "Your pet is a child" },
  teen: { coins: 100, stars: 2, text: "Your pet is a teenager" },
  adult: { coins: 200, stars: 3, text: "Your pet is all grown up" },
};
const STAGES: Stage[] = ["egg", "baby", "child", "teen", "adult"];
const CARE_COINS = 5;
const CARE_PER_DAY = 10;

export type Meal = { kind: "meal" } | { kind: "candy" } | { kind: "cookie" } | { kind: "merge"; chain: string; level: number };

export interface Result {
  ok: boolean;
  text: string;
}

interface PetStore {
  pet: PetState;
  claimed: Stage[];
  careDay: string;
  careCount: number;
  /** how long the player had been gone, until the welcome has been shown */
  away: number;
  tick: () => void;
  welcomed: () => void;
  feed: (meal: Meal) => Result;
  play: (wins: number) => Result;
  clean: () => Result;
  medicine: () => Result;
  discipline: (how: "scold" | "praise") => Result;
  toggleLight: () => Result;
  claimGift: () => Result;
  warm: () => Result;
  newEgg: () => void;
}

const no = (text: string): Result => ({ ok: false, text });
const yes = (text: string): Result => ({ ok: true, text });

export const usePet = create<PetStore>()(
  persist(
    (set, get) => {
      /** Bring the pet up to date, then pay out any growth milestone it has reached. */
      function settle(): PetState {
        const state = get();
        const pet = simulate(state.pet, Date.now());
        const claimed = [...state.claimed];
        for (const stage of STAGES.slice(1, STAGES.indexOf(pet.stage) + 1)) {
          const reward = MILESTONES[stage];
          if (!reward || claimed.includes(stage)) continue;
          claimed.push(stage);
          useGame.getState().grant(reward.coins, reward.stars);
          useUi.getState().toast("ui:gift", `${reward.text}: +${reward.coins} coins${reward.stars ? ` +${reward.stars} stars` : ""}`);
        }
        set({ pet, claimed });
        return pet;
      }

      /** A few coins for care that was really needed, capped per day. */
      function reward(helpful: boolean) {
        if (!helpful) return "";
        const today = dayKey();
        const count = get().careDay === today ? get().careCount : 0;
        if (count >= CARE_PER_DAY) return "";
        set({ careDay: today, careCount: count + 1 });
        useGame.getState().grant(CARE_COINS, 0);
        return ` +${CARE_COINS}C`;
      }

      const update = (patch: Partial<PetState>) => set({ pet: { ...get().pet, ...patch } });

      /** Common refusals */
      function busy(pet: PetState, sleeping = true) {
        if (pet.departed) return no("...");
        if (pet.stage === "egg") return no("STILL AN EGG");
        if (sleeping && isAsleep(pet, Date.now())) return no("SLEEPING...");
        return null;
      }

      return {
        pet: newPet(Date.now()),
        claimed: [],
        careDay: "",
        careCount: 0,
        away: 0,

        tick: () => {
          const gap = Date.now() - get().pet.lastTick;
          if (gap > AWAY_AFTER && get().pet.stage !== "egg") set({ away: gap });
          settle();
        },
        welcomed: () => set({ away: 0 }),

        feed: (meal) => {
          const pet = settle();
          const refusal = busy(pet);
          if (refusal) return refusal;
          const hungry = pet.hunger < 60;
          if (meal.kind === "candy" || meal.kind === "cookie") {
            const candy = meal.kind === "candy";
            update({
              happiness: clamp(pet.happiness + (candy ? 20 : 12)),
              hunger: clamp(pet.hunger + (candy ? 8 : 15)),
              weight: pet.weight + (candy ? 2 : 1),
              snacks: pet.snacks + 1,
            });
            return yes("YUMMY!");
          }
          if (pet.hunger > 92) return no("NOT HUNGRY");
          const level = meal.kind === "merge" ? meal.level : 0;
          if (meal.kind === "merge" && !useGame.getState().takeItem(meal.chain, meal.level)) return no("NONE LEFT");
          update({
            hunger: clamp(pet.hunger + 30 + level * 10),
            happiness: clamp(pet.happiness + level * 5),
            health: clamp(pet.health + level * 2),
            weight: pet.weight + 1 + Math.floor(level / 3),
            meals: pet.meals + 1,
          });
          return yes(`${level >= 3 ? "DELICIOUS!" : "NOM NOM!"}${reward(hungry)}`);
        },

        play: (wins) => {
          const pet = settle();
          const refusal = busy(pet);
          if (refusal) return refusal;
          const won = wins >= 3;
          const bored = pet.happiness < 60;
          update({
            happiness: clamp(pet.happiness + (won ? 25 : 10)),
            energy: clamp(pet.energy - 12),
            weight: Math.max(5, pet.weight - 1),
          });
          return yes(`${won ? "YOU WIN!" : "NICE TRY"}${reward(bored)}`);
        },

        clean: () => {
          const pet = settle();
          const refusal = busy(pet, false);
          if (refusal) return refusal;
          const dirty = pet.poops > 0 || pet.cleanliness < 60;
          update({ poops: 0, cleanliness: 100 });
          return yes(`SPARKLY!${reward(dirty)}`);
        },

        medicine: () => {
          const pet = settle();
          const refusal = busy(pet, false);
          if (refusal) return refusal;
          if (!pet.sick) return no("NOT SICK");
          update({ sick: false, risk: 0, health: clamp(pet.health + 30) });
          return yes(`ALL BETTER!${reward(true)}`);
        },

        discipline: (how) => {
          const pet = settle();
          const refusal = busy(pet);
          if (refusal) return refusal;
          if (how === "scold") {
            if (pet.tantrum) {
              update({ tantrum: false, tantrumClock: 0, discipline: clamp(pet.discipline + 25) });
              return yes(`SORRY!${reward(true)}`);
            }
            update({ happiness: clamp(pet.happiness - 10) });
            return yes("WHY ME?");
          }
          if (pet.tantrum) {
            update({ tantrum: false, tantrumClock: 0, discipline: clamp(pet.discipline - 10) });
            return yes("HEE HEE!");
          }
          update({ happiness: clamp(pet.happiness + 5) });
          return yes("HAPPY!");
        },

        toggleLight: () => {
          settle();
          const lightsOn = !get().pet.lightsOn;
          update({ lightsOn });
          return yes(lightsOn ? "LIGHT ON" : "LIGHT OFF");
        },

        claimGift: () => {
          const pet = settle();
          if (!pet.gift) return no("");
          useGame.getState().grant(pet.gift, 0);
          update({ gift: 0, lastGiftAt: Date.now() });
          return yes(`GIFT +${pet.gift}C`);
        },

        warm: () => {
          const pet = settle();
          if (pet.stage !== "egg") return no("");
          update({ stageStartedAt: pet.stageStartedAt - 10_000 });
          settle();
          return yes("WIGGLE!");
        },

        newEgg: () => set({ pet: newPet(Date.now()), away: 0 }),
      };
    },
    {
      name: PET_SAVE_KEY,
      version: 1,
      storage: createJSONStorage(() => localStorage),
      partialize: ({ pet, claimed, careDay, careCount }) => ({ pet, claimed, careDay, careCount }),
      skipHydration: true,
    },
  ),
);

export const hoursAway = (ms: number) => (ms >= HOUR ? `${Math.floor(ms / HOUR)}H` : `${Math.floor(ms / 60_000)}M`);
