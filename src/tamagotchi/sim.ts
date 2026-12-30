/**
 * The pet's life as a pure function of time. Nothing here runs a clock: `simulate`
 * is given "now" and works out everything that happened since the last visit.
 */

export type Stage = "egg" | "baby" | "child" | "teen" | "adult";
export type Form = "blob" | "kid" | "neat" | "rascal" | "chef" | "sunny" | "chonk" | "scruffy" | "sprout";
export type Need = "hunger" | "happiness" | "health" | "cleanliness" | "energy";

export interface PetState {
  stage: Stage;
  form: Form;
  bornAt: number;
  stageStartedAt: number;
  lastTick: number;
  /** all needs run 0 to 100, higher is better */
  hunger: number;
  happiness: number;
  health: number;
  cleanliness: number;
  energy: number;
  discipline: number;
  weight: number;
  poops: number;
  /** hours of being awake towards the next mess */
  poopClock: number;
  /** hours spent in conditions that make a pet ill */
  risk: number;
  sick: boolean;
  lightsOn: boolean;
  /** misbehaving: calls for no reason and wants a scolding */
  tantrum: boolean;
  tantrumClock: number;
  careSum: number;
  careHours: number;
  meals: number;
  snacks: number;
  lastGiftAt: number;
  /** coins waiting to be collected */
  gift: number;
  departed: boolean;
}

export const MINUTE = 60_000;
export const HOUR = 60 * MINUTE;

export const STAGE_LENGTH: Record<Exclude<Stage, "adult">, number> = {
  egg: MINUTE,
  baby: HOUR,
  child: 24 * HOUR,
  teen: 48 * HOUR,
};

export const FORM_NAMES: Record<Form, string> = {
  blob: "PIP",
  kid: "BUDDY",
  neat: "DAPPER",
  rascal: "RASCAL",
  chef: "CHEF",
  sunny: "SUNNY",
  chonk: "CHONK",
  scruffy: "SCRUFF",
  sprout: "SPROUT",
};

/** A gap longer than this counts as the player having been away. */
export const AWAY_AFTER = 10 * MINUTE;
/** Needs stop draining after this long, however long the player is gone. */
const MAX_DRAIN = 72 * HOUR;
/** While away nothing falls below these, and everything drains at half speed. */
const AWAY_FLOOR: Record<Need, number> = { hunger: 15, happiness: 15, health: 30, cleanliness: 15, energy: 20 };

export const newPet = (now: number): PetState => ({
  stage: "egg",
  form: "blob",
  bornAt: now,
  stageStartedAt: now,
  lastTick: now,
  hunger: 70,
  happiness: 70,
  health: 100,
  cleanliness: 100,
  energy: 100,
  discipline: 20,
  weight: 5,
  poops: 0,
  poopClock: 0,
  risk: 0,
  sick: false,
  lightsOn: true,
  tantrum: false,
  tantrumClock: 0,
  careSum: 0,
  careHours: 0,
  meals: 0,
  snacks: 0,
  lastGiftAt: now,
  gift: 0,
  departed: false,
});

export const clamp = (n: number) => Math.min(100, Math.max(0, n));

/** Bedtime follows the player's own clock: 22:00 to 07:00. Babies nap whenever they like, so stay up. */
export function isAsleep(pet: PetState, now: number) {
  if (pet.stage === "egg" || pet.stage === "baby") return false;
  const hour = new Date(now).getHours();
  return hour >= 22 || hour < 7;
}

export function careScore(pet: PetState) {
  return pet.careHours > 0 ? pet.careSum / pet.careHours : 60;
}

function adultForm(pet: PetState): Form {
  const care = careScore(pet);
  const fed = pet.meals + pet.snacks;
  if (fed >= 6 && pet.snacks / fed > 0.5) return "chonk";
  if (care < 45) return "scruffy";
  if (care >= 65 && pet.discipline >= 60) return "chef";
  if (care >= 65 && pet.happiness >= 65) return "sunny";
  return "sprout";
}

/** Grows the pet through every stage it is due by `now`. */
function grow(pet: PetState, now: number) {
  while (pet.stage !== "adult" && now - pet.stageStartedAt >= STAGE_LENGTH[pet.stage]) {
    pet.stageStartedAt += STAGE_LENGTH[pet.stage];
    if (pet.stage === "egg") pet.stage = "baby";
    else if (pet.stage === "baby") {
      pet.stage = "child";
      pet.form = "kid";
    } else if (pet.stage === "child") {
      pet.stage = "teen";
      pet.form = pet.discipline >= 40 ? "neat" : "rascal";
    } else {
      pet.stage = "adult";
      pet.form = adultForm(pet);
    }
  }
}

