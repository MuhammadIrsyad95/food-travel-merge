/** Tableware and ingredients shared by many dishes. Every item sits on y = 0 and is about 1 unit wide. */
import { ball, box, capsule, cone, cyl, dome, lathe, place, ring, torus, tube, type Part, type V3 } from "../kit";

export const CREAM = "#fff4e2";
export const WOOD = "#b97e4f";
export const GOLD = "#f2bc3a";
export const LEAF = "#5fae54";

export const plate = (r = 0.55, color = CREAM, rim = "#f4a6b4"): Part[] => [
  lathe([[0, 0], [r * 0.65, 0], [r, 0.08], [r - 0.03, 0.1], [r * 0.6, 0.045], [0, 0.045]], color, { f: "gloss" }),
  torus(r - 0.015, 0.014, rim, { at: [0, 0.092, 0], rot: [Math.PI / 2, 0, 0], f: "gloss" }),
];

export const board = (w = 1.05, d = 0.75, color = WOOD): Part[] => [box(w, 0.09, d, color, { at: [0, 0.045, 0], r: 0.04, noise: 0.14 })];

export const bowl = (r = 0.45, color = "#8fc7e8", inside = CREAM): Part[] => [
  lathe([[0, 0], [r * 0.45, 0], [r * 0.5, 0.05], [r * 0.85, r * 0.3], [r, r * 0.75]], color, { f: "gloss" }),
  lathe([[r, r * 0.75], [r - 0.05, r * 0.73], [r * 0.78, r * 0.35], [r * 0.4, r * 0.18], [0, r * 0.18]], inside, { f: "gloss" }),
  torus(r - 0.02, 0.028, inside, { at: [0, r * 0.75, 0], rot: [Math.PI / 2, 0, 0], f: "gloss" }),
];

/** A liquid or filling surface for a bowl of radius r. */
export const fill = (r: number, color: string, level = 0.62, f: Part["f"] = "gloss"): Part =>
  cyl(r * 0.92, r * 0.8, 0.05, color, { at: [0, r * level, 0], f });

export const cup = (color = CREAM, liquid = "#7a4526", { r = 0.3, h = 0.36, saucer = true } = {}): Part[] => {
  const y = saucer ? 0.07 : 0;
  return [
    ...(saucer ? plate(r * 1.6, color, "#f28ca0") : []),
    lathe([[0, 0], [r * 0.6, 0], [r * 0.82, h * 0.25], [r, h]], color, { at: [0, y, 0], f: "gloss" }),
    torus(r - 0.012, 0.02, color, { at: [0, y + h, 0], rot: [Math.PI / 2, 0, 0], f: "gloss" }),
    cyl(r - 0.03, r - 0.05, 0.03, liquid, { at: [0, y + h - 0.035, 0], f: "gloss" }),
    torus(h * 0.27, 0.035, color, { at: [r * 0.95, y + h * 0.55, 0], f: "gloss" }),
  ];
};

/** Clear tumbler with stacked drink layers, listed bottom to top. */
export const glass = (layers: string[], { r = 0.27, h = 0.7, straw = "" } = {}): Part[] => {
  const usable = h * 0.82;
  const step = usable / layers.length;
  return [
    ...layers.map((c, i) => {
      const lo = r * (0.74 + (0.26 * i) / layers.length);
      const hi = r * (0.74 + (0.26 * (i + 1)) / layers.length);
      return cyl(hi - 0.035, lo - 0.035, step, c, { at: [0, 0.05 + step * (i + 0.5), 0], f: "gloss" });
    }),
    cyl(r, r * 0.74, h, "#e6f7ff", { at: [0, h / 2, 0], open: true, f: "glass" }),
    cyl(r * 0.74, r * 0.74, 0.05, "#cfeefa", { at: [0, 0.025, 0], f: "gloss" }),
    torus(r, 0.016, "#ffffff", { at: [0, h, 0], rot: [Math.PI / 2, 0, 0], f: "gloss" }),
    ...(straw ? [cyl(0.028, 0.028, h * 0.9, straw, { at: [r * 0.35, h * 0.82, 0], rot: [0, 0, -0.28], f: "gloss" })] : []),
  ];
};

