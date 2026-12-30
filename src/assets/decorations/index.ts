/** The 32 collectable decorations. `overhead` ones hang above the café instead of standing on a spot. */
import { ball, box, capsule, cone, cyl, dome, lathe, place, ring, torus, tube, type Part, type V3 } from "../kit";
import { GOLD, leaf, WOOD } from "../food/common";
import { bicycle, car, doubleDecker, flowerPot, gondola, paperLantern, tuktuk, tulips, umbrellaTable } from "./props";

interface Decoration {
  parts: () => Part[];
  overhead?: boolean;
}

/** A sagging string across the front of the café with something hanging from it. */
function strand(item: (at: V3, i: number) => Part[], n = 15, wire = "#5d5560"): Part[] {
  const at = (i: number): V3 => {
    const t = i / (n - 1);
    return [-3.4 + t * 6.8, 2.95 - Math.sin(t * Math.PI * 2) ** 2 * 0.28, 0.25];
  };
  return [tube(Array.from({ length: n }, (_, i) => at(i)), 0.012, wire), ...Array.from({ length: n }, (_, i) => item(at(i), i)).flat()];
}

const bunting = (colors: string[]) =>
  strand((p, i) => [cone(0.15, 0.3, colors[i % colors.length], { at: [p[0], p[1] - 0.16, p[2]], rot: [Math.PI, 0, 0], scale: [1, 1, 0.18], seg: 3 })]);

const flame = (at: V3, s = 1): Part[] => place([cone(0.08, 0.22, "#ff9a2e", { at: [0, 0.1, 0], f: "glow" }), ball(0.07, "#ffd23a", { f: "glow" })], at, s);

