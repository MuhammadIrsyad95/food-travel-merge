/**
 * Every model in the game has a string key:
 *   food:<chain>:<level>  gen:<id>  ui:<name>  deco:<name>  city:<destination>
 *   person:<destination>:<index>:<mood>
 */
import { Object3D } from "three";
import { destById } from "@/game/destinations";
import type { DestinationId } from "@/game/types";
import { makeCharacter, type Mood } from "./characters";
import { DECORATIONS } from "./decorations";
import { foodModel } from "./food";
import { GENERATOR_MODELS } from "./generators";
import { cached } from "./kit";
import { UI_MODELS } from "./ui";
import { EMBLEMS } from "./worlds";

export interface Model {
  object: Object3D;
  /** camera elevation in radians that shows this kind of object best */
  elevation: number;
  /** fraction of the model's width to frame (very wide models are cropped) */
  crop?: number;
}

export function createModel(key: string): Model {
  const [kind, a, b, c] = key.split(":");
  switch (kind) {
    case "food":
      return { object: foodModel(a, Number(b)), elevation: 0.55 };
    case "gen":
      return { object: cached(key, GENERATOR_MODELS[a]), elevation: 0.38 };
    case "ui":
      return { object: cached(key, UI_MODELS[a]), elevation: a === "kitchen" ? 0.55 : 0.16 };
    case "deco":
      return { object: cached(key, DECORATIONS[a].parts), elevation: 0.25, crop: DECORATIONS[a].overhead ? 0.32 : undefined };
    case "city":
      return { object: cached(key, EMBLEMS[a as DestinationId]), elevation: 0.2 };
    case "person":
      return { object: makeCharacter(destById(a as DestinationId).customers[Number(b)], c as Mood).root, elevation: 0.08 };
    default:
      throw new Error(`Unknown model ${key}`);
  }
}