/** One slice of time, `hours` long, ending at `at`. */
function step(pet: PetState, at: number, hours: number, away: boolean, sampleCare: boolean) {
  if (pet.stage === "egg") return;
  const speed = away ? 0.5 : 1;
  const h = hours * speed;
  const asleep = isAsleep(pet, at);
  const change = (need: Need, delta: number) => {
    const floor = away ? Math.min(pet[need], AWAY_FLOOR[need]) : 0;
    pet[need] = Math.max(floor, clamp(pet[need] + delta));
  };

  if (asleep) {
    change("hunger", -3 * h);
    change("happiness", -2 * h);
    change("energy", (pet.lightsOn && !away ? 6 : 14) * hours);
    change("cleanliness", -pet.poops * 2 * h);
  } else {
    change("hunger", -9 * h);
    change("happiness", -(pet.poops ? 10 : 7) * h);
    change("energy", -6 * h);
    change("cleanliness", -(4 + pet.poops * 5) * h);
    pet.poopClock += h;
    if (pet.poopClock >= 3) {
      pet.poopClock = 0;
      pet.poops = Math.min(3, pet.poops + 1);
    }
  }

  const neglected = pet.cleanliness < 30 || pet.hunger < 16 || pet.poops >= 3;
  pet.risk = neglected ? pet.risk + h : Math.max(0, pet.risk - hours);
  if (pet.risk >= 3) pet.sick = true;
  change("health", (pet.sick ? -4 : pet.hunger < 20 || pet.cleanliness < 20 ? -3 : 2) * h);

  if (!asleep && !away && pet.stage !== "baby") {
    pet.tantrumClock += hours;
    if (!pet.tantrum && pet.tantrumClock >= 5) {
      pet.tantrum = true;
      pet.tantrumClock = 0;
    } else if (pet.tantrum && pet.tantrumClock >= 1) {
      pet.tantrum = false;
      pet.tantrumClock = 0;
      pet.discipline = clamp(pet.discipline - 5);
    }
  }

  if (sampleCare) {
    pet.careSum += ((pet.hunger + pet.happiness + pet.health + pet.cleanliness) / 4) * hours;
    pet.careHours += hours;
  }
  // Only neglect while the game is open can end a pet's stay
  if (pet.health <= 0 && !away) pet.departed = true;
}

export function simulate(previous: PetState, now: number): PetState {
  const pet = { ...previous };
  const elapsed = now - pet.lastTick;
  if (pet.departed || elapsed <= 0) {
    pet.lastTick = now; // a clock set backwards must not freeze or replay time
    return pet;
  }
  const away = elapsed > AWAY_AFTER;
  const end = pet.lastTick + Math.min(elapsed, MAX_DRAIN);
  for (let t = pet.lastTick; t < end && !pet.departed; ) {
    const next = Math.min(end, t + 10 * MINUTE);
    grow(pet, next);
    step(pet, next, (next - t) / HOUR, away, !away || next - pet.lastTick <= 8 * HOUR);
    t = next;
  }
  grow(pet, now);
  pet.lastTick = now;
  if (!pet.gift && pet.stage !== "egg" && now - pet.lastGiftAt >= 4 * HOUR && pet.happiness >= 70 && pet.health >= 60) {
    pet.gift = { egg: 0, baby: 10, child: 15, teen: 20, adult: 25 }[pet.stage];
  }
  return pet;
}

/** Why the pet is calling, most urgent first. */
export function needs(pet: PetState, now: number): string[] {
  if (pet.departed || pet.stage === "egg") return [];
  const asleep = isAsleep(pet, now);
  return [
    pet.sick && "MEDICINE",
    pet.hunger < 30 && !asleep && "FOOD",
    (pet.poops > 0 || pet.cleanliness < 30) && "CLEANING",
    pet.happiness < 30 && !asleep && "PLAY",
    asleep && pet.lightsOn && "LIGHTS OFF",
    pet.tantrum && "ATTENTION",
  ].filter((n): n is string => !!n);
}
