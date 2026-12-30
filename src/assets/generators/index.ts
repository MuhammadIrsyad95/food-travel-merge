/** The five generators. Each faces the camera (+z) and stands on y = 0. */
import { ball, box, capsule, cone, cyl, dome, lathe, place, ring, torus, tube, type Part } from "../kit";
import { appleBody, bean, board, cup, GOLD, leaf, strawberry } from "../food/common";
import { baguette, croissant } from "../food/universal";

export const GENERATOR_MODELS: Record<string, () => Part[]> = {
  coffee: () => [
    box(1.0, 0.14, 0.75, "#8e2f4a", { at: [0, 0.07, 0], f: "gloss" }),
    box(0.92, 0.95, 0.34, "#f0607a", { at: [0, 0.6, -0.18], r: 0.1, f: "gloss" }),
    box(0.98, 0.3, 0.68, "#f0607a", { at: [0, 1.06, -0.02], r: 0.12, f: "gloss" }),
    box(0.84, 0.05, 0.56, "#d8dbe4", { at: [0, 1.23, -0.02], f: "metal" }),
    ...[-0.22, 0.02].map((x) => lathe([[0, 0], [0.09, 0], [0.11, 0.14]], "#fff4e2", { at: [x, 1.25, -0.1], f: "gloss" })),
    cyl(0.085, 0.085, 0.05, "#fff4e2", { at: [-0.24, 1.07, 0.33], rot: [Math.PI / 2, 0, 0] }),
    box(0.012, 0.07, 0.012, "#d5303c", { at: [-0.23, 1.09, 0.362], rot: [0, 0, -0.6] }),
    ...[0.06, 0.22].map((x, i) => ball(0.045, i ? "#ffd23a" : "#4cd68a", { at: [x, 1.07, 0.33], f: "glow" })),
    cyl(0.13, 0.1, 0.13, "#d8dbe4", { at: [0, 0.85, 0.12], f: "metal" }),
    cyl(0.03, 0.03, 0.14, "#6b3414", { at: [0, 0.72, 0.12] }),
    ...place(cup("#fff4e2", "#7a4526", { r: 0.19, h: 0.24, saucer: false }), [0, 0.14, 0.14]),
    ...bean([0.36, 0.2, 0.26], [0, 0.6, 0], 0.55),
  ],
  oven: () => [
    box(1.15, 0.2, 0.85, "#8a4a34", { at: [0, 0.1, 0], noise: 0.2 }),
    box(1.05, 0.55, 0.75, "#d9815a", { at: [0, 0.47, 0], noise: 0.24 }),
    cyl(0.525, 0.525, 0.75, "#d9815a", { at: [0, 0.74, 0], rot: [Math.PI / 2, 0, 0], noise: 0.24 }),
    torus(0.33, 0.065, "#f4d9b4", { at: [0, 0.62, 0.38], arc: Math.PI }),
    cyl(0.32, 0.32, 0.03, "#3a1c14", { at: [0, 0.62, 0.37], rot: [Math.PI / 2, 0, 0] }),
    box(0.64, 0.3, 0.04, "#3a1c14", { at: [0, 0.48, 0.38] }),
    ...[-0.18, 0, 0.18].map((x, i) => cone(0.1, 0.24 + (i === 1 ? 0.1 : 0), "#ff9a2e", { at: [x, 0.48 + (i === 1 ? 0.05 : 0), 0.4], scale: [1, 1, 0.3], f: "glow" })),
    ...[-0.09, 0.09].map((x) => cone(0.06, 0.16, "#ffe04a", { at: [x, 0.44, 0.42], scale: [1, 1, 0.3], f: "glow" })),
    box(0.82, 0.08, 0.22, "#b97e4f", { at: [0, 0.31, 0.46], noise: 0.14 }),
    ...croissant([-0.2, 0.34, 0.52], 0.36),
    ...baguette([0.18, 0.35, 0.48], 0.36, [0, 0.2, 0]),
    box(0.22, 0.42, 0.22, "#8a4a34", { at: [0.24, 1.33, -0.16], noise: 0.2 }),
    box(0.28, 0.07, 0.28, "#f4d9b4", { at: [0.24, 1.56, -0.16] }),
  ],
  fruit: () => [
    lathe([[0, 0], [0.42, 0], [0.6, 0.45], [0.55, 0.47], [0, 0.35]], "#d9a35c", { noise: 0.35 }),
    ...[0.1, 0.22, 0.34].map((y) => torus(0.43 + y * 0.39, 0.035, "#b97e3f", { at: [0, y, 0], rot: [Math.PI / 2, 0, 0] })),
    torus(0.585, 0.055, "#c98a4a", { at: [0, 0.46, 0], rot: [Math.PI / 2, 0, 0], noise: 0.3 }),
    torus(0.54, 0.042, "#b97e3f", { at: [0, 0.46, -0.04], arc: Math.PI, noise: 0.3 }),
    ...place(appleBody(), [-0.24, 0.36, 0.02], 0.66),
    ...place(appleBody("#8fc93a"), [0.24, 0.36, -0.04], 0.62),
    ball(0.19, "#ffa22e", { at: [0.02, 0.56, 0.2], noise: 0.14, f: "gloss" }),
    ...[0, 1, 2].map((i) => capsule(0.06, 0.26, "#ffd83a", { at: [-0.02 + i * 0.09, 0.68, -0.18], rot: [0.3, 0, -0.9 + i * 0.3], f: "gloss" })),
    ...strawberry([0.3, 0.45, 0.26], 0.85),
    ...[[-0.34, 0.56, 0.26], [-0.26, 0.52, 0.34], [-0.38, 0.48, 0.34]].map(([x, y, z]) => ball(0.07, "#8a52b8", { at: [x, y, z], f: "gloss" })),
    ...leaf([0.0, 0.86, -0.04], [0, -0.4, 0.4], 0.9),
    box(0.2, 0.14, 0.04, "#f0607a", { at: [0, 0.2, 0.54], rot: [-0.3, 0, 0] }),
  ],
  cooking: () => [
    box(1.15, 0.6, 0.75, "#4fb6b0", { at: [0, 0.3, 0], r: 0.09, f: "gloss" }),
    box(1.2, 0.09, 0.8, "#eceef4", { at: [0, 0.64, 0], f: "metal" }),
    ...[-0.34, 0, 0.34].map((x) => cyl(0.065, 0.065, 0.08, "#fff4e2", { at: [x, 0.47, 0.39], rot: [Math.PI / 2, 0, 0], f: "gloss" })),
    box(0.62, 0.22, 0.04, "#2e3040", { at: [0, 0.22, 0.375], f: "gloss" }),
    box(0.56, 0.035, 0.07, "#d8dbe4", { at: [0, 0.36, 0.41], f: "metal", r: 0.015 }),
    torus(0.22, 0.03, "#2e3040", { at: [-0.24, 0.7, 0], rot: [Math.PI / 2, 0, 0] }),
    ...ring(8, 0.17, (x, z) => cone(0.035, 0.09, "#5cb8ff", { at: [x - 0.24, 0.73, z], f: "glow" })),
    // sizzling pan
    lathe([[0, 0], [0.27, 0], [0.34, 0.13], [0.31, 0.14], [0.26, 0.04], [0, 0.04]], "#3b3f4e", { at: [-0.24, 0.77, 0], f: "metal" }),
    box(0.42, 0.055, 0.09, "#7a4a2a", { at: [-0.68, 0.88, 0.04], rot: [0, 0.1, -0.12] }),
    cyl(0.16, 0.18, 0.03, "#fffaf0", { at: [-0.26, 0.83, 0.01], f: "gloss" }),
    dome(0.075, "#ffb51f", { at: [-0.24, 0.84, 0.03], f: "gloss" }),
    // stock pot
    cyl(0.22, 0.2, 0.34, "#f0607a", { at: [0.3, 0.86, -0.04], f: "gloss" }),
    cyl(0.235, 0.235, 0.04, "#d8dbe4", { at: [0.3, 1.05, -0.04], f: "metal" }),
    ball(0.05, "#3b3f4e", { at: [0.3, 1.11, -0.04] }),
    ...[-1, 1].map((s) => torus(0.055, 0.018, "#3b3f4e", { at: [0.3 + s * 0.24, 0.94, -0.04], rot: [Math.PI / 2, 0, 0] })),
  ],
  drinks: () => [
    box(1.1, 0.34, 0.72, "#4a78d8", { at: [0, 0.17, 0], r: 0.09, f: "gloss" }),
    box(1.14, 0.06, 0.76, "#fff4e2", { at: [0, 0.37, 0], f: "gloss" }),
    ...[[-0.27, "#ff9a2e"], [0.27, "#ff5c8a"]].flatMap(([x, c]) => [
      cyl(0.2, 0.22, 0.08, "#d8dbe4", { at: [x as number, 0.44, -0.06], f: "metal" }),
      cyl(0.19, 0.19, 0.44, c as string, { at: [x as number, 0.7, -0.06], f: "gloss" }),
      cyl(0.22, 0.22, 0.56, "#eaf8ff", { at: [x as number, 0.76, -0.06], open: true, f: "glass" }),
      dome(0.23, "#d8dbe4", { at: [x as number, 1.04, -0.06], scale: [1, 0.55, 1], f: "metal" }),
      ball(0.05, GOLD, { at: [x as number, 1.19, -0.06], f: "metal" }),
      cyl(0.035, 0.035, 0.14, "#d8dbe4", { at: [x as number, 0.52, 0.2], rot: [Math.PI / 2, 0, 0], f: "metal" }),
      ball(0.04, c as string, { at: [x as number, 0.57, 0.27], f: "gloss" }),
      ball(0.05, "#fff4e2", { at: [(x as number) - 0.07, 0.8, 0.14], scale: [0.6, 2.2, 0.3], f: "glow" }),
    ]),
    ...place(cup("#fff4e2", "#ff9a2e", { r: 0.13, h: 0.18, saucer: false }), [-0.02, 0.4, 0.24]),
    torus(0.09, 0.03, "#ffd83a", { at: [0, 0.18, 0.375], f: "gloss" }),
  ],
};

export { board, GOLD };
