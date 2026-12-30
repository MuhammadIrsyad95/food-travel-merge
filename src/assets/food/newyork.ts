import { ball, box, capsule, cone, cyl, dome, lathe, place, ring, torus, tube, type Part, type V3 } from "../kit";
import { board, cherry, fill, glass, GOLD, leaf, plate, scoop, slice, sparkle, sprinkles, strawberry, whip } from "./common";

const hotDog = (at: V3, s = 1, rot: V3 = [0, 0, 0]): Part[] =>
  place(
    [
      ...[-1, 1].map((side) => capsule(0.13, 0.55, "#e9a852", { at: [0, 0.13, side * 0.11], rot: [0, 0, Math.PI / 2], f: "gloss", noise: 0.14 })),
      capsule(0.09, 0.72, "#c4452f", { at: [0, 0.23, 0], rot: [0, 0, Math.PI / 2], f: "gloss" }),
      tube([[-0.36, 0.33, 0], [-0.24, 0.33, 0.06], [-0.12, 0.33, -0.05], [0, 0.33, 0.06], [0.12, 0.33, -0.05], [0.24, 0.33, 0.06], [0.36, 0.33, 0]], 0.022, "#ffd23a", { f: "gloss" }),
    ],
    at,
    s,
    rot,
  );

const burger = (at: V3, s = 1): Part[] =>
  place(
    [
      cyl(0.36, 0.33, 0.13, "#e0993f", { at: [0, 0.07, 0], noise: 0.14, f: "gloss" }),
      cyl(0.39, 0.39, 0.03, "#7ec94a", { at: [0, 0.155, 0], seg: 11, noise: 0.3 }),
      cyl(0.37, 0.37, 0.11, "#7a3c1f", { at: [0, 0.22, 0], noise: 0.4 }),
      box(0.56, 0.035, 0.56, "#ffc22e", { at: [0, 0.29, 0], rot: [0, 0.78, 0], r: 0.015, f: "gloss" }),
      cyl(0.33, 0.33, 0.05, "#e8432f", { at: [0, 0.33, 0], f: "gloss" }),
      dome(0.37, "#e9a447", { at: [0, 0.35, 0], scale: [1, 0.72, 1], f: "gloss", noise: 0.1 }),
      ...ring(9, 0.19, (x, z, _a, i) => ball(0.022, "#fff1cf", { at: [x * (i % 2 ? 1 : 0.55), 0.61 - (i % 2) * 0.05, z * (i % 2 ? 1 : 0.55)], scale: [1.3, 0.55, 0.8] })),
    ],
    at,
    s,
  );

const fries = (at: V3, s = 1): Part[] =>
  place(
    [
      ...Array.from({ length: 10 }, (_, i) =>
        box(0.055, 0.34 + (i % 3) * 0.07, 0.055, "#ffd14a", { at: [((i % 4) - 1.5) * 0.07, 0.34, (Math.floor(i / 4) - 1) * 0.06], rot: [(Math.floor(i / 4) - 1) * 0.2, i, ((i % 4) - 1.5) * -0.16], r: 0.012 }),
      ),
      cyl(0.23, 0.15, 0.34, "#d5303c", { at: [0, 0.17, 0], seg: 4, rot: [0, Math.PI / 4, 0] }),
      ball(0.06, "#ffd23a", { at: [0, 0.2, 0.14], scale: [1, 1, 0.3], f: "gloss" }),
    ],
    at,
    s,
  );

const sodaCup = (at: V3, s = 1, color = "#d5303c"): Part[] =>
  place(
    [
      cyl(0.24, 0.18, 0.55, color, { at: [0, 0.28, 0], f: "gloss" }),
      cyl(0.228, 0.212, 0.14, "#fffaf0", { at: [0, 0.3, 0] }),
      cyl(0.26, 0.26, 0.05, "#fffaf0", { at: [0, 0.575, 0], f: "gloss" }),
      cyl(0.028, 0.028, 0.42, "#4a78d8", { at: [0.08, 0.76, 0], rot: [0, 0, -0.26], f: "gloss" }),
    ],
    at,
    s,
  );

const donut = (at: V3, s = 1, rot: V3 = [0, 0, 0]): Part[] =>
  place(
    [
      torus(0.19, 0.095, "#e0a04c", { rot: [Math.PI / 2, 0, 0], noise: 0.12 }),
      torus(0.19, 0.082, "#ff7ab0", { at: [0, 0.035, 0], rot: [Math.PI / 2, 0, 0], f: "gloss" }),
      ...ring(14, 0.19, (x, z, a, i) => capsule(0.01, 0.045, ["#ffffff", "#ffd23a", "#4cc9f0", "#8ac926"][i % 4], { at: [x, 0.115, z], rot: [Math.PI / 2, 0, a * 3], f: "gloss" })),
    ],
    at,
    s,
    rot,
  );

const shake = (body: string): Part[] => [...glass([body, body, body], { r: 0.28, h: 0.68, straw: "#d5303c" }), ...whip([0, 0.62, 0], 1.45), ...cherry([0.02, 1.0, 0])];