export const bottle = (body: string, label: string, cap: string, { h = 1 } = {}): Part[] => [
  lathe([[0, 0], [0.2, 0], [0.24, 0.05], [0.24, 0.5 * h], [0.09, 0.72 * h], [0.085, 0.9 * h], [0, 0.9 * h]], body, { f: "gloss" }),
  cyl(0.247, 0.247, 0.24 * h, label, { at: [0, 0.3 * h, 0], open: true }),
  cyl(0.11, 0.11, 0.1, cap, { at: [0, 0.93 * h, 0], f: "metal" }),
  ball(0.07, "#ffffff", { at: [0, 0.3 * h, 0.245], scale: [1, 1, 0.2] }),
];

export const leaf = (at: V3, rot: V3 = [0, 0, 0], s = 1, color = LEAF): Part[] =>
  place(
    [ball(0.14, color, { scale: [1.5, 0.16, 0.75], at: [0.16, 0, 0], noise: 0.12 }), cyl(0.009, 0.009, 0.34, "#3f8a44", { at: [0.15, 0.022, 0], rot: [0, 0, Math.PI / 2] })],
    at,
    s,
    rot,
  );

export const strawberry = (at: V3, s = 1): Part[] =>
  place(
    [
      lathe([[0, 0], [0.07, 0.04], [0.14, 0.15], [0.13, 0.23], [0, 0.26]], "#e8324a", { f: "gloss", noise: 0.1 }),
      ...ring(9, 0.115, (x, z, _a, i) => ball(0.009, "#ffe08a", { at: [x, 0.13 + (i % 3) * 0.04, z] })),
      ...ring(5, 0.05, (x, z, a) => ball(0.05, LEAF, { at: [x, 0.265, z], scale: [1.4, 0.25, 0.6], rot: [0, -a, 0] })),
    ],
    at,
    s,
  );

export const blueberry = (at: V3, s = 1) => ball(0.07 * s, "#4a5bb8", { at, f: "gloss" });

export const cherry = (at: V3, s = 1): Part[] =>
  place([ball(0.08, "#d6203f", { f: "gloss" }), tube([[0, 0.06, 0], [0.03, 0.14, 0], [0.09, 0.19, 0]], 0.009, "#5a7a2e")], at, s);

/** Fluted piped cream. */
export const whip = (at: V3, s = 1, color = "#fffaf0"): Part[] =>
  place(
    [
      torus(0.11, 0.07, color, { at: [0, 0.05, 0], rot: [Math.PI / 2, 0, 0] }),
      torus(0.065, 0.055, color, { at: [0, 0.13, 0], rot: [Math.PI / 2, 0, 0] }),
      cone(0.065, 0.14, color, { at: [0, 0.21, 0] }),
    ],
    at,
    s,
  );

export const bean = (at: V3, rot: V3 = [0, 0, 0], s = 1): Part[] =>
  place(
    [
      ball(0.13, "#7a3f22", { scale: [1.35, 0.85, 1], f: "gloss", noise: 0.1 }),
      tube([[-0.15, 0.06, 0.02], [-0.05, 0.112, -0.015], [0.06, 0.112, 0.015], [0.15, 0.06, -0.02]], 0.014, "#3d1c0e"),
    ],
    at,
    s,
    rot,
  );

export const appleBody = (color = "#e2383f"): Part[] => [
  lathe(
    [[0, 0.07], [0.12, 0], [0.27, 0.03], [0.37, 0.2], [0.38, 0.38], [0.3, 0.54], [0.17, 0.6], [0.06, 0.57], [0, 0.53]],
    color,
    { f: "gloss", top: "#ff6a52", noise: 0.06 },
  ),
  tube([[0, 0.52, 0], [0.01, 0.66, 0], [0.07, 0.74, 0]], 0.028, "#6b4526"),
];

