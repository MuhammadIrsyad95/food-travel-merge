/** What the three buttons do and what the LCD shows. No React here: the screen just calls press() and draw(). */
import { beep } from "@/game/audio";
import { countItem } from "@/game/board";
import { getItem } from "@/game/chains";
import { useGame } from "@/store/game";
import { careScore, FORM_NAMES, HOUR, isAsleep, needs, type PetState } from "./sim";
import { EGG, FONT, ICONS, PETS, PROPS, type Bitmap } from "./sprites";
import { hoursAway, usePet, type Meal, type Result } from "./store";

export type Button = "A" | "B" | "C";

export const LCD_WIDTH = 96;
export const LCD_HEIGHT = 80;
const INK = "#27331f";
const PAPER = "#aec48f";
/** icons that are not selected show faintly, like a real segment LCD */
const GHOST = "#94ab78";

interface Option {
  label: string;
  art: Bitmap;
  run: () => void;
}

type View =
  | { name: "main" }
  | { name: "menu"; title: string; options: Option[]; index: number }
  | { name: "status"; page: number }
  | { name: "game"; round: number; wins: number; guess: -1 | 1; reveal: { side: -1 | 1; until: number } | null };

type Animation = { kind: "eat" | "happy" | "sad" | "clean" | "medicine"; until: number; art?: Bitmap };

const STATUS_PAGES = 4;

