/** Street furniture and vehicles used by both the decorations and the city worlds. */
import { ball, box, capsule, cone, cyl, dome, lathe, place, ring, torus, tube, type Part, type V3 } from "../kit";
import { GOLD, leaf, WOOD } from "../food/common";

export const flowerPot = (at: V3, bloom = "#ff8fab", s = 1, pot = "#c9704f"): Part[] =>
  place(
    [
      lathe([[0, 0], [0.16, 0], [0.22, 0.28], [0.25, 0.29], [0.25, 0.34], [0, 0.32]], pot, { f: "gloss" }),
      ball(0.22, "#57a04e", { at: [0, 0.42, 0], scale: [1.1, 0.75, 1.1], noise: 0.35 }),
      ...ring(7, 0.18, (x, z, _a, i) => [
        ball(0.07, bloom, { at: [x, 0.5 + (i % 3) * 0.04, z], scale: [1, 0.7, 1] }),
        ball(0.025, "#fff1a8", { at: [x, 0.55 + (i % 3) * 0.04, z] }),
      ]),
      ball(0.075, bloom, { at: [0, 0.6, 0] }),
    ],
    at,
    s,
  );

export const tulips = (at: V3, s = 1): Part[] =>
  place(
    [
      box(0.9, 0.24, 0.32, WOOD, { at: [0, 0.12, 0], noise: 0.14 }),
      ...[-0.32, -0.11, 0.1, 0.31].flatMap((x, i) => [
        cyl(0.015, 0.015, 0.3, "#4e9a3f", { at: [x, 0.38, 0] }),
        lathe([[0, 0], [0.085, 0.05], [0.09, 0.13], [0.05, 0.18], [0, 0.1]], ["#ff5c7a", "#ffc22e", "#c86bd8", "#ff8a4a"][i], { at: [x, 0.5, 0], f: "gloss" }),
        ...leaf([x, 0.26, 0.06], [0, -0.6, 0.9], 0.55),
      ]),
    ],
    at,
    s,
  );

export const lampPost = (at: V3, color = "#3b4256", light = "#ffe29a", s = 1): Part[] =>
  place(
    [
      cyl(0.13, 0.18, 0.2, color, { at: [0, 0.1, 0], f: "metal" }),
      cyl(0.04, 0.06, 1.8, color, { at: [0, 1.0, 0], f: "metal" }),
      torus(0.075, 0.025, color, { at: [0, 0.55, 0], rot: [Math.PI / 2, 0, 0], f: "metal" }),
      cyl(0.15, 0.1, 0.28, light, { at: [0, 2.02, 0], seg: 6, f: "glow" }),
      ...ring(6, 0.14, (x, z) => cyl(0.012, 0.012, 0.3, color, { at: [x, 2.02, z] })),
      cone(0.23, 0.18, color, { at: [0, 2.25, 0], seg: 6, f: "metal" }),
      ball(0.04, GOLD, { at: [0, 2.37, 0], f: "metal" }),
      torus(0.11, 0.018, color, { at: [0.11, 1.62, 0], arc: Math.PI, f: "metal" }),
      torus(0.11, 0.018, color, { at: [-0.11, 1.62, 0], arc: Math.PI, f: "metal" }),
    ],
    at,
    s,
  );

export const paperLantern = (at: V3, color = "#ef5340", s = 1): Part[] =>
  place(
    [
      ball(0.17, color, { scale: [1, 1.2, 1], f: "glow" }),
      ...[-0.09, 0, 0.09].map((y) => torus(0.168 - Math.abs(y) * 0.25, 0.007, "#a82e28", { at: [0, y, 0], rot: [Math.PI / 2, 0, 0] })),
      cyl(0.085, 0.085, 0.06, "#2b2530", { at: [0, 0.21, 0] }),
      cyl(0.085, 0.085, 0.06, "#2b2530", { at: [0, -0.21, 0] }),
      cyl(0.01, 0.01, 0.14, GOLD, { at: [0, -0.3, 0] }),
    ],
    at,
    s,
  );

export const wheel = (at: V3, r = 0.18): Part[] => [
  torus(r, r * 0.28, "#2c2a33", { at }),
  cyl(r * 0.55, r * 0.55, r * 0.3, "#d8dbe4", { at, rot: [Math.PI / 2, 0, 0], f: "metal" }),
];

