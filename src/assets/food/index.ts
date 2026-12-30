import { cached } from "../kit";
import { ASIA } from "./asia";
import { EUROPE } from "./europe";
import { NEWYORK } from "./newyork";
import { UNIVERSAL } from "./universal";

export const FOOD = { ...UNIVERSAL, ...EUROPE, ...ASIA, ...NEWYORK };

/** A clone of the model for a chain level (1-based). Geometry is built once and shared. */
export const foodModel = (chain: string, level: number, shadows = false) =>
  cached(`food:${chain}:${level}:${shadows}`, FOOD[chain][level - 1], shadows);