export function createController() {
  let cursor = -1;
  let view: View = { name: "main" };
  let animation: Animation | null = null;
  let message = { text: "", until: 0 };

  const say = (text: string, ms = 1800) => {
    message = { text, until: Date.now() + ms };
  };

  /** Show how an action went: a sound, a few words and a little scene. */
  function react(result: Result, kind: Animation["kind"] = "happy", art?: Bitmap) {
    say(result.text);
    beep(result.ok ? [880, 1175] : [220, 180]);
    animation = result.ok ? { kind, art, until: Date.now() + 2200 } : null;
    view = { name: "main" };
  }

  const eat = (meal: Meal, art: Bitmap) => react(usePet.getState().feed(meal), "eat", art);

  /** A meal from the pantry, plus whatever the current kitchen on the merge board can spare. */
  function foodMenu(): View {
    const game = useGame.getState();
    const place = game.places[game.current]!;
    const found = new Map<string, { chain: string; level: number }>();
    for (const ref of place.inventory) found.set(`${ref.chain}:${ref.level}`, ref);
    for (const { piece, locked } of place.cells) {
      if (!locked && piece?.kind === "item") found.set(`${piece.id}:${piece.level}`, { chain: piece.id, level: piece.level });
    }
    const dishes = [...found.values()]
      .sort((a, b) => a.level - b.level)
      .map(({ chain, level }): Option => {
        const art = chain.includes("drink") || chain === "coffee" ? PROPS.drink : PROPS.dish;
        const label = `${getItem(chain, level).name} X${countItem(place, { chain, level })}`;
        return { label, art, run: () => eat({ kind: "merge", chain, level }, art) };
      });
    return { name: "menu", title: "FOOD", index: 0, options: [{ label: "RICE MEAL", art: PROPS.meal, run: () => eat({ kind: "meal" }, PROPS.meal) }, ...dishes] };
  }

  function open(id: string) {
    const pet = usePet.getState().pet;
    if (id === "food") view = foodMenu();
    else if (id === "snack") {
      view = {
        name: "menu",
        title: "SNACK",
        index: 0,
        options: [
          { label: "CANDY", art: PROPS.candy, run: () => eat({ kind: "candy" }, PROPS.candy) },
          { label: "COOKIE", art: PROPS.cookie, run: () => eat({ kind: "cookie" }, PROPS.cookie) },
        ],
      };
    } else if (id === "play") {
      if (pet.stage === "egg") return react({ ok: false, text: "STILL AN EGG" });
      if (isAsleep(pet, Date.now())) return react({ ok: false, text: "SLEEPING..." });
      view = { name: "game", round: 1, wins: 0, guess: -1, reveal: null };
    } else if (id === "light") react(usePet.getState().toggleLight());
    else if (id === "medicine") react(usePet.getState().medicine(), "medicine");
    else if (id === "clean") react(usePet.getState().clean(), "clean");
    else if (id === "status") view = { name: "status", page: 0 };
    else if (id === "discipline") {
      const scold = () => react(usePet.getState().discipline("scold"), "sad");
      const praise = () => react(usePet.getState().discipline("praise"));
      view = { name: "menu", title: "DISCIPLINE", index: 0, options: [{ label: "SCOLD", art: PROPS.skull, run: scold }, { label: "PRAISE", art: PROPS.heart, run: praise }] };
    } else if (id === "attention") {
      const wants = needs(pet, Date.now());
      say(wants.length ? `WANTS ${wants[0]}` : "ALL IS WELL", 2400);
    }
  }

  function press(button: Button) {
    beep([button === "A" ? 1320 : button === "B" ? 1050 : 700]);
    const store = usePet.getState();
    const { pet } = store;
    message.until = 0;
    if (pet.departed) {
      if (button === "A") {
        store.newEgg();
        cursor = -1;
        view = { name: "main" };
      }
      return;
    }
    if (store.away) return store.welcomed();

    if (view.name === "menu") {
      if (button === "B") view = { ...view, index: (view.index + 1) % view.options.length };
      else if (button === "A") view.options[view.index].run();
      else view = { name: "main" };
      return;
    }
    if (view.name === "status") {
      if (button === "C") view = { name: "main" };
      else view = { name: "status", page: (view.page + 1) % STATUS_PAGES };
      return;
    }
    if (view.name === "game") {
      if (button === "C") view = { name: "main" };
      else if (view.reveal) return;
      else if (button === "B") view = { ...view, guess: view.guess === -1 ? 1 : -1 };
      else {
        const side = Math.random() < 0.5 ? -1 : 1;
        const hit = side === view.guess;
        beep(hit ? [988, 1319] : [247]);
        view = { ...view, wins: view.wins + (hit ? 1 : 0), reveal: { side, until: Date.now() + 1100 } };
      }
      return;
    }

    if (button === "B") cursor = cursor === ICONS.length - 1 ? -1 : cursor + 1;
    else if (button === "C") cursor = -1;
    else if (cursor >= 0) open(ICONS[cursor].id);
    else if (pet.gift) react(store.claimGift());
    else if (pet.stage === "egg") react(store.warm());
    else react({ ok: true, text: isAsleep(pet, Date.now()) ? "ZZZ..." : "HELLO!" });
  }

  // ---- drawing ---------------------------------------------------------------

  function draw(g: CanvasRenderingContext2D) {
    const now = Date.now();
    const frame = Math.floor(now / 500) % 2;
    const { pet, away } = usePet.getState();
    const asleep = isAsleep(pet, now);
    const dark = asleep && !pet.lightsOn && view.name === "main" && !pet.departed;
    const ink = dark ? PAPER : INK;
    g.fillStyle = dark ? "#3c4a30" : PAPER;
    g.fillRect(0, 0, LCD_WIDTH, LCD_HEIGHT);

    const art = (bitmap: Bitmap, x: number, y: number, scale = 1, color = ink) => {
      g.fillStyle = color;
      bitmap.forEach((row, r) => {
        for (let c = 0; c < row.length; c++) if (row[c] === "#") g.fillRect(Math.round(x) + c * scale, Math.round(y) + r * scale, scale, scale);
      });
    };
    const text = (value: string, x: number, y: number) => {
      g.fillStyle = ink;
      [...value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toUpperCase()].forEach((char, i) => {
        const bits = FONT[char] ?? FONT[" "];
        for (let p = 0; p < 15; p++) if (bits[p] === "1") g.fillRect(x + i * 4 + (p % 3), y + Math.floor(p / 3), 1, 1);
      });
    };
    const centre = (value: string, y: number) => text(value.slice(0, 24), Math.max(0, Math.round((LCD_WIDTH - value.slice(0, 24).length * 4) / 2)), y);

    // icon rows
    const calling = needs(pet, now).length > 0;
    ICONS.forEach((icon, i) => {
      const top = i < 5;
      const slot = LCD_WIDTH / (top ? 5 : 4);
      const x = Math.round(slot * (top ? i : i - 5) + (slot - 12) / 2);
      const y = top ? 1 : LCD_HEIGHT - 13;
      const lit = i === cursor || (icon.id === "attention" && calling && frame === 0);
      art(icon.art, x, y, 1, lit ? ink : dark ? "#56694a" : GHOST);
      if (i === cursor) {
        g.fillStyle = ink;
        g.fillRect(x, top ? y + 13 : y - 2, 12, 1);
      }
    });

    const mood = pet.sick || pet.health < 35 ? "sick" : pet.hunger < 30 || pet.happiness < 30 ? "sad" : pet.happiness > 75 ? "happy" : "calm";

    /** The pet standing with its feet at y = 61, with a face to match how it is. */
    const drawPet = (x: number, face: typeof mood | "asleep" | "eating", lift = 0) => {
      const sprite = PETS[pet.form];
      const rows = [...sprite.body, ...sprite.feet[frame]];
      const scale = 2;
      const left = x - (rows[0].length * scale) / 2;
      const top = 62 - rows.length * scale - lift;
      art(rows, left, top, scale);
      const dot = (col: number, row: number, w = 1, h = 1) => {
        g.fillStyle = ink;
        g.fillRect(Math.round(left) + col * scale, Math.round(top) + row * scale, w * scale, h * scale);
      };
      for (const eye of sprite.eyes) {
        if (face === "asleep") dot(eye - (eye < 6 ? 0 : 1), sprite.eyeY + 1, 2);
        else if (face === "sick") {
          dot(eye, sprite.eyeY);
          dot(eye + 1, sprite.eyeY + 1);
        } else if (face === "happy" && frame === 0) {
          dot(eye, sprite.eyeY);
        } else dot(eye, sprite.eyeY, 1, 2);
      }
      const middle = Math.round((sprite.eyes[0] + sprite.eyes[1]) / 2);
      if (face === "eating" && frame === 0) dot(middle - 1, sprite.mouthY, 3, 2);
      else if (face === "happy" || face === "eating") {
        dot(middle - 1, sprite.mouthY);
        dot(middle, sprite.mouthY + 1);
        dot(middle + 1, sprite.mouthY);
      } else if (face === "sad" || face === "sick") {
        dot(middle - 1, sprite.mouthY + 1);
        dot(middle, sprite.mouthY);
        dot(middle + 1, sprite.mouthY + 1);
      } else dot(middle, sprite.mouthY);
    };

    if (pet.departed) {
      art(PROPS.star, 20, 24 + frame * 2, 2);
      art(PROPS.star, 68, 28 - frame * 2, 2);
      centre("WENT HOME", 24);
      centre("TO THE STARS", 32);
      centre("A: NEW EGG", 52);
      return;
    }

    if (away) {
      centre("WELCOME BACK!", 19);
      centre(`${hoursAway(away)} AWAY`, 27);
      if (pet.stage !== "egg") drawPet(48 + (frame ? 3 : -3), mood === "calm" ? "happy" : mood, frame * 2);
      return;
    }

    if (view.name === "menu") {
      const option = view.options[view.index];
      centre(`- ${view.title} -`, 19);
      art(option.art, 48 - option.art[0].length, 27 + frame, 2);
      centre(option.label, 53);
      if (view.options.length > 1) text(`${view.index + 1}/${view.options.length}`, 2, 34);
      return;
    }

    if (view.name === "status") {
      const hearts = (value: number, y: number) => {
        for (let i = 0; i < 4; i++) art(value > i * 25 + 5 ? PROPS.heart : PROPS.hollow, 24 + i * 13, y);
      };
      const meter = (label: string, value: number, y: number) => {
        text(label, 4, y);
        g.fillStyle = ink;
        g.fillRect(42, y, 50, 1);
        g.fillRect(42, y + 4, 50, 1);
        g.fillRect(42, y, 1, 5);
        g.fillRect(91, y, 1, 5);
        g.fillRect(43, y + 1, Math.round(value * 0.48), 3);
      };
      if (view.page === 0) {
        centre(pet.stage === "egg" ? "EGG" : `${FORM_NAMES[pet.form]} - ${pet.stage}`, 22);
        const hours = Math.floor((now - pet.bornAt) / HOUR);
        centre(`AGE ${hours >= 24 ? `${Math.floor(hours / 24)}D` : `${hours}H`}`, 34);
        centre(`WEIGHT ${pet.weight}G`, 44);
      } else if (view.page === 1) {
        centre("HUNGRY", 19);
        hearts(pet.hunger, 27);
        centre("HAPPY", 39);
        hearts(pet.happiness, 47);
      } else if (view.page === 2) {
        meter("HEALTH", pet.health, 22);
        meter("CLEAN", pet.cleanliness, 35);
        meter("ENERGY", pet.energy, 48);
      } else {
        meter("MANNERS", pet.discipline, 22);
        meter("CARE", careScore(pet), 35);
        centre(pet.sick ? "FEELING ILL" : "B: NEXT C: BACK", 49);
      }
      return;
    }

    if (view.name === "game") {
      const reveal = view.reveal;
      if (reveal && now > reveal.until) {
        if (view.round >= 5) return react(usePet.getState().play(view.wins));
        view = { ...view, round: view.round + 1, reveal: null };
        return;
      }
      centre(`ROUND ${view.round}/5  WIN ${view.wins}`, 18);
      drawPet(48 + (reveal ? reveal.side * 20 : 0), reveal ? (reveal.side === view.guess ? "happy" : "sad") : "calm");
      if (!reveal) {
        text(view.guess === -1 ? "<<" : "<", 6, 40);
        text(view.guess === 1 ? ">>" : ">", view.guess === 1 ? 83 : 87, 40);
      }
      return;
    }

    // main screen
    if (pet.stage === "egg") {
      art(EGG, 32 + (frame ? 1 : -1), 30, 2);
      centre(now < message.until ? message.text : "A: KEEP WARM", 20);
      return;
    }
    if (animation && now > animation.until) animation = null;
    if (animation?.kind === "eat" && animation.art) {
      const bites = 1 - (animation.until - now) / 2200;
      art(animation.art.slice(Math.floor(bites * animation.art.length * 0.8)), 10, 42 + Math.floor(bites * animation.art.length * 0.8), 1);
      drawPet(52, "eating");
    } else if (animation?.kind === "clean") {
      const sweep = LCD_WIDTH - (1 - (animation.until - now) / 2200) * (LCD_WIDTH + 12);
      drawPet(40, "happy");
      g.fillStyle = ink;
      for (let y = 18; y < 62; y += 4) g.fillRect(Math.round(sweep) + (y % 8 ? 2 : 0), y, 3, 3);
    } else if (animation?.kind === "medicine") {
      drawPet(52, "calm");
      art(ICONS[4].art, 8 + frame * 3, 36, 2);
    } else if (animation?.kind === "happy") {
      drawPet(48, "happy", frame * 4);
      art(PROPS.heart, 14, 22 + frame * 3);
      art(PROPS.heart, 74, 28 - frame * 3);
    } else if (animation?.kind === "sad") {
      drawPet(48 + (frame ? 2 : -2), "sad");
    } else if (asleep) {
      drawPet(44, "asleep");
      art(PROPS.zed, 66, 30 - frame * 3, 2);
      art(PROPS.zed, 76, 20 + frame * 2);
    } else {
      // wanders from side to side, staying left of any mess
      const span = pet.poops ? 10 : 22;
      const step = Math.floor(now / 1000) % (span * 2);
      const x = pet.sick ? 40 : (pet.poops ? 30 : 48) + (step < span ? step - span / 2 : span * 1.5 - step);
      drawPet(x, mood, mood === "happy" && frame ? 2 : 0);
      for (let i = 0; i < pet.poops; i++) art(PROPS.poop, 84 - i * 11, 53 - (i % 2 === frame ? 1 : 0));
      if (pet.sick) art(PROPS.skull, 70, 22 + frame * 2);
      else if (pet.tantrum && frame) centre("HEY! HEY!", 17);
    }
    if (pet.gift && !animation) art(PROPS.gift, 4, 20 + frame * 2);
    if (now < message.until) centre(message.text, 17);
  }

  /** A sentence for screen readers. */
  function describe() {
    const pet: PetState = usePet.getState().pet;
    if (view.name === "menu") return `${view.title}: ${view.options[view.index].label}`;
    if (view.name === "status") return `Status page ${view.page + 1} of ${STATUS_PAGES}`;
    if (view.name === "game") return `Guessing game, round ${view.round}. Guess ${view.guess === -1 ? "left" : "right"}`;
    if (message.text && Date.now() < message.until) return message.text;
    const wants = needs(pet, Date.now());
    return `${cursor >= 0 ? `${ICONS[cursor].label} selected. ` : ""}${pet.stage}${wants.length ? `, wants ${wants[0].toLowerCase()}` : ""}`;
  }

  return { press, draw, describe };
}
