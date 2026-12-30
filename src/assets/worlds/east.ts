/** Tokyo, Bali, Seoul and Bangkok. */
import { ball, box, capsule, cone, cyl, dome, lathe, place, ring, torus, tube, type Part, type V3 } from "../kit";
import { bush, flowerPot, lampPost, palm, paperLantern, tree, tuktuk, umbrellaTable } from "../decorations/props";
import { awning, displayCounter, door, food, gable, GOLD, ground, newWorld, tiledRoof, windowUnit, WOOD, type Owned, type World } from "./shared";

export const pagoda = (): Part[] => [
  ...[0, 1, 2, 3].flatMap((i) => [
    box(1.4 - i * 0.22, 0.6, 1.4 - i * 0.22, "#e4574f", { at: [0, 0.3 + i * 0.98, 0] }),
    ...[-0.25, 0.25].map((x) => box(0.2, 0.3, 0.03, "#ffe6a3", { at: [x * (1 - i * 0.12), 0.3 + i * 0.98, 0.71 - i * 0.11], f: "glow", r: 0.008 })),
    ...tiledRoof([0, 0.58 + i * 0.98, 0], 2.1 - i * 0.28, 2.1 - i * 0.28, "#454d6e", "#2f3550"),
  ]),
  cyl(0.025, 0.05, 1.0, GOLD, { at: [0, 4.95, 0], f: "metal" }),
  ...[0, 1, 2].map((i) => torus(0.11 - i * 0.02, 0.022, GOLD, { at: [0, 4.85 + i * 0.18, 0], rot: [Math.PI / 2, 0, 0], f: "metal" })),
];

export const candiBentar = (): Part[] =>
  [-1, 1].flatMap((s) => [
    ...[0, 1, 2, 3, 4].flatMap((i) => [
      box(1.05 - i * 0.18, 0.58, 0.85 - i * 0.1, "#b5683f", { at: [s * (0.85 + i * 0.09), 0.29 + i * 0.62, 0], noise: 0.25 }),
      box(1.2 - i * 0.18, 0.09, 1.0 - i * 0.1, "#d8b89a", { at: [s * (0.85 + i * 0.09), 0.61 + i * 0.62, 0] }),
      cone(0.1, 0.3, "#8a4a2c", { at: [s * (1.38 + i * 0.0), 0.8 + i * 0.62, 0], rot: [0, 0, -s * 0.5] }),
    ]),
    cone(0.22, 0.75, "#8a4a2c", { at: [s * 1.2, 3.5, 0], seg: 4 }),
  ]);

export const seoulTower = (): Part[] => [
  cone(4.2, 2.6, "#7f97a8", { at: [0, 1.3, 0], seg: 28, noise: 0.2 }),
  ...ring(14, 2.4, (x, z, _a, i) => ball(0.55, ["#e8805a", "#d86a7a", "#8fb87a"][i % 3], { at: [x, 0.75 + (i % 3) * 0.2, z * 0.7 + 0.5], noise: 0.3 })),
  cyl(0.11, 0.2, 2.5, "#f0eef8", { at: [0, 3.6, 0] }),
  cyl(0.45, 0.3, 0.35, "#d9637e", { at: [0, 4.95, 0], f: "gloss" }),
  cyl(0.4, 0.46, 0.18, "#ffe6a3", { at: [0, 5.2, 0], f: "glow" }),
  cyl(0.18, 0.4, 0.2, "#d9637e", { at: [0, 5.4, 0] }),
  cyl(0.025, 0.06, 1.3, "#f0eef8", { at: [0, 6.15, 0] }),
  ball(0.07, "#ff5c7a", { at: [0, 6.85, 0], f: "glow" }),
];

export const prang = (color = "#f2b82e"): Part[] => [
  box(1.7, 0.35, 1.7, "#fff6dc", { at: [0, 0.18, 0] }),
  box(1.35, 0.3, 1.35, color, { at: [0, 0.5, 0], f: "metal" }),
  ...[0, 1, 2, 3].flatMap((i) => [
    cyl(0.48 - i * 0.09, 0.58 - i * 0.09, 0.4, "#fff6dc", { at: [0, 0.85 + i * 0.46, 0], seg: 8 }),
    torus(0.55 - i * 0.09, 0.05, color, { at: [0, 0.66 + i * 0.46, 0], rot: [Math.PI / 2, 0, 0], f: "metal" }),
  ]),
  lathe([[0, 0], [0.24, 0], [0.19, 0.5], [0.06, 1.3], [0, 1.6]], color, { at: [0, 2.6, 0], f: "metal" }),
  ball(0.07, "#fff1a8", { at: [0, 4.3, 0], f: "glow" }),
];

