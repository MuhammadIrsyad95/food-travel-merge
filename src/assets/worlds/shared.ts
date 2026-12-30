/** Building blocks for the city dioramas. The café stands around x = -0.6, z = -1.8. */
import { ball, box, cone, cyl, dome, place, ring, torus, type Part, type V3 } from "../kit";
import { GOLD, WOOD } from "../food/common";
import { FOOD } from "../food";

export interface Sign {
  text: string;
  at: V3;
  width: number;
  bg: string;
  fg: string;
  rotY?: number;
  glow?: boolean;
}

export interface Mover {
  parts: () => Part[];
  z: number;
  y?: number;
  span: number;
  speed: number;
  offset?: number;
  scale?: number;
}

export interface World {
  /** static geometry close to the camera; casts shadows */
  parts: Part[];
  /** distant scenery; no shadows */
  backdrop: Part[];
  signs: Sign[];
  steam: V3[];
  movers: Mover[];
  water: { at: V3; w: number; d: number; color: string }[];
  ambient?: "petals" | "fireflies" | "drizzle" | "leaves";
  light: { sun: string; sunI: number; sky: string; ground: string; hemiI: number; pos: V3 };
}

export const newWorld = (light: World["light"]): World => ({ parts: [], backdrop: [], signs: [], steam: [], movers: [], water: [], light });

export const food = (chain: string, level: number, at: V3, scale = 0.4, rotY = 0): Part[] => place(FOOD[chain][level - 1](), at, scale, [0, rotY, 0]);

type GroundStyle = "cobble" | "plank" | "slab" | "sand" | "brick" | "asphalt";

export const ground = (style: GroundStyle, colors: string[], mortar: string): Part[] =>
  paving(style, colors, mortar).map((p) => ({ ...p, floor: true }));

function paving(style: GroundStyle, colors: string[], mortar: string): Part[] {
  const out: Part[] = [box(70, 0.2, 50, mortar, { at: [0, -0.16, -6], r: 0.01 })];
  const pick = (i: number) => colors[(i * 7 + (i >> 2)) % colors.length];
  if (style === "plank") {
    for (let row = 0; row < 24; row++)
      for (let i = -3; i < 3; i++)
        out.push(box(2.95, 0.08, 0.4, pick(row * 5 + i + 9), { at: [i * 3 + (row % 2) * 1.5 + 1.5, -0.04, -4 + row * 0.42], r: 0.02, noise: 0.14 }));
    return out;
  }
  if (style === "sand") {
    out.push(box(70, 0.1, 50, colors[0], { at: [0, -0.07, -6], r: 0.01, noise: 0.08 }));
    for (let i = 0; i < 90; i++) out.push(ball(0.03 + (i % 3) * 0.015, pick(i), { at: [Math.sin(i * 12.9) * 8, -0.015, Math.cos(i * 7.3) * 5 + 1], scale: [1.3, 0.5, 1] }));
    return out;
  }
  const size = style === "cobble" ? [0.46, 0.4] : style === "brick" ? [0.62, 0.3] : style === "asphalt" ? [1.2, 1.2] : [0.98, 0.98];
  const cols = Math.ceil(17 / size[0]);
  const rows = Math.ceil(10.5 / size[1]);
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols; c++)
      out.push(
        box(size[0] - 0.04, 0.09, size[1] - 0.04, pick(r * cols + c), {
          at: [-8.5 + c * size[0] + (style === "slab" ? 0 : (r % 2) * size[0] * 0.5), -0.045, -4 + r * size[1]],
          r: style === "cobble" ? 0.1 : 0.025,
          seg: 1,
          noise: 0.07,
        }),
      );
  return out;
}