export const DECORATIONS: Record<string, Decoration> = {
  tulips: { parts: () => [...tulips([0, 0, 0]), ...tulips([0.25, 0, 0.45], 0.8)] },
  balloons: {
    parts: () => [
      box(0.75, 0.42, 0.45, "#f0607a", { at: [0, 0.4, 0], f: "gloss" }),
      box(0.82, 0.06, 0.52, "#fff4e2", { at: [0, 0.64, 0] }),
      ...[-0.28, 0.28].flatMap((x) => [torus(0.16, 0.035, "#3b4256", { at: [x, 0.18, 0.25] })]),
      ...["#ff5c7a", "#ffd23a", "#5cc8ff", "#a97ff0", "#6fd68a"].flatMap((c, i) => {
        const x = (i - 2) * 0.22;
        const y = 1.45 + (i % 2) * 0.32;
        return [
          ball(0.19, c, { at: [x, y, (i % 2) * 0.1], scale: [1, 1.2, 1], f: "gloss" }),
          cone(0.035, 0.06, c, { at: [x, y - 0.25, (i % 2) * 0.1] }),
          tube([[x, y - 0.26, (i % 2) * 0.1], [x * 0.6, 1.0, 0.04], [0, 0.66, 0]], 0.006, "#7a7482"),
        ];
      }),
    ],
  },
  fountain: {
    parts: () => [
      lathe([[0, 0], [0.75, 0], [0.82, 0.3], [0.72, 0.32], [0.68, 0.14], [0, 0.14]], "#d8d2c8", { noise: 0.1 }),
      cyl(0.69, 0.69, 0.03, "#6fcbe6", { at: [0, 0.24, 0], f: "gloss" }),
      cyl(0.09, 0.14, 0.62, "#d8d2c8", { at: [0, 0.5, 0] }),
      lathe([[0, 0], [0.34, 0.12], [0.36, 0.16], [0, 0.1]], "#d8d2c8", { at: [0, 0.74, 0] }),
      ball(0.07, "#d8d2c8", { at: [0, 0.98, 0] }),
      ...ring(8, 0.36, (x, z) => tube([[x * 0.4, 0.98, z * 0.4], [x, 1.0, z], [x * 1.45, 0.3, z * 1.45]], 0.014, "#bfeaff", { f: "glass" })),
    ],
  },
  fairylights: {
    overhead: true,
    parts: () => strand((p, i) => [ball(0.065, ["#fff1a8", "#ffd27a"][i % 2], { at: [p[0], p[1] - 0.08, p[2]], f: "glow" })], 23),
  },

  lanterns: { overhead: true, parts: () => strand((p) => paperLantern([p[0], p[1] - 0.32, p[2]], "#ef5340", 0.9), 9) },
  luckycat: {
    parts: () => [
      box(0.75, 0.16, 0.65, "#c8324a", { at: [0, 0.08, 0], f: "gloss" }),
      ball(0.36, "#fffaf2", { at: [0, 0.5, 0], scale: [1, 1.08, 0.9], f: "gloss" }),
      ball(0.3, "#fffaf2", { at: [0, 1.02, 0.02], scale: [1.08, 0.92, 0.95], f: "gloss" }),
      ...[-0.19, 0.19].flatMap((x) => [
        cone(0.12, 0.22, "#fffaf2", { at: [x, 1.3, 0], rot: [0, 0, -x], seg: 4 }),
        cone(0.06, 0.13, "#ff9ab0", { at: [x, 1.29, 0.06], rot: [0, 0, -x], seg: 4 }),
        ball(0.038, "#33252c", { at: [x * 0.6, 1.06, 0.29] }),
        ball(0.055, "#ff9ab0", { at: [x, 0.96, 0.25], scale: [1, 0.6, 0.4] }),
      ]),
      ball(0.028, "#e8486a", { at: [0, 0.99, 0.31] }),
      torus(0.24, 0.035, "#d5303c", { at: [0, 0.78, 0.02], rot: [Math.PI / 2, 0, 0] }),
      ball(0.075, GOLD, { at: [0, 0.73, 0.28], f: "metal" }),
      capsule(0.1, 0.28, "#fffaf2", { at: [0.34, 0.98, 0.1], rot: [0, 0, -0.3], f: "gloss" }),
      cyl(0.17, 0.17, 0.06, GOLD, { at: [-0.04, 0.45, 0.33], rot: [Math.PI / 2, 0, 0], scale: [0.75, 1, 1.15], f: "metal" }),
    ],
  },
  bamboo: {
    parts: () => [
      lathe([[0, 0], [0.42, 0], [0.5, 0.22], [0, 0.18]], "#5a6478", { f: "gloss" }),
      ...[[-0.2, 1.3, -0.05], [0.04, 1.7, -0.14], [0.22, 1.1, 0.06], [-0.05, 0.95, 0.16]].flatMap(([x, h, z], k) => [
        cyl(0.05, 0.055, h, "#85b84a", { at: [x, 0.18 + h / 2, z] }),
        ...[0.35, 0.68].map((t) => torus(0.055, 0.012, "#5f8c34", { at: [x, 0.18 + h * t, z], rot: [Math.PI / 2, 0, 0] })),
        ...leaf([x, 0.18 + h, z], [0, k * 1.7, 0.35], 1.1, "#6faa3f"),
        ...leaf([x, 0.18 + h * 0.72, z], [0, k * 1.7 + 2.6, 0.2], 0.9, "#7fbc4a"),
      ]),
    ],
  },
  petals: {
    overhead: true,
    parts: () =>
      strand((p, i) => ring(5, 0.07, (x, y) => ball(0.055, i % 2 ? "#ffd3e0" : "#ff9cbc", { at: [p[0] + x, p[1] - 0.08 + y, p[2]], scale: [1, 1, 0.35] })), 17, "#8a5a40"),
  },

  frangipani: {
    parts: () => [
      ...[[0, 0, 1.15], [0.55, 0.35, 0.8]].flatMap(([x, z, s]) =>
        place(
          [
            lathe([[0, 0], [0.18, 0], [0.3, 0.22], [0.24, 0.38], [0, 0.36]], "#8d8f9a", { noise: 0.3 }),
            ball(0.24, "#4e9a4a", { at: [0, 0.52, 0], noise: 0.3 }),
            ...ring(5, 0.19, (fx, fz) => [
              ...ring(5, 0.055, (px, pz) => ball(0.05, "#fffaf0", { at: [fx + px, 0.66, fz + pz], scale: [1, 0.4, 1] })),
              ball(0.028, "#ffc22e", { at: [fx, 0.69, fz] }),
            ]),
          ],
          [x, 0, z],
          s,
        ),
      ),
    ],
  },
  torches: {
    parts: () =>
      [-0.4, 0.4].flatMap((x, i) => [
        cyl(0.045, 0.06, 1.15 + i * 0.2, "#8a5a34", { at: [x, 0.6 + i * 0.1, 0] }),
        lathe([[0, 0], [0.07, 0.02], [0.14, 0.2]], "#b97e4f", { at: [x, 1.14 + i * 0.2, 0], noise: 0.3 }),
        ...flame([x, 1.38 + i * 0.2, 0], 1.2),
      ]),
  },
  surfboards: {
    parts: () => [
      box(1.3, 0.09, 0.1, WOOD, { at: [0, 0.55, -0.09] }),
      ...[-0.6, 0.6].map((x) => cyl(0.04, 0.04, 0.65, WOOD, { at: [x, 0.32, -0.09] })),
      ...["#ff7a59", "#35b8c0", "#ffd23a"].flatMap((c, i) => {
        const x = (i - 1) * 0.42;
        return [
          ball(0.68, c, { at: [x, 0.74, 0], rot: [0, 0, (i - 1) * -0.07], scale: [0.26, 1.15, 0.09], f: "gloss" }),
          ball(0.68, "#fffaf0", { at: [x, 0.74, 0.012], rot: [0, 0, (i - 1) * -0.07], scale: [0.035, 1.08, 0.09] }),
        ];
      }),
    ],
  },
  kites: {
    overhead: true,
    parts: () =>
      [[-2.6, 3.4, "#ff5c7a"], [-0.6, 3.9, "#ffc22e"], [1.7, 3.5, "#35b8c0"]].flatMap(([x, y, c]) => [
        box(0.45, 0.45, 0.03, c as string, { at: [x as number, y as number, 0], rot: [0, 0, Math.PI / 4], r: 0.01 }),
        box(0.025, 0.62, 0.05, "#5d4037", { at: [x as number, y as number, 0], r: 0.005 }),
        tube([[x as number, (y as number) - 0.32, 0], [(x as number) + 0.18, (y as number) - 0.65, 0], [(x as number) - 0.05, (y as number) - 1.0, 0]], 0.012, c as string),
      ]),
  },

  windowboxes: {
    parts: () => [
      ...[0, 0.5, 1.0].flatMap((y, i) => [
        box(1.1 - i * 0.18, 0.2, 0.3, "#c4664a", { at: [0, y + 0.1, -i * 0.24], noise: 0.14 }),
        ...[-0.3, 0, 0.3].flatMap((x, k) => [
          ball(0.14, "#57a04e", { at: [x * (1 - i * 0.15), y + 0.25, -i * 0.24], noise: 0.3 }),
          ball(0.065, ["#ff5c7a", "#fffaf0", "#ffc22e"][(k + i) % 3], { at: [x * (1 - i * 0.15), y + 0.36, -i * 0.24 + 0.08] }),
        ]),
      ]),
    ],
  },
  gondola: { parts: () => gondola() },
  candles: {
    parts: () => [
      cyl(0.5, 0.5, 0.05, "#fff4e2", { at: [0, 0.6, 0], f: "gloss" }),
      cyl(0.06, 0.1, 0.6, "#7a4535", { at: [0, 0.3, 0] }),
      cyl(0.3, 0.32, 0.05, "#7a4535", { at: [0, 0.03, 0] }),
      ...[[-0.18, 0.34], [0.02, 0.5], [0.2, 0.26]].flatMap(([x, h]) => [
        cyl(0.1, 0.11, 0.05, GOLD, { at: [x, 0.65, 0], f: "metal" }),
        cyl(0.05, 0.055, h, "#fff0cf", { at: [x, 0.66 + h / 2, 0], f: "gloss" }),
        ...flame([x, 0.72 + h, 0], 0.7),
      ]),
    ],
  },
  banners: { overhead: true, parts: () => bunting(["#c8324a", "#f2bc3a", "#2f8f8a", "#7a4ab8"]) },

  silklanterns: {
    overhead: true,
    parts: () =>
      strand((p, i) => {
        const y = p[1] - 0.3;
        return [
          cyl(0.14, 0.14, 0.17, "#e8486a", { at: [p[0], y + 0.08, p[2]], f: "glow" }),
          cyl(0.14, 0.14, 0.17, "#4a78d8", { at: [p[0], y - 0.09, p[2]], f: "glow" }),
          torus(0.145, 0.014, GOLD, { at: [p[0], y, p[2]], rot: [Math.PI / 2, 0, 0] }),
          cyl(0.012, 0.012, 0.16, i % 2 ? "#e8486a" : "#4a78d8", { at: [p[0], y - 0.26, p[2]] }),
        ];
      }, 9),
  },
  onggi: {
    parts: () =>
      [[0, 0, 1], [0.62, 0.2, 0.72], [-0.52, 0.25, 0.62], [0.2, 0.55, 0.5]].flatMap(([x, z, s]) =>
        place(
          [
            lathe([[0, 0], [0.24, 0], [0.38, 0.3], [0.36, 0.55], [0.23, 0.72], [0.26, 0.76], [0, 0.76]], "#6e4030", { f: "gloss", noise: 0.14 }),
            lathe([[0, 0.76], [0.3, 0.77], [0.24, 0.85], [0, 0.88]], "#53301f", { f: "gloss" }),
            ball(0.05, "#53301f", { at: [0, 0.91, 0] }),
          ],
          [x, 0, z],
          s,
        ),
      ),
  },
  maple: {
    parts: () => [
      cyl(0.09, 0.15, 0.95, "#7a5040", { at: [0, 0.47, 0], noise: 0.2 }),
      ...[[0, 1.35, 0, 0.45, "#e8552e"], [0.36, 1.12, 0.1, 0.3, "#f28a2e"], [-0.36, 1.18, 0, 0.32, "#d83a2a"], [0.05, 1.65, 0.1, 0.27, "#f2a63a"]].map(([x, y, z, r, c]) =>
        ball(r as number, c as string, { at: [x as number, y as number, z as number], noise: 0.35 }),
      ),
      ...ring(9, 0.55, (x, z, a, i) => ball(0.07, i % 2 ? "#e8552e" : "#f2a63a", { at: [x, 0.015, z], rot: [0, a, 0], scale: [1.3, 0.15, 1] })),
    ],
  },
  moonlamp: {
    parts: () => [
      cyl(0.3, 0.38, 0.18, "#3f4a5c", { at: [0, 0.09, 0] }),
      tube([[0, 0.18, 0], [-0.45, 0.7, 0], [-0.4, 1.35, 0], [0.1, 1.65, 0]], 0.035, GOLD, { f: "metal" }),
      ball(0.36, "#fff2b8", { at: [0.1, 1.24, 0], f: "glow" }),
      ...[[0.0, 1.34, 0.33, 0.07], [0.22, 1.18, 0.31, 0.05], [0.06, 1.1, 0.33, 0.035]].map(([x, y, z, r]) => ball(r, "#f2d98a", { at: [x, y, z], scale: [1, 1, 0.25], f: "glow" })),
    ],
  },

  cab: { parts: () => car("#ffc02e", "#ffd35c") },
  jukebox: {
    parts: () => [
      box(0.85, 0.85, 0.48, "#d5303c", { at: [0, 0.45, 0], r: 0.08, f: "gloss" }),
      cyl(0.425, 0.425, 0.48, "#d5303c", { at: [0, 0.87, 0], rot: [Math.PI / 2, 0, 0], f: "gloss" }),
      torus(0.34, 0.045, "#ffd23a", { at: [0, 0.87, 0.25], arc: Math.PI, f: "glow" }),
      cyl(0.27, 0.27, 0.02, "#8ae6ff", { at: [0, 0.84, 0.25], rot: [Math.PI / 2, 0, 0], f: "glow" }),
      box(0.62, 0.34, 0.04, "#3a2f4a", { at: [0, 0.32, 0.25] }),
      ...[-0.2, -0.07, 0.07, 0.2].map((x) => box(0.05, 0.3, 0.03, GOLD, { at: [x, 0.32, 0.28], f: "metal", r: 0.01 })),
      ...[-0.4, 0.4].map((x) => cyl(0.04, 0.04, 0.82, "#ffd23a", { at: [x, 0.45, 0.22], f: "glow" })),
    ],
  },
  jazz: {
    parts: () => [
      tube([[-0.05, 1.15, 0], [0.08, 0.85, 0], [0.06, 0.45, 0], [0.24, 0.27, 0], [0.42, 0.42, 0], [0.45, 0.6, 0]], 0.075, GOLD, { f: "metal" }),
      lathe([[0.06, 0], [0.11, 0.14], [0.22, 0.22]], GOLD, { at: [0.45, 0.56, 0], f: "metal" }),
      cyl(0.03, 0.05, 0.18, "#2c2a33", { at: [-0.13, 1.2, 0], rot: [0, 0, 1.1] }),
      ...[0.55, 0.68, 0.81].map((y) => ball(0.045, "#fff4e2", { at: [0.07, y, 0.085], f: "gloss" })),
      cyl(0.02, 0.02, 0.45, "#3b4256", { at: [0.1, 0.22, -0.1] }),
      cyl(0.25, 0.27, 0.05, "#3b4256", { at: [0.1, 0.02, -0.1] }),
      ...[[-0.4, 1.0, "#ff5c7a"], [-0.6, 1.4, "#5cc8ff"], [0.55, 1.3, "#a97ff0"]].flatMap(([x, y, c]) => [
        ball(0.09, c as string, { at: [x as number, y as number, 0], scale: [1.2, 0.85, 0.6], f: "gloss" }),
        box(0.03, 0.3, 0.03, c as string, { at: [(x as number) + 0.09, (y as number) + 0.14, 0], r: 0.01 }),
      ]),
    ],
  },
  neon: {
    parts: () => [
      cyl(0.04, 0.04, 1.2, "#3b4256", { at: [0, 0.6, 0], f: "metal" }),
      cyl(0.25, 0.3, 0.08, "#3b4256", { at: [0, 0.04, 0] }),
      box(1.1, 0.75, 0.1, "#2b2450", { at: [0, 1.5, 0], r: 0.12, f: "gloss" }),
      torus(0.24, 0.028, "#ff5cc8", { at: [-0.2, 1.52, 0.07], f: "glow" }),
      tube([[0.1, 1.3, 0.07], [0.28, 1.72, 0.07], [0.42, 1.3, 0.07]], 0.028, "#5cf0ff", { f: "glow" }),
      tube([[0.17, 1.46, 0.07], [0.36, 1.46, 0.07]], 0.022, "#5cf0ff", { f: "glow" }),
      ...ring(14, 1, (x, y) => ball(0.03, "#ffe45c", { at: [x * 0.5, 1.5 + y * 0.32, 0.06], f: "glow" })),
    ],
  },

  lotus: {
    parts: () => [
      lathe([[0, 0], [0.78, 0], [0.86, 0.24], [0.74, 0.25], [0.7, 0.12], [0, 0.12]], "#c9a26a", { noise: 0.14 }),
      cyl(0.72, 0.72, 0.03, "#4fb6b0", { at: [0, 0.18, 0], f: "gloss" }),
      ...[[-0.25, 0.1, 1], [0.3, -0.15, 0.75], [0.15, 0.36, 0.55]].flatMap(([x, z, s]) =>
        place(
          [
            ...ring(8, 0.13, (px, pz, a) => ball(0.13, "#ff8fc0", { at: [px, 0.1, pz], rot: [0, -a, 0.7], scale: [1.15, 0.28, 0.55], f: "gloss" })),
            ...ring(5, 0.06, (px, pz, a) => ball(0.11, "#ffc0da", { at: [px, 0.16, pz], rot: [0, -a, 1.0], scale: [1.2, 0.3, 0.55] })),
            ball(0.065, "#ffd23a", { at: [0, 0.14, 0] }),
          ],
          [x, 0.18, z],
          s,
        ),
      ),
      ...[[0.4, 0.25], [-0.4, -0.3]].map(([x, z]) => cyl(0.18, 0.18, 0.015, "#4e9a4a", { at: [x, 0.2, z] })),
    ],
  },
  tuktuk: { parts: () => tuktuk() },
  marketlamps: {
    overhead: true,
    parts: () => strand((p, i) => [lathe([[0.03, 0.22], [0.17, 0.08], [0.11, 0], [0.04, 0.02]], ["#ff6b5c", "#ffc22e", "#6fd68a", "#5cc8ff", "#c78af0"][i % 5], { at: [p[0], p[1] - 0.28, p[2]], f: "glow" })], 13),
  },
  flags: { overhead: true, parts: () => bunting(["#ffc22e", "#e8486a", "#2fa58c", "#4a78d8", "#ff8a3a"]) },

  roses: {
    parts: () => [
      ...[[0, 0, 1.1], [0.55, 0.3, 0.8]].flatMap(([x, z, s]) =>
        place(
          [
            lathe([[0, 0], [0.2, 0], [0.32, 0.3], [0, 0.28]], "#c99a5a", { noise: 0.35 }),
            torus(0.26, 0.02, "#a87a3e", { at: [0, 0.44, 0], arc: Math.PI }),
            ball(0.25, "#3f7d44", { at: [0, 0.34, 0], scale: [1.1, 0.7, 1.1], noise: 0.3 }),
            ...ring(7, 0.2, (fx, fz, _a, i) => [
              ball(0.08, i % 3 ? "#d8243c" : "#ff8fab", { at: [fx, 0.46 + (i % 2) * 0.06, fz], f: "gloss" }),
              torus(0.04, 0.018, "#a81a30", { at: [fx, 0.53 + (i % 2) * 0.06, fz], rot: [Math.PI / 2, 0, 0] }),
            ]),
          ],
          [x, 0, z],
          s,
        ),
      ),
    ],
  },
  postbox: {
    parts: () => [
      cyl(0.34, 0.36, 0.14, "#2c2a33", { at: [0, 0.07, 0] }),
      cyl(0.3, 0.3, 1.05, "#d5232f", { at: [0, 0.65, 0], f: "gloss" }),
      cyl(0.36, 0.36, 0.1, "#d5232f", { at: [0, 1.2, 0], f: "gloss" }),
      dome(0.33, "#d5232f", { at: [0, 1.25, 0], scale: [1, 0.6, 1], f: "gloss" }),
      ball(0.06, GOLD, { at: [0, 1.48, 0], f: "metal" }),
      box(0.3, 0.055, 0.06, "#2c2a33", { at: [0, 0.98, 0.29] }),
      box(0.26, 0.2, 0.04, "#fff4e2", { at: [0, 0.68, 0.295] }),
    ],
  },
  bus: { parts: () => doubleDecker() },
  umbrellas: { parts: () => [...umbrellaTable([0, 0, 0], "#c73e4a"), ...umbrellaTable([1.3, 0, 0.5], "#24524a")] },
};

export { bicycle, flowerPot };