const lanternRow = (x0: number, x1: number, y: number, z: number, color: string, n: number): Part[] => [
  tube([[x0, y + 0.28, z], [(x0 + x1) / 2, y + 0.18, z], [x1, y + 0.28, z]], 0.012, "#3a2f33"),
  ...[...Array(n)].flatMap((_, i) => paperLantern([x0 + ((x1 - x0) * (i + 0.5)) / n, y, z], color, 0.85)),
];

export function tokyo(o: Owned): World {
  const w = newWorld({ sun: "#ffc4a0", sunI: 1.7, sky: "#ffd9ea", ground: "#8a7fa8", hemiI: 1.15, pos: [-6, 5, 5] });
  w.parts.push(
    ...ground("slab", ["#c9c2c8", "#bdb5be", "#d3ccd0"], "#8a828e"),
    // ramen house: timber front, curved tile roof, noren curtain
    box(3.3, 2.0, 1.6, "#f4e8d8", { at: [-0.6, 1.0, -1.8] }),
    ...[-2.22, -1.35, 0.15, 1.02].map((x) => box(0.13, 2.0, 0.09, "#6b4432", { at: [x, 1.0, -0.98], noise: 0.14 })),
    box(3.45, 0.16, 0.12, "#6b4432", { at: [-0.6, 1.98, -0.96] }),
    ...tiledRoof([-0.6, 2.05, -1.8], 4.0, 2.3, "#454d6e", "#2f3550"),
    box(2.0, 0.55, 1.0, "#f4e8d8", { at: [-0.6, 2.65, -1.85] }),
    ...[-1.2, -0.6, 0].flatMap((x) => windowUnit([x, 2.68, -1.32], 0.36, 0.26, "#6b4432")),
    ...tiledRoof([-0.6, 2.92, -1.85], 2.6, 1.5, "#454d6e", "#2f3550"),
    ...windowUnit([-1.78, 0.95, -0.98], 0.62, 0.95, "#6b4432", { glass: "#ffdf9a" }),
    ...windowUnit([0.58, 0.95, -0.98], 0.62, 0.95, "#6b4432", { glass: "#ffdf9a" }),
    box(1.2, 1.4, 0.04, "#ffcf80", { at: [-0.6, 0.7, -1.0], f: "glow" }),
    cyl(0.025, 0.025, 1.4, WOOD, { at: [-0.6, 1.52, -0.9], rot: [0, 0, Math.PI / 2] }),
    ...[-1.03, -0.74, -0.45, -0.16].map((x) => box(0.27, 0.55, 0.035, "#c8403a", { at: [x, 1.22, -0.88] })),
    ...[-2.05, 0.85].flatMap((x) => paperLantern([x, 1.55, -0.72], "#ff5a44", 1.3)),
    ...displayCounter([-0.55, 0, 0.05], "tokyo", "#8a5a3c", "#f4e8d8"),
    // neighbouring shop
    box(1.75, 1.7, 1.25, "#e8d8c4", { at: [2.55, 0.85, -2] }),
    ...tiledRoof([2.55, 1.7, -2], 2.15, 1.75, "#5f7a8a", "#3f5563"),
    ...[-0.6, -0.3, 0, 0.3, 0.6].map((x) => box(0.08, 1.15, 0.05, "#6b4432", { at: [2.55 + x, 0.58, -1.36] })),
    box(1.5, 1.0, 0.03, "#ffdf9a", { at: [2.55, 0.6, -1.39], f: "glow" }),
    ...[2.1, 2.55, 3.0].flatMap((x, i) => [box(0.32, 0.5, 0.03, i % 2 ? "#fffaf0" : "#3f5f96", { at: [x, 1.22, -1.3] })]),
    // torii gate
    ...[-0.75, 0.75].map((x) => cyl(0.11, 0.13, 2.3, "#e4483c", { at: [-4.1 + x, 1.15, -1.9], f: "gloss" })),
    box(2.3, 0.2, 0.28, "#2f2b3c", { at: [-4.1, 2.38, -1.9] }),
    box(2.0, 0.13, 0.22, "#e4483c", { at: [-4.1, 2.18, -1.9] }),
    box(1.85, 0.13, 0.18, "#e4483c", { at: [-4.1, 1.82, -1.9] }),
    ...tree([-3.3, 0, -0.9], "#ffb3cb", 1.15, true),
    ...tree([4.1, 0, -1.3], "#ffc0d4", 1.45, true),
    ...tree([-4.9, 0, 0.6], "#ffa8c4", 0.95, true),
    // stone lantern
    ...place([cyl(0.2, 0.24, 0.16, "#9a9aa8"), cyl(0.07, 0.09, 0.55, "#9a9aa8", { at: [0, 0.34, 0] }), box(0.34, 0.3, 0.34, "#9a9aa8", { at: [0, 0.76, 0] }), box(0.16, 0.16, 0.36, "#ffdf9a", { at: [0, 0.76, 0], f: "glow" }), cone(0.34, 0.24, "#7d7d8c", { at: [0, 1.04, 0], seg: 4, rot: [0, Math.PI / 4, 0] })], [3.55, 0, 0.1]),
    ...lanternRow(1.4, 4.2, 2.45, -1.1, "#ff8a5c", 5),
    ...flowerPot([1.35, 0, -0.55], "#ffb3cb", 1, "#4d5575"),
    ...bush([-2.75, 0, -0.55], "#6a9a5a"),
    ...umbrellaTable([-3.7, 0, 2.2], "#e4574f"),
  );
  w.backdrop.push(
    cone(6.5, 4.6, "#8d97c4", { at: [-3, 2.3, -17], seg: 30 }),
    cone(2.17, 1.55, "#fffaff", { at: [-3, 3.85, -17], seg: 30 }),
    ...place(pagoda(), [3.1, 0, -7.2], 1.05),
  );
  [-7, -5.2, -1.6, 0.2, 5.6, 7.4].forEach((x, i) =>
    w.backdrop.push(
      box(1.6, 1.3 + (i % 2) * 0.4, 1, ["#e8d8c4", "#d9c4d0", "#c8d4e4"][i % 3], { at: [x, (1.3 + (i % 2) * 0.4) / 2, -6.2] }),
      ...tiledRoof([x, 1.3 + (i % 2) * 0.4, -6.2], 2, 1.4, "#565c80", "#3a4060"),
      ...[-0.4, 0.4].map((dx) => box(0.4, 0.45, 0.03, "#ffd590", { at: [x + dx, 0.65, -5.69], f: "glow", r: 0.008 })),
    ),
  );
  w.signs.push(
    { text: "さくら ラーメン", at: [-0.6, 1.7, -0.45], width: 1.9, bg: "#3a2a26", fg: "#ffe9c0" },
    { text: "抹茶", at: [2.55, 1.6, -1.28], width: 0.8, bg: "#fffaf0", fg: "#3f6b4a" },
  );
  w.ambient = "petals";
  w.steam.push([-0.9, 1.2, 0.05], [-0.1, 1.2, 0.05]);
  return w;
}