export const windowUnit = (at: V3, w: number, h: number, frame: string, o: { arch?: boolean; shutters?: string; flowers?: string; glass?: string } = {}): Part[] =>
  place(
    [
      box(w + 0.13, h + 0.13, 0.08, frame, {}),
      box(w, h, 0.05, o.glass ?? "#ffe6a3", { at: [0, 0, 0.035], f: "glow" }),
      box(0.035, h, 0.03, frame, { at: [0, 0, 0.07], r: 0.008 }),
      box(w, 0.035, 0.03, frame, { at: [0, h * 0.1, 0.07], r: 0.008 }),
      ...(o.arch ? [cyl((w + 0.13) / 2, (w + 0.13) / 2, 0.08, frame, { at: [0, h / 2 + 0.06, 0], rot: [Math.PI / 2, 0, 0] }), cyl(w / 2, w / 2, 0.05, o.glass ?? "#ffe6a3", { at: [0, h / 2 + 0.05, 0.035], rot: [Math.PI / 2, 0, 0], f: "glow" })] : []),
      ...(o.shutters
        ? [-1, 1].flatMap((s) => [
            box(w * 0.34, h + 0.06, 0.07, o.shutters!, { at: [s * (w * 0.68 + 0.04), 0, 0.02] }),
            ...[-0.25, 0, 0.25].map((t) => box(w * 0.26, 0.025, 0.02, frame, { at: [s * (w * 0.68 + 0.04), t * h, 0.065], r: 0.006 })),
          ])
        : []),
      ...(o.flowers
        ? [
            box(w + 0.18, 0.14, 0.2, WOOD, { at: [0, -h / 2 - 0.12, 0.1] }),
            ...[-0.36, -0.12, 0.12, 0.36].flatMap((t, i) => [
              ball(0.1, "#57a04e", { at: [t * w, -h / 2 - 0.02, 0.12], noise: 0.3 }),
              ball(0.055, i % 2 ? "#fff4e2" : o.flowers!, { at: [t * w, -h / 2 + 0.05, 0.18] }),
            ]),
          ]
        : []),
    ],
    at,
  );

export const door = (at: V3, color: string, o: { w?: number; h?: number; arch?: boolean } = {}): Part[] => {
  const w = o.w ?? 0.62;
  const h = o.h ?? 1.25;
  return place(
    [
      box(w + 0.16, h + 0.1, 0.07, "#fff4e2", { at: [0, h / 2 + 0.02, -0.02] }),
      ...(o.arch ? [cyl((w + 0.16) / 2, (w + 0.16) / 2, 0.07, "#fff4e2", { at: [0, h + 0.05, -0.02], rot: [Math.PI / 2, 0, 0] }), cyl(w / 2, w / 2, 0.09, color, { at: [0, h, 0], rot: [Math.PI / 2, 0, 0], f: "gloss" })] : []),
      box(w, h, 0.09, color, { at: [0, h / 2, 0], f: "gloss" }),
      box(w * 0.66, h * 0.36, 0.03, "#ffe6a3", { at: [0, h * 0.7, 0.05], f: "glow" }),
      box(w * 0.66, h * 0.26, 0.03, color, { at: [0, h * 0.24, 0.055] }),
      ball(0.04, GOLD, { at: [w * 0.33, h * 0.46, 0.08], f: "metal" }),
      box(w + 0.3, 0.09, 0.3, "#d8d2c8", { at: [0, 0.045, 0.1] }),
    ],
    at,
  );
};

export const awning = (at: V3, width: number, a: string, b = "#fffaf0", depth = 0.66): Part[] => {
  const n = Math.round(width / 0.3);
  const w = width / n;
  return place(
    Array.from({ length: n }, (_, i) => {
      const x = -width / 2 + w * (i + 0.5);
      const c = i % 2 ? b : a;
      return [box(w, 0.06, depth, c, { at: [x, 0, 0], rot: [0.42, 0, 0], r: 0.015 }), cyl(w / 2, w / 2, 0.04, c, { at: [x, -0.14, depth * 0.45], rot: [Math.PI / 2, 0, 0] })];
    }).flat(),
    at,
  );
};

/** Triangular gable roof with its ridge running front to back. */
export const gable = (at: V3, w: number, h: number, d: number, color: string): Part =>
  cyl(1, 1, d, color, { seg: 3, at: [at[0], at[1] + h / 3, at[2]], rot: [-Math.PI / 2, 0, 0], scale: [w / 1.732, 1, h / 1.5] });