/** Half-moon apple or pear slice lying on its side. */
export const slice = (at: V3, rot: V3, skin = "#e2383f", flesh = "#fff1c4", s = 1): Part[] =>
  place(
    [
      cyl(0.24, 0.24, 0.1, flesh, { seg: 24 }),
      torus(0.24, 0.035, skin, { rot: [Math.PI / 2, 0, 0], f: "gloss" }),
      ball(0.022, "#6b3b22", { at: [0.03, 0.06, 0.02], scale: [1.4, 0.5, 0.8] }),
      ball(0.022, "#6b3b22", { at: [-0.05, 0.06, -0.01], scale: [1.4, 0.5, 0.8] }),
    ],
    at,
    s,
    rot,
  );

export const citrus = (at: V3, color = "#ffd93a", s = 1): Part[] =>
  place(
    [
      cyl(0.19, 0.19, 0.04, color, { f: "gloss" }),
      cyl(0.155, 0.155, 0.05, "#fff6cf", { f: "gloss" }),
      ...ring(7, 0.076, (x, z, a) => ball(0.062, color, { at: [x, 0.02, z], rot: [0, -a, 0], scale: [1.1, 0.28, 0.55], f: "gloss" })),
    ],
    at,
    s,
    [Math.PI / 2 - 0.25, 0, 0],
  );

export const scoop = (at: V3, color: string, s = 1): Part[] =>
  place(
    [ball(0.22, color, { noise: 0.09 }), torus(0.19, 0.055, color, { at: [0, -0.09, 0], rot: [Math.PI / 2, 0, 0], noise: 0.12 })],
    at,
    s,
  );

export const sprinkles = (at: V3, r: number, n = 14): Part[] => {
  const colors = ["#ff5c8a", "#ffd23f", "#4cc9f0", "#8ac926", "#ffffff"];
  return Array.from({ length: n }, (_, i) => {
    const a = i * 2.4;
    const d = r * Math.sqrt((i + 0.5) / n);
    return capsule(0.012, 0.05, colors[i % 5], {
      at: [at[0] + Math.cos(a) * d, at[1] - (d / r) ** 2 * r * 0.35, at[2] + Math.sin(a) * d],
      rot: [Math.PI / 2, 0, a * 3],
      f: "gloss",
    });
  });
};

export const crown = (at: V3, s = 1): Part[] =>
  place(
    [
      cyl(0.17, 0.16, 0.1, GOLD, { open: true, f: "metal" }),
      ...ring(5, 0.17, (x, z) => [cone(0.05, 0.13, GOLD, { at: [x, 0.1, z], f: "metal" }), ball(0.028, "#e8486a", { at: [x, 0.17, z], f: "gloss" })]),
    ],
    at,
    s,
  );

export const herb = (at: V3): Part[] => ring(3, 0.04, (x, z, a) => leaf([at[0] + x, at[1], at[2] + z], [0, -a, 0.3], 0.45));

export const chopsticks = (at: V3, rot: V3 = [0, 0, 0]): Part[] =>
  place(
    [
      cyl(0.022, 0.012, 0.9, "#8a4a2c", { rot: [0, 0, Math.PI / 2], f: "gloss" }),
      cyl(0.022, 0.012, 0.9, "#8a4a2c", { at: [0, 0, 0.07], rot: [0, 0.05, Math.PI / 2], f: "gloss" }),
    ],
    at,
    1,
    rot,
  );

export const sparkle = (at: V3, s = 1): Part[] =>
  place(
    [
      ball(0.09, "#ffe56b", { scale: [0.22, 1.4, 0.22], f: "glow" }),
      ball(0.09, "#ffe56b", { scale: [1.4, 0.22, 0.22], f: "glow" }),
    ],
    at,
    s,
  );

export { dome };