export const NEWYORK: Record<string, (() => Part[])[]> = {
  "newyork-dish": [
    () => [
      ...board(1.05, 0.8, "#a96f45"),
      cyl(0.36, 0.36, 0.13, "#c8404a", { at: [0, 0.16, 0], scale: [1.25, 1, 0.9], noise: 0.12, f: "gloss" }),
      torus(0.35, 0.05, "#fbe3cf", { at: [0, 0.16, 0], rot: [Math.PI / 2, 0, 0], scale: [1.25, 0.9, 1] }),
      ...[[-0.14, 0.04, 0.6], [0.12, -0.08, -0.5], [0.16, 0.14, 0.2]].map(([x, z, a]) => capsule(0.018, 0.16, "#fbe3cf", { at: [x, 0.225, z], rot: [0, a, Math.PI / 2] })),
      ...leaf([0.3, 0.12, 0.26], [0, -0.5, 0], 0.65),
    ],
    () => [...board(1.05, 0.65, "#c9955f"), ...hotDog([0, 0.08, 0], 1.05, [0, 0.25, 0])],
    () => [...plate(0.56, "#fff4e2", "#d5303c"), ...burger([0, 0.06, 0], 1.08)],
    () => [...board(1.25, 0.85, "#a96f45"), ...burger([-0.24, 0.09, 0.08], 0.8), ...fries([0.27, 0.09, -0.08], 0.95), ...sodaCup([0.3, 0.09, 0.25], 0.55)],
    () => [
      cyl(0.66, 0.63, 0.07, "#d8dbe4", { at: [0, 0.035, 0], f: "metal" }),
      torus(0.64, 0.028, GOLD, { at: [0, 0.075, 0], rot: [Math.PI / 2, 0, 0], f: "metal" }),
      ...burger([-0.08, 0.07, -0.14], 0.85),
      ...hotDog([0.14, 0.07, 0.3], 0.66, [0, -0.2, 0]),
      ...fries([0.4, 0.07, -0.1], 0.8),
      ...donut([-0.4, 0.14, 0.24], 0.7),
      // toy apple on a golden pick
      cyl(0.012, 0.012, 0.4, GOLD, { at: [-0.08, 0.75, -0.14], f: "metal" }),
      ball(0.13, "#d8243c", { at: [-0.08, 0.98, -0.14], scale: [1, 0.95, 1], f: "gloss" }),
      ...leaf([-0.06, 1.1, -0.14], [0, -0.3, 0.5], 0.55),
      ...sparkle([0.46, 0.78, 0], 1),
      ...sparkle([-0.5, 0.66, 0], 0.7),
    ],
  ],
  "newyork-drink": [
    () => [...strawberry([-0.1, 0, -0.04], 2.3), ...strawberry([0.3, 0, 0.22], 1.35), ...leaf([-0.36, 0.05, 0.24], [0, 0.4, 0.1], 0.85)],
    () => [...sodaCup([0, 0, 0], 1.1, "#4a78d8"), ...[[-0.3, 0.55], [0.34, 0.8], [-0.26, 0.88]].map(([x, y]) => ball(0.045, "#eafcff", { at: [x, y, 0.1], f: "glass" }))],
    () => shake("#ff9ec0"),
    () => [
      ...plate(0.62, "#fff4e2", "#4a78d8"),
      ...place(shake("#8a5130"), [-0.2, 0.05, -0.08], 0.82),
      ...donut([0.25, 0.16, 0.12], 1.05, [0.35, 0, -0.15]),
    ],
    () => [
      // skyline behind a tall ice cream float
      ...[[-0.52, 0.55], [-0.36, 0.82], [0.4, 0.95], [0.55, 0.62]].flatMap(([x, h]) => [
        box(0.15, h, 0.12, "#5a5f9a", { at: [x, h / 2, -0.34], r: 0.02 }),
        ...[0.2, 0.38, 0.56, 0.74].filter((y) => y < h - 0.08).map((y) => box(0.07, 0.06, 0.015, "#ffe27a", { at: [x, y, -0.27], f: "glow", r: 0.008 })),
      ]),
      ...plate(0.5, "#fff4e2", GOLD),
      ...place(glass(["#7a2f9e", "#c04ab0", "#ff7a7a", "#ffb05a"], { r: 0.29, h: 0.74, straw: "#ffffff" }), [0, 0.05, 0]),
      ...scoop([-0.04, 0.86, 0], "#fff3d0", 1),
      ...sprinkles([-0.04, 1.07, 0], 0.15),
      ...cherry([-0.04, 1.14, 0], 0.9),
      ...slice([0.3, 0.74, 0.08], [1.45, 0, 0.3], "#f08a1f", "#ffc94a", 0.55),
      ...sparkle([0.3, 1.14, 0], 1),
      ...sparkle([-0.42, 1.05, 0], 0.7),
    ],
  ],
};

export { fill, lathe, cone };