export function bali(o: Owned): World {
  const w = newWorld({ sun: "#ffbe7a", sunI: 2.2, sky: "#ffe6c4", ground: "#e8b27a", hemiI: 1.2, pos: [-5, 6, 5] });
  const thatch = (at: V3, r: number, h: number, sx = 1): Part[] => [
    cone(r, h, "#a87c46", { at: [at[0], at[1] + h / 2, at[2]], seg: 4, rot: [0, Math.PI / 4, 0], scale: [sx, 1, 1], noise: 0.45 }),
    ...[0.18, 0.45, 0.72].map((t) => cyl(r * (1 - t) * 0.98, r * (1 - t) * 1.06, 0.08, "#8a6034", { at: [at[0], at[1] + h * t, at[2]], seg: 4, rot: [0, Math.PI / 4, 0], scale: [sx, 1, 1], noise: 0.45 })),
  ];
  w.parts.push(
    ...ground("sand", ["#f2d9a4", "#e8c98c", "#fff0cc", "#d9b47a"], "#e8c98c"),
    box(5.4, 0.1, 2.6, "#b4804e", { at: [-0.6, 0.03, -1.0], noise: 0.2 }),
    // open warung pavilion with a tiered thatched roof
    ...[-2.15, -0.95, -0.25, 0.95].flatMap((x) => [cyl(0.09, 0.1, 2.1, "#8a5530", { at: [x, 1.1, -0.95], noise: 0.2 }), cyl(0.14, 0.14, 0.12, "#d8b89a", { at: [x, 0.14, -0.95] })]),
    box(3.3, 1.9, 0.18, "#c99a66", { at: [-0.6, 1.0, -2.35], noise: 0.2 }),
    ...[...Array(11)].map((_, i) => box(0.045, 1.8, 0.04, "#8a5530", { at: [-2.1 + i * 0.3, 1.0, -2.23] })),
    ...windowUnit([-1.35, 1.25, -2.2], 0.65, 0.55, "#6b4022"),
    ...windowUnit([0.15, 1.25, -2.2], 0.65, 0.55, "#6b4022"),
    box(3.5, 0.18, 1.8, "#8a5530", { at: [-0.6, 2.2, -1.65] }),
    ...thatch([-0.6, 2.28, -1.65], 1.7, 1.05, 1.7),
    ...thatch([-0.6, 3.15, -1.65], 0.95, 0.85, 1.4),
    ball(0.13, "#6b4022", { at: [-0.6, 4.05, -1.65] }),
    ...displayCounter([-0.55, 0, 0.05], "bali", "#a9693c", "#f3e3c3"),
    ...[-1.55, 0.45].flatMap((x) => paperLantern([x, 1.75, -0.8], "#ffb23a", 0.85)),
    // bale hut
    ...[-0.6, 0.6].flatMap((dx) => [-0.45, 0.45].map((dz) => cyl(0.055, 0.06, 1.5, "#8a5530", { at: [2.75 + dx, 0.75, -1.9 + dz] }))),
    box(1.5, 0.12, 1.15, "#c99a66", { at: [2.75, 0.45, -1.9] }),
    box(0.55, 0.14, 0.4, "#2fa58c", { at: [2.5, 0.58, -1.9] }),
    box(0.45, 0.14, 0.4, "#ff8a5c", { at: [3.05, 0.58, -1.95], rot: [0, 0.3, 0] }),
    ...thatch([2.75, 1.5, -1.9], 1.35, 0.9),
    ...palm([-3.5, 0, -1.3], 1.15, 0.13),
    ...palm([4.4, 0, -1.6], 1.0, -0.13),
    ...palm([-4.6, 0, 0.2], 0.8, -0.1),
    ...[[-2.75, -0.45, "#ff5c8a"], [1.4, -0.45, "#ffc22e"], [3.7, 0.0, "#ff7a3a"], [-3.7, 0.9, "#c95ad8"]].flatMap(([x, z, c]) => flowerPot([x as number, 0, z as number], c as string, 1, "#8d8f9a")),
    ...bush([3.9, 0, -1.0], "#3f9e56", 1.3),
    ...bush([-2.9, 0, -1.5], "#3f9e56", 1.4),
    ...umbrellaTable([-3.6, 0, 2.2], "#2fa58c"),
    // surf-side shells and a boat
    ...ring(6, 0.3, (x, z) => ball(0.06, "#fff0e0", { at: [3.9 + x, 0.03, 1.2 + z], scale: [1, 0.4, 1] })),
  );
  w.water.push({ at: [0, 0.0, -10], w: 60, d: 7, color: "#3fc4cc" });
  w.backdrop.push(
    box(60, 0.04, 0.3, "#f4fdff", { at: [0, 0.02, -6.4], r: 0.01 }),
    cone(5, 3.6, "#6fa888", { at: [-5, 1.8, -17], seg: 28, noise: 0.2 }),
    cone(3.2, 2.2, "#8cbf9a", { at: [-1, 1.1, -16], seg: 28, noise: 0.2 }),
    ball(1.1, "#ffd27a", { at: [5.5, 2.6, -19], f: "glow" }),
    ...place(candiBentar(), [2.4, 0, -5.4], 0.95),
    ...palm([-6.4, 0, -5], 1.2, 0.1),
    ...palm([6.4, 0, -5.2], 1.1, -0.1),
    ...palm([-2.6, 0, -5.6], 0.9, 0.05),
  );
  w.movers.push({
    parts: () => [
      ball(0.3, "#fffaf0", { scale: [2.6, 0.45, 0.8], at: [0, 0.12, 0] }),
      cyl(0.025, 0.025, 1.3, "#8a5530", { at: [0, 0.75, 0] }),
      cone(0.45, 1.0, "#ff7a59", { at: [0.24, 0.85, 0], seg: 3, scale: [1, 1, 0.12] }),
    ],
    z: -8.5,
    span: 6,
    speed: 0.09,
    scale: 1.3,
  });
  w.signs.push({ text: "WARUNG SENJA", at: [-0.6, 2.16, -0.38], width: 1.9, bg: "#6b4022", fg: "#ffe6a8" });
  w.ambient = "fireflies";
  w.steam.push([-0.6, 1.2, 0.05]);
  return w;
}