/** Wide East Asian tiled roof with upturned eaves and ridge. */
export const tiledRoof = (at: V3, w: number, d: number, color: string, trim: string): Part[] =>
  place(
    [
      cone(0.7071, 0.55, color, { at: [0, 0.28, 0], rot: [0, Math.PI / 4, 0], seg: 4, scale: [w, 1, d] }),
      box(w, 0.09, d, color, { at: [0, 0.03, 0], r: 0.03 }),
      box(w * 0.42, 0.14, 0.18, trim, { at: [0, 0.56, 0] }),
      ...[-1, 1].flatMap((sx) => [-1, 1].map((sz) => cone(0.09, 0.34, color, { at: [(sx * w) / 2, 0.14, (sz * d) / 2], rot: [sz * 0.5, 0, -sx * 0.9] }))),
      ...Array.from({ length: Math.round(w / 0.24) }, (_, i, ) => cyl(0.045, 0.045, 0.12, trim, { at: [-w / 2 + 0.12 + i * 0.24, 0.02, d / 2], rot: [Math.PI / 2, 0, 0] })),
    ],
    at,
  );

export const tableSet = (at: V3, top: string, seat: string, meal?: [string, number, string, number]): Part[] => [
  ...place(
    [
      cyl(0.24, 0.28, 0.05, "#5b5f70", { at: [0, 0.025, 0], f: "metal" }),
      cyl(0.045, 0.06, 0.56, "#5b5f70", { at: [0, 0.3, 0], f: "metal" }),
      cyl(0.46, 0.46, 0.06, top, { at: [0, 0.6, 0], f: "gloss" }),
      torus(0.455, 0.02, seat, { at: [0, 0.6, 0], rot: [Math.PI / 2, 0, 0], f: "gloss" }),
      ...[-0.68, 0.68].flatMap((x) => [
        ...[-0.13, 0.13].flatMap((dx) => [-0.13, 0.13].map((dz) => cyl(0.022, 0.018, 0.38, WOOD, { at: [x + dx, 0.19, dz] }))),
        cyl(0.2, 0.2, 0.09, seat, { at: [x, 0.42, 0], f: "gloss" }),
        ...[-0.13, 0.13].map((dz) => cyl(0.022, 0.022, 0.46, WOOD, { at: [x + Math.sign(x) * 0.17, 0.64, dz] })),
        box(0.07, 0.2, 0.36, seat, { at: [x + Math.sign(x) * 0.17, 0.82, 0], f: "gloss" }),
      ]),
    ],
    at,
  ),
  ...(meal ? [...food(meal[0], meal[1], [at[0] - 0.18, at[1] + 0.63, at[2]], 0.28, 0.3), ...food(meal[2], meal[3], [at[0] + 0.19, at[1] + 0.63, at[2] + 0.05], 0.24, -0.3)] : []),
];

/** Street-side display counter carrying the city's own dishes. */
export const displayCounter = (at: V3, dest: string, body: string, trim: string): Part[] => [
  ...place(
    [
      box(1.9, 0.72, 0.6, body, { at: [0, 0.36, 0] }),
      box(2.04, 0.09, 0.74, trim, { at: [0, 0.76, 0], f: "gloss" }),
      ...[-0.6, 0, 0.6].map((x) => box(0.48, 0.44, 0.04, trim, { at: [x, 0.36, 0.3] })),
    ],
    at,
  ),
  ...food("bakery", 3, [at[0] - 0.66, at[1] + 0.8, at[2]], 0.42),
  ...food(`${dest}-dish`, 3, [at[0] - 0.2, at[1] + 0.8, at[2] + 0.04], 0.42),
  ...food("fruit", 4, [at[0] + 0.28, at[1] + 0.8, at[2]], 0.38),
  ...food(`${dest}-drink`, 3, [at[0] + 0.72, at[1] + 0.8, at[2]], 0.38),
];