export const car = (body: string, roof: string): Part[] => [
  box(1.5, 0.36, 0.7, body, { at: [0, 0.38, 0], r: 0.16, f: "gloss" }),
  box(0.8, 0.32, 0.64, roof, { at: [-0.08, 0.68, 0], r: 0.14, f: "gloss" }),
  box(0.66, 0.2, 0.66, "#bfe6f7", { at: [-0.08, 0.7, 0], r: 0.05, f: "gloss" }),
  box(0.06, 0.22, 0.67, roof, { at: [-0.08, 0.7, 0], r: 0.01 }),
  ...[-0.45, 0.45].flatMap((x) => [-0.34, 0.34].flatMap((z) => wheel([x, 0.19, z]))),
  ...[-0.22, 0.22].map((z) => ball(0.07, "#fff3b0", { at: [0.75, 0.4, z], f: "glow" })),
  box(0.18, 0.1, 0.3, "#ffffff", { at: [-0.08, 0.9, 0], f: "gloss" }),
];

export const doubleDecker = (): Part[] => [
  box(1.8, 1.25, 0.72, "#d5303c", { at: [0, 0.82, 0], r: 0.18, f: "gloss" }),
  ...[0.68, 1.14].flatMap((y) => [-0.62, -0.2, 0.22, 0.64].map((x) => box(0.32, 0.25, 0.75, "#cdeefb", { at: [x, y, 0], r: 0.05, f: "gloss" }))),
  box(1.82, 0.05, 0.74, "#ffd86b", { at: [0, 0.91, 0], r: 0.01 }),
  ...[-0.55, 0.55].flatMap((x) => [-0.36, 0.36].flatMap((z) => wheel([x, 0.2, z], 0.2))),
];

export const tuktuk = (color = "#2fa58c"): Part[] => [
  box(1.0, 0.34, 0.66, color, { at: [-0.12, 0.38, 0], r: 0.12, f: "gloss" }),
  box(0.4, 0.5, 0.42, color, { at: [0.52, 0.46, 0], r: 0.18, f: "gloss" }),
  box(1.2, 0.09, 0.74, "#ffc22e", { at: [-0.02, 1.18, 0], r: 0.04, f: "gloss" }),
  ...[-0.55, 0.3].flatMap((x) => [-0.29, 0.29].map((z) => cyl(0.022, 0.022, 0.66, "#d8dbe4", { at: [x, 0.86, z], f: "metal" }))),
  box(0.3, 0.16, 0.56, "#d5303c", { at: [-0.34, 0.63, 0], r: 0.07 }),
  ball(0.08, "#fff3b0", { at: [0.73, 0.52, 0], f: "glow" }),
  ...wheel([0.55, 0.19, 0], 0.19),
  ...[-0.36, 0.36].flatMap((z) => wheel([-0.42, 0.2, z], 0.2)),
];

export const gondola = (): Part[] => [
  lathe([[0, 0], [0.18, 0.04], [0.28, 0.2]], "#252131", { scale: [3.6, 1, 1], f: "gloss" }),
  torus(0.28, 0.022, GOLD, { at: [0, 0.2, 0], rot: [Math.PI / 2, 0, 0], scale: [3.6, 1, 1], f: "metal" }),
  tube([[0.92, 0.18, 0], [1.14, 0.36, 0], [1.12, 0.6, 0]], 0.032, "#252131", { f: "gloss" }),
  tube([[-0.92, 0.18, 0], [-1.12, 0.32, 0], [-1.16, 0.46, 0]], 0.032, "#252131", { f: "gloss" }),
  ...[1.12, -1.16].map((x, i) => ball(0.055, GOLD, { at: [x, i ? 0.5 : 0.64, 0], f: "metal" })),
  box(0.42, 0.13, 0.34, "#c8324a", { at: [0.18, 0.23, 0], r: 0.06 }),
  // gondolier
  capsule(0.11, 0.22, "#f4f4fa", { at: [-0.55, 0.45, 0] }),
  ...[0.4, 0.5].map((y) => torus(0.112, 0.016, "#2f4a8a", { at: [-0.55, y, 0], rot: [Math.PI / 2, 0, 0] })),
  ball(0.12, "#f2c29b", { at: [-0.55, 0.77, 0] }),
  cyl(0.19, 0.19, 0.025, "#f4d98a", { at: [-0.55, 0.86, 0] }),
  cyl(0.11, 0.11, 0.09, "#f4d98a", { at: [-0.55, 0.91, 0] }),
  torus(0.11, 0.016, "#c8324a", { at: [-0.55, 0.88, 0], rot: [Math.PI / 2, 0, 0] }),
  cyl(0.018, 0.018, 1.3, WOOD, { at: [-0.34, 0.45, 0.22], rot: [0.25, 0, -0.55] }),
];