export function seoul(o: Owned): World {
  const w = newWorld({ sun: "#c9b8ff", sunI: 1.35, sky: "#d8ccff", ground: "#6a5f8a", hemiI: 1.15, pos: [5, 6, 5] });
  const stall = (x: number, z: number, color: string, chain: string): Part[] => [
    box(1.25, 0.65, 0.65, "#8a5a40", { at: [x, 0.33, z] }),
    box(1.35, 0.07, 0.75, "#efe6da", { at: [x, 0.69, z] }),
    ...[-0.6, 0.6].map((dx) => cyl(0.025, 0.025, 1.0, "#d8dbe4", { at: [x + dx, 1.2, z - 0.3], f: "metal" })),
    ...awning([x, 1.72, z - 0.05], 1.45, color, "#fffaf0", 0.75),
    ...food(chain, 3, [x - 0.33, 0.73, z], 0.4),
    ...food(chain, 4, [x + 0.3, 0.73, z], 0.4),
    ball(0.075, "#fff1a8", { at: [x, 1.45, z + 0.1], f: "glow" }),
  ];
  w.parts.push(
    ...ground("slab", ["#a8a0b4", "#9c94aa", "#b3abbe"], "#6f6880"),
    // hanok dining house
    box(3.3, 0.22, 1.85, "#a8a0a8", { at: [-0.6, 0.11, -1.75], noise: 0.25 }),
    box(3.1, 1.6, 1.55, "#f4ead8", { at: [-0.6, 1.02, -1.8] }),
    ...[-2.1, -1.35, 0.15, 0.9].map((x) => box(0.13, 1.6, 0.12, "#7a4030", { at: [x, 1.02, -0.99] })),
    ...[0.75, 1.78].map((y) => box(3.2, 0.09, 0.08, "#7a4030", { at: [-0.6, y, -0.99] })),
    ...[-1.72, 0.52].flatMap((x) => [
      box(0.6, 0.85, 0.03, "#ffe0a0", { at: [x, 1.2, -1.0], f: "glow" }),
      ...[-0.2, 0, 0.2].map((dx) => box(0.025, 0.85, 0.03, "#7a4030", { at: [x + dx, 1.2, -0.97], r: 0.005 })),
      ...[-0.28, 0, 0.28].map((dy) => box(0.6, 0.025, 0.03, "#7a4030", { at: [x, 1.2 + dy, -0.97], r: 0.005 })),
    ]),
    ...door([-0.6, 0.18, -0.99], "#8a4a34", { h: 1.2, w: 0.75 }),
    ...tiledRoof([-0.6, 1.84, -1.8], 4.1, 2.5, "#3c4560", "#2a3048"),
    box(2.2, 0.3, 1.0, "#f4ead8", { at: [-0.6, 2.38, -1.85] }),
    ...tiledRoof([-0.6, 2.52, -1.85], 2.9, 1.6, "#3c4560", "#2a3048"),
    ...displayCounter([-0.55, 0, 0.05], "seoul", "#7a4030", "#f4ead8"),
    ...stall(2.55, -1.3, "#e8486a", "seoul-dish"),
    ...stall(-3.7, -0.9, "#4a78d8", "seoul-drink"),
    ...[-2.0, 0.8].flatMap((x) => [cyl(0.13, 0.13, 0.17, "#ff5c7a", { at: [x, 1.66, -0.6], f: "glow" }), cyl(0.13, 0.13, 0.17, "#5c8aff", { at: [x, 1.49, -0.6], f: "glow" }), cyl(0.012, 0.012, 0.2, GOLD, { at: [x, 1.3, -0.6] })]),
    ...tree([-4.9, 0, -1.8], "#f08a5d", 1.15),
    ...tree([4.3, 0, -1.9], "#e8606a", 1.25),
    ...lampPost([3.75, 0, 0], "#3f4a5c", "#ffd0e8"),
    ...flowerPot([1.35, 0, -0.55], "#ff8fc0", 1, "#6e4030"),
    ...[[4.2, -0.7], [4.55, -0.45]].flatMap(([x, z]) => [ball(0.22, "#6e4030", { at: [x, 0.22, z], scale: [1, 1.15, 1], f: "gloss" }), cyl(0.16, 0.16, 0.05, "#53301f", { at: [x, 0.48, z] })]),
    ...umbrellaTable([-3.7, 0, 2.2], "#d9637e"),
  );
  w.backdrop.push(...place(seoulTower(), [3.6, 0, -11]));
  [-7.6, -5.8, -4, -2.2, -0.4, 6.4].forEach((x, i) => {
    const h = 1.6 + (i % 3) * 0.55;
    w.backdrop.push(box(1.6, h, 1, ["#6c6590", "#7d6f9c", "#5f6488"][i % 3], { at: [x, h / 2, -6.3] }), box(1.7, 0.1, 1.1, "#3c4560", { at: [x, h, -6.3] }));
    for (let y = 0.4; y < h - 0.2; y += 0.42) for (const dx of [-0.45, 0, 0.45]) w.backdrop.push(box(0.26, 0.2, 0.03, ["#ffe6a3", "#ff9ad0", "#8ae6ff"][(i + Math.round(y * 5)) % 3], { at: [x + dx, y, -5.79], f: "glow", r: 0.008 }));
  });
  w.signs.push(
    { text: "달빛 마당", at: [-0.6, 1.62, -0.12], width: 1.5, bg: "#2a3048", fg: "#ffd6e8", glow: true },
    { text: "떡볶이", at: [2.55, 2.12, -1.3], width: 1.0, bg: "#e8486a", fg: "#ffffff", glow: true },
    { text: "빙수", at: [-3.7, 2.12, -0.9], width: 0.85, bg: "#4a78d8", fg: "#ffffff", glow: true },
    { text: "치킨 & 맥주", at: [-4.0, 2.3, -5.7], width: 1.5, bg: "#1f1a3a", fg: "#8ae6ff", glow: true },
  );
  w.ambient = "leaves";
  w.steam.push([2.2, 0.95, -1.3], [2.9, 0.95, -1.3]);
  return w;
}