export interface Owned {
  dest: string;
  seating: number;
  charm: number;
  kitchen: number;
  pantry: number;
}

/** Things every restaurant gains from upgrades, whatever the city. */
export function upgrades(w: World, o: Owned, accent: string, seat: string) {
  const meals = (n: number): [string, number, string, number] => [`${o.dest}-dish`, 2 + (n % 2), n % 2 ? "coffee" : `${o.dest}-drink`, 3];
  w.parts.push(...tableSet([-2.15, 0, 1.15], "#fff8ee", seat, meals(0)), ...tableSet([1.5, 0, 1.4], "#fff8ee", accent, meals(1)));
  if (o.seating > 0) w.parts.push(...tableSet([-0.45, 0, 2.55], "#fff8ee", accent, meals(2)));
  if (o.seating > 1) w.parts.push(...tableSet([3.1, 0, 2.6], "#fff8ee", seat, meals(3)));
  w.steam.push([-2.3, 0.85, 1.15], [1.7, 0.85, 1.45]);

  if (o.kitchen > 0) w.parts.push(...food(`${o.dest}-dish`, 4, [-0.95, 0.8, 0.05], 0.4));
  // further showpieces stand on little pedestals either side of the counter
  const pedestal = (x: number, chain: string): Part[] => [
    cyl(0.05, 0.09, 0.75, "#8a5a40", { at: [x, 0.38, 0.35] }),
    cyl(0.27, 0.24, 0.07, "#fff4e2", { at: [x, 0.78, 0.35], f: "gloss" }),
    ...food(chain, 6, [x, 0.82, 0.35], 0.46),
  ];
  if (o.kitchen > 1) w.parts.push(...pedestal(0.85, "bakery"));
  if (o.kitchen > 2) w.parts.push(...pedestal(-1.95, "coffee"));
  if (o.pantry > 0)
    for (let i = 0; i < o.pantry; i++)
      w.parts.push(
        ...place(
          [
            cyl(0.22, 0.22, 0.5, "#a96f3c", { at: [0, 0.25, 0], noise: 0.2 }),
            torus(0.225, 0.02, "#5d4037", { at: [0, 0.12, 0], rot: [Math.PI / 2, 0, 0] }),
            torus(0.225, 0.02, "#5d4037", { at: [0, 0.38, 0], rot: [Math.PI / 2, 0, 0] }),
          ],
          [-2.55 - (i % 2) * 0.45, i === 2 ? 0.5 : 0, -0.5],
        ),
      );
  if (o.charm > 0) w.parts.push(...[-2.15, 1.0].flatMap((x) => [cyl(0.13, 0.1, 0.3, "#c9704f", { at: [x, 0.15, -0.75] }), ball(0.2, "#4e9a4a", { at: [x, 0.45, -0.75], noise: 0.3 }), ball(0.14, "#4e9a4a", { at: [x, 0.72, -0.75], noise: 0.3 })]));
  if (o.charm > 1) w.parts.push(...ring(7, 0, (_x, _z, _a, i) => ball(0.055, GOLD, { at: [-2.1 + i * 0.5, 2.55, -0.72], f: "glow" })));
  if (o.charm > 2)
    // golden welcome stars on posts
    w.parts.push(
      ...[-2.6, 1.9].flatMap((x) => [
        cyl(0.14, 0.17, 0.1, "#8a5a40", { at: [x, 0.05, 0.35] }),
        cyl(0.025, 0.025, 1.0, GOLD, { at: [x, 0.55, 0.35], f: "metal" }),
        ball(0.12, GOLD, { at: [x, 1.18, 0.35], f: "glow" }),
        ...ring(5, 0.17, (dx, dy) => cone(0.07, 0.17, "#ffd23a", { at: [x + dx, 1.18 + dy, 0.35], rot: [0, 0, Math.atan2(dy, dx) - Math.PI / 2], f: "glow" }), Math.PI / 2),
      ]),
    );
}

export { dome, GOLD, WOOD };