export const bicycle = (color = "#4f8f9f"): Part[] => [
  ...[-0.42, 0.42].flatMap((x) => [torus(0.27, 0.025, "#2c2a33", { at: [x, 0.3, 0] }), ...ring(4, 0, (_x, _z, a) => cyl(0.006, 0.006, 0.52, "#c8ccd8", { at: [x, 0.3, 0], rot: [0, 0, a / 2] }))]),
  tube([[-0.42, 0.3, 0], [-0.14, 0.62, 0], [0.26, 0.62, 0], [0.42, 0.3, 0]], 0.022, color, { f: "gloss" }),
  tube([[-0.42, 0.3, 0], [0.0, 0.3, 0], [-0.14, 0.62, 0]], 0.022, color, { f: "gloss" }),
  tube([[0.0, 0.3, 0], [0.26, 0.62, 0], [0.24, 0.8, 0]], 0.022, color, { f: "gloss" }),
  box(0.2, 0.055, 0.09, "#7a4a2a", { at: [-0.16, 0.68, 0] }),
  cyl(0.018, 0.018, 0.3, "#2c2a33", { at: [0.24, 0.81, 0], rot: [Math.PI / 2, 0, 0] }),
  lathe([[0, 0], [0.11, 0], [0.16, 0.18]], "#c99a5a", { at: [0.52, 0.6, 0], noise: 0.3 }),
  ball(0.08, "#ff8fab", { at: [0.49, 0.8, 0.02] }),
  ball(0.07, "#ffd23a", { at: [0.57, 0.79, -0.04] }),
];

export const tree = (at: V3, leafColor = "#6fb35c", s = 1, blossom = false): Part[] =>
  place(
    [
      cyl(0.08, 0.14, 0.85, "#8a5a40", { at: [0, 0.42, 0], noise: 0.2 }),
      cyl(0.035, 0.06, 0.4, "#8a5a40", { at: [0.14, 0.82, 0], rot: [0, 0, -0.7] }),
      cyl(0.035, 0.06, 0.4, "#8a5a40", { at: [-0.14, 0.78, 0], rot: [0, 0, 0.7] }),
      ball(0.45, leafColor, { at: [0, 1.28, 0], noise: 0.2 }),
      ball(0.32, leafColor, { at: [0.36, 1.08, 0.08], noise: 0.2 }),
      ball(0.31, leafColor, { at: [-0.36, 1.12, 0.02], noise: 0.2 }),
      ball(0.29, leafColor, { at: [0.06, 1.55, 0.14], noise: 0.2 }),
      ...(blossom
        ? ring(16, 0.42, (x, z, _a, i) => ball(0.055, i % 2 ? "#fff0f4" : "#ff8fb4", { at: [x * (1 - (i % 3) * 0.15), 1.05 + (i % 4) * 0.17, z + 0.08] }))
        : []),
    ],
    at,
    s,
  );

export const palm = (at: V3, s = 1, lean = 0.12): Part[] =>
  place(
    [
      ...[0, 1, 2, 3, 4, 5].map((i) => cyl(0.085 - i * 0.006, 0.11 - i * 0.006, 0.42, i % 2 ? "#a97f52" : "#98704a", { at: [(i * i * lean) / 12, 0.2 + i * 0.4, 0], rot: [0, 0, -i * lean * 0.14] })),
      ...ring(8, 0.42, (x, z, a, i) => [
        ball(0.5, i % 2 ? "#3f9e56" : "#55b866", { at: [2.9 * lean + x, 2.46 - (i % 2) * 0.08, z], rot: [0, -a, -0.35], scale: [1.25, 0.09, 0.32], noise: 0.15 }),
      ]),
      ...ring(3, 0.12, (x, z) => ball(0.11, "#8a5a2e", { at: [2.9 * lean + x, 2.3, z] })),
    ],
    at,
    s,
  );

export const bush = (at: V3, color = "#5fa452", s = 1): Part[] =>
  place([ball(0.3, color, { at: [0, 0.2, 0], noise: 0.3 }), ball(0.22, color, { at: [0.27, 0.14, 0.04], noise: 0.3 }), ball(0.2, color, { at: [-0.26, 0.13, 0.05], noise: 0.3 })], at, s);

export const umbrellaTable = (at: V3, color: string): Part[] =>
  place(
    [
      cyl(0.27, 0.3, 0.05, "#4a4d5e", { at: [0, 0.025, 0], f: "metal" }),
      cyl(0.025, 0.025, 1.7, "#e8e4dc", { at: [0, 0.85, 0], f: "metal" }),
      cyl(0.46, 0.46, 0.06, "#fff8ee", { at: [0, 0.6, 0], f: "gloss" }),
      cone(0.92, 0.36, color, { at: [0, 1.74, 0], seg: 12 }),
      ...ring(12, 0.87, (x, z, _a, i) => ball(0.11, i % 2 ? "#fff8ee" : color, { at: [x, 1.56, z], scale: [1, 0.7, 1] })),
      ball(0.06, GOLD, { at: [0, 1.95, 0], f: "metal" }),
    ],
    at,
  );

export { dome };