export function bangkok(o: Owned): World {
  const w = newWorld({ sun: "#ffd27a", sunI: 2.2, sky: "#fff0c4", ground: "#d9a86a", hemiI: 1.2, pos: [5, 8, 5] });
  const stall = (x: number, z: number, color: string, chain: string): Part[] => [
    box(1.3, 0.62, 0.65, "#2e7d6b", { at: [x, 0.42, z], f: "gloss" }),
    box(1.4, 0.07, 0.75, "#ffe6a8", { at: [x, 0.76, z] }),
    ...[-0.5, 0.5].map((dx) => torus(0.16, 0.035, "#3b3f4e", { at: [x + dx, 0.17, z + 0.35] })),
    cyl(0.03, 0.03, 1.2, "#d8dbe4", { at: [x, 1.35, z - 0.25], f: "metal" }),
    cone(1.0, 0.45, color, { at: [x, 2.05, z - 0.1], seg: 10 }),
    ...ring(10, 0.94, (rx, rz) => ball(0.12, "#fffaf0", { at: [x + rx, 1.82, z - 0.1 + rz], scale: [1, 0.6, 1] })),
    ...food(chain, 2, [x - 0.4, 0.8, z], 0.38),
    ...food(chain, 3, [x + 0.04, 0.8, z + 0.05], 0.4),
    ...food(chain, 4, [x + 0.46, 0.8, z], 0.36),
  ];
  w.parts.push(
    ...ground("brick", ["#e0b98a", "#d5a878", "#e8c89c", "#cf9a70"], "#a87a54"),
    // golden-gabled food hall
    box(3.3, 1.75, 1.55, "#fff1cf", { at: [-0.6, 0.875, -1.8] }),
    ...[-2.2, -1.2, 0.0, 1.0].map((x) => cyl(0.085, 0.095, 1.75, "#c2503a", { at: [x, 0.875, -0.97], f: "gloss" })),
    box(3.55, 0.14, 1.85, GOLD, { at: [-0.6, 1.8, -1.8], f: "metal" }),
    gable([-0.6, 1.87, -1.75], 4.0, 1.25, 1.9, "#c2503a"),
    gable([-0.6, 1.89, -1.55], 3.3, 0.98, 1.62, "#e8a317"),
    gable([-0.6, 2.62, -1.8], 2.3, 1.05, 1.5, "#2e7d6b"),
    ...[-1, 1].map((s) => cone(0.09, 0.55, GOLD, { at: [-0.6 + s * 2.0, 2.05, -0.8], rot: [0, 0, -s * 0.9], f: "metal" })),
    cone(0.08, 0.7, GOLD, { at: [-0.6, 3.95, -1.8], f: "metal" }),
    ...windowUnit([-1.7, 0.95, -0.98], 0.62, 0.75, "#2e7d6b", { arch: true }),
    ...windowUnit([0.5, 0.95, -0.98], 0.62, 0.75, "#2e7d6b", { arch: true }),
    ...door([-0.6, 0, -0.98], "#2e7d6b", { h: 1.15, arch: true }),
    ...awning([-0.6, 1.62, -0.7], 3.1, "#e8a317", "#c2503a", 0.5),
    ...displayCounter([-0.55, 0, 0.05], "bangkok", "#c2503a", "#fff1cf"),
    ...stall(2.6, -1.35, "#ff6b8b", "bangkok-dish"),
    ...stall(-3.75, -1.0, "#3fb8d8", "bangkok-drink"),
    ...lanternRow(-4.6, -2.3, 2.5, -0.6, "#ff6b5c", 4),
    ...lanternRow(1.3, 4.4, 2.5, -0.6, "#ffc22e", 5),
    ...palm([-4.9, 0, -2.0], 1.0, 0.1),
    ...palm([4.4, 0, -2.0], 1.1, -0.11),
    ...flowerPot([1.4, 0, -0.55], "#ffd23a", 1, "#2e7d6b"),
    ...flowerPot([-2.65, 0, -0.55], "#ff5c8a", 1, "#2e7d6b"),
    ...bush([3.9, 0, -0.6], "#3f9e56", 1.2),
    ...umbrellaTable([-3.7, 0, 2.2], "#e8a317"),
  );
  w.water.push({ at: [0, 0.01, -4.6], w: 26, d: 1.6, color: "#5ab8b0" });
  w.backdrop.push(
    ...place(prang(), [2.9, 0, -7.2], 1.35),
    ...place(prang("#e8a317"), [1.0, 0, -8], 0.85),
    ...place(prang("#e8a317"), [4.9, 0, -8], 0.85),
  );
  [-7, -4.8, -2.4, 7].forEach((x, i) =>
    w.backdrop.push(
      box(2, 1.2, 1, "#fff2d0", { at: [x, 0.6, -6.4] }),
      gable([x, 1.2, -6.4], 2.6, 1.0, 1.2, i % 2 ? "#2e7d6b" : "#c2503a"),
      gable([x, 1.75, -6.45], 1.6, 0.85, 1.0, "#e8a317"),
      cone(0.06, 0.55, GOLD, { at: [x, 2.85, -6.4], f: "metal" }),
    ),
  );
  w.movers.push({ parts: () => tuktuk("#3a7ad8"), z: -3.4, span: 6.5, speed: 0.2, scale: 0.95 });
  w.signs.push(
    { text: "ดอกบัวทอง", at: [-0.6, 1.95, -0.54], width: 1.6, bg: "#6b2a20", fg: "#ffd96b" },
    { text: "ผัดไทย", at: [2.6, 2.45, -1.2], width: 0.95, bg: "#fff6dc", fg: "#c2503a" },
  );
  w.ambient = "fireflies";
  w.steam.push([2.3, 1.05, -1.35], [3.0, 1.05, -1.35]);
  return w;
}

export { capsule, dome };
