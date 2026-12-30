/** Paris, Venice, New York and London. */
import { ball, box, cone, cyl, dome, lathe, place, ring, torus, tube, type Part, type V3 } from "../kit";
import { bicycle, bush, car, doubleDecker, flowerPot, gondola, lampPost, tree, umbrellaTable } from "../decorations/props";
import { awning, displayCounter, door, gable, GOLD, ground, newWorld, windowUnit, WOOD, type Owned, type World } from "./shared";

/** A square beam between two points, for lattice work. */
function beam(a: V3, b: V3, width: number, color: string): Part {
  const d: V3 = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
  const length = Math.hypot(...d);
  const yaw = Math.atan2(d[0], d[2]);
  const pitch = Math.acos(d[1] / length);
  const part = box(width, length, width, color, { r: 0.008 });
  part.g.rotateX(pitch).rotateY(yaw).translate((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2);
  return part;
}

export function eiffel(color = "#8f7a84"): Part[] {
  const levels: [number, number][] = [[0, 1.6], [0.7, 1.15], [1.45, 0.85], [2.2, 0.62], [2.95, 0.47], [3.8, 0.34], [4.7, 0.22], [5.8, 0.11]];
  const corners = ([y, w]: [number, number]): V3[] => [[w, y, w], [-w, y, w], [-w, y, -w], [w, y, -w]];
  const out: Part[] = [];
  for (let i = 0; i < levels.length - 1; i++) {
    const low = corners(levels[i]);
    const high = corners(levels[i + 1]);
    for (let k = 0; k < 4; k++) {
      const n = (k + 1) % 4;
      out.push(beam(low[k], high[k], 0.15 - i * 0.012, color), beam(low[k], high[n], 0.035, color), beam(low[n], high[k], 0.035, color), beam(high[k], high[n], 0.06, color));
    }
  }
  out.push(
    box(2.0, 0.17, 2.0, color, { at: [0, 1.45, 0] }),
    box(1.2, 0.13, 1.2, color, { at: [0, 2.95, 0] }),
    box(0.4, 0.28, 0.4, color, { at: [0, 5.9, 0] }),
    cyl(0.015, 0.035, 0.85, color, { at: [0, 6.45, 0] }),
    ball(0.09, "#ffe39a", { at: [0, 6.9, 0], f: "glow" }),
    torus(0.95, 0.09, color, { at: [0, 0.15, 1.35], arc: Math.PI, rot: [-0.33, 0, 0] }),
  );
  return out;
}

export const campanile = (): Part[] => [
  box(1.15, 4, 1.15, "#c4664a", { at: [0, 2, 0], noise: 0.14 }),
  ...[-0.3, 0, 0.3].map((x) => box(0.12, 3.6, 0.05, "#b0573d", { at: [x, 2, 0.58] })),
  box(1.3, 0.14, 1.3, "#f7ead9", { at: [0, 4.05, 0] }),
  box(1.05, 0.75, 1.05, "#f7ead9", { at: [0, 4.45, 0] }),
  ...[-0.25, 0.25].flatMap((x) => [box(0.28, 0.45, 0.05, "#7a4535", { at: [x, 4.38, 0.53] }), cyl(0.14, 0.14, 0.05, "#7a4535", { at: [x, 4.6, 0.53], rot: [Math.PI / 2, 0, 0] })]),
  box(1.3, 0.14, 1.3, "#f7ead9", { at: [0, 4.88, 0] }),
  cone(0.95, 1.35, "#5f9e8f", { at: [0, 5.62, 0], seg: 4, rot: [0, Math.PI / 4, 0] }),
  ball(0.09, GOLD, { at: [0, 6.38, 0], f: "metal" }),
];

export const liberty = (): Part[] => [
  box(1.1, 1.0, 1.1, "#cfc6b6", { at: [0, 0.5, 0], noise: 0.14 }),
  box(0.85, 0.3, 0.85, "#bfb6a6", { at: [0, 1.15, 0] }),
  lathe([[0, 0], [0.38, 0], [0.24, 0.9], [0.17, 1.2], [0, 1.25]], "#6fc2aa", { at: [0, 1.3, 0] }),
  ball(0.2, "#6fc2aa", { at: [0, 2.72, 0] }),
  ...ring(7, 0.2, (x, y) => (y > -0.02 ? [cone(0.035, 0.26, "#6fc2aa", { at: [x, 2.82 + y, 0], rot: [0, 0, Math.atan2(y, x) - Math.PI / 2] })] : [])),
  tube([[0.16, 2.35, 0], [0.4, 2.62, 0], [0.48, 3.12, 0]], 0.06, "#6fc2aa"),
  cyl(0.11, 0.06, 0.13, GOLD, { at: [0.48, 3.2, 0], f: "metal" }),
  ball(0.13, "#ffc02e", { at: [0.48, 3.38, 0], scale: [1, 1.5, 1], f: "glow" }),
  box(0.3, 0.38, 0.08, "#6fc2aa", { at: [-0.25, 2.2, 0.2], rot: [0, 0, 0.25] }),
];

export const bigBen = (): Part[] => [
  box(1.15, 4.3, 1.15, "#d8bd8a", { at: [0, 2.15, 0], noise: 0.12 }),
  ...[-0.34, -0.11, 0.12, 0.35].map((x) => box(0.06, 3.7, 0.04, "#c2a46e", { at: [x, 2.1, 0.585] })),
  box(1.35, 1.25, 1.35, "#cbaa72", { at: [0, 4.9, 0] }),
  cyl(0.48, 0.48, 0.06, "#fffaf0", { at: [0, 4.9, 0.7], rot: [Math.PI / 2, 0, 0], f: "glow" }),
  torus(0.5, 0.055, GOLD, { at: [0, 4.9, 0.72], f: "metal" }),
  box(0.055, 0.36, 0.03, "#2c2a33", { at: [0, 5.04, 0.75], r: 0.008 }),
  box(0.27, 0.055, 0.03, "#2c2a33", { at: [0.11, 4.9, 0.75], r: 0.008 }),
  box(1.1, 0.55, 1.1, "#d8bd8a", { at: [0, 5.8, 0] }),
  cone(0.92, 1.35, "#4a5568", { at: [0, 6.75, 0], seg: 4, rot: [0, Math.PI / 4, 0] }),
  cyl(0.02, 0.03, 0.5, GOLD, { at: [0, 7.55, 0], f: "metal" }),
];

const block = (at: V3, w: number, h: number, wall: string, roof: string, roofStyle: "mansard" | "flat" | "gable" | "tile", cols = 2, floors = 2): Part[] => {
  const parts: Part[] = [box(w, h, 1.1, wall, { at: [0, h / 2, 0], noise: 0.05 }), box(w + 0.1, 0.1, 1.2, "#fff0dc", { at: [0, h, 0] })];
  for (let f = 0; f < floors; f++)
    for (let c = 0; c < cols; c++)
      parts.push(...windowUnit([(c - (cols - 1) / 2) * (w / cols), h - 0.45 - f * 0.68, 0.56], Math.min(0.32, w / cols - 0.2), 0.4, "#fff0dc", { arch: roofStyle === "tile", shutters: roofStyle === "tile" ? "#3f7d6e" : undefined }));
  if (roofStyle === "mansard") {
    parts.push(cyl(0.7071, 0.82, 0.55, roof, { at: [0, h + 0.3, 0], seg: 4, rot: [0, Math.PI / 4, 0], scale: [w * 0.95, 1, 1.05] }));
    parts.push(box(w * 0.7, 0.09, 0.75, roof, { at: [0, h + 0.62, 0] }), ...windowUnit([0, h + 0.3, 0.55], 0.2, 0.2, "#fff0dc", { arch: true }));
  } else if (roofStyle === "gable") parts.push(gable([0, h + 0.04, 0], w + 0.15, 0.7, 1.15, roof), box(0.18, 0.5, 0.18, "#8a4a3a", { at: [w * 0.28, h + 0.45, -0.2] }));
  else if (roofStyle === "tile") parts.push(cyl(0.6, 0.78, 0.34, roof, { at: [0, h + 0.2, 0], seg: 4, rot: [0, Math.PI / 4, 0], scale: [w, 1, 1.1], noise: 0.2 }));
  else parts.push(box(w * 0.5, 0.25, 0.6, roof, { at: [0, h + 0.17, 0] }));
  return place(parts, at);
};

export function paris(o: Owned): World {
  const w = newWorld({ sun: "#ffd9a8", sunI: 2.1, sky: "#fff1e6", ground: "#d9bfa8", hemiI: 1.25, pos: [6, 7, 5] });
  w.parts.push(
    ...ground("cobble", ["#dcc3ae", "#d2b39e", "#e5d0bd", "#c9ab9a"], "#a98f82"),
    // the café: cream stone, blue-grey mansard with dormers
    box(3.4, 2.3, 1.7, "#fbe9d0", { at: [-0.6, 1.15, -1.8] }),
    box(3.55, 0.14, 1.85, "#fff6e8", { at: [-0.6, 2.33, -1.8] }),
    cyl(0.7071, 0.86, 0.85, "#6f7fa6", { at: [-0.6, 2.83, -1.8], seg: 4, rot: [0, Math.PI / 4, 0], scale: [3.25, 1, 1.75] }),
    box(2.5, 0.12, 1.35, "#fff6e8", { at: [-0.6, 3.3, -1.8] }),
    ...[-1.55, -0.6, 0.35].flatMap((x) => [...windowUnit([x, 2.8, -0.72], 0.3, 0.32, "#fff6e8", { arch: true }), box(0.52, 0.2, 0.36, "#6f7fa6", { at: [x, 2.8, -0.92] })]),
    box(0.3, 0.55, 0.3, "#c9785a", { at: [0.55, 3.5, -2] }),
    ...windowUnit([-1.7, 0.98, -0.93], 0.78, 0.8, "#3f6b73", { flowers: "#ff6b8b" }),
    ...windowUnit([0.5, 0.98, -0.93], 0.78, 0.8, "#3f6b73", { flowers: "#ff6b8b" }),
    ...door([-0.6, 0, -0.91], "#3f6b73", { arch: true }),
    ...awning([-0.6, 1.83, -0.62], 3.4, "#e8657f"),
    box(2.0, 0.38, 0.1, "#3f6b73", { at: [-0.6, 2.13, -0.9] }),
    ...displayCounter([-0.55, 0, 0.05], "paris", "#e9a0ac", "#fff4e2"),
    // bakery next door
    box(1.8, 1.85, 1.3, "#f4c9a4", { at: [2.55, 0.92, -2], noise: 0.05 }),
    gable([2.55, 1.87, -2], 2.1, 0.8, 1.4, "#c9607a"),
    ...windowUnit([2.55, 0.85, -1.34], 1.25, 0.75, "#8a5a40"),
    ...awning([2.55, 1.45, -1.12], 1.75, "#4f8f9f", "#fffaf0", 0.45),
    ...[2.15, 2.55, 2.95].map((x) => ball(0.14, "#d9913f", { at: [x, 0.6, -1.26], scale: [1.3, 0.8, 0.6], noise: 0.2 })),
    ...lampPost([-3.5, 0, 0.1]),
    ...lampPost([3.75, 0, -0.3]),
    ...flowerPot([-2.65, 0, -0.55], "#ff6b8b"),
    ...flowerPot([1.35, 0, -0.55], "#ffd23a"),
    ...flowerPot([3.55, 0, -1.2], "#b98af0", 1.2),
    ...tree([-4.3, 0, -1.6], "#8fbc5c", 1.25),
    ...tree([4.7, 0, -1.9], "#7fb35a", 1.35),
    ...place(bicycle("#4f8f9f"), [2.75, 0, -0.55], 1, [0, -0.25, 0]),
    ...bush([4.3, 0, -0.3]),
    ...umbrellaTable([-3.5, 0, 2.1], "#e8657f"),
  );
  [-7.2, -5.4, -3.7, -2.0].forEach((x, i) => w.backdrop.push(...block([x, 0, -5.8 - (i % 2) * 0.5], 1.6, 2.1 + (i % 3) * 0.4, ["#f7e0cf", "#f3d0d6", "#eadff0", "#f9e8c8"][i], "#7784ab", "mansard")));
  w.backdrop.push(...block([6, 0, -6], 2, 2.4, "#f7e0cf", "#7784ab", "mansard", 3), ...place(eiffel(), [2.3, 0, -8.5], 1.12));
  [-1, 0.4, 4.2].forEach((x) => w.backdrop.push(...tree([x, 0, -6.6], "#93bd66", 0.9)));
  w.signs.push(
    { text: "CAFÉ · LE PETIT WAGON", at: [-0.6, 2.13, -0.84], width: 1.9, bg: "#3f6b73", fg: "#ffe9b8" },
    { text: "BOULANGERIE", at: [2.55, 1.72, -1.32], width: 1.5, bg: "#fff1dc", fg: "#8a3a4a" },
  );
  w.steam.push([0.55, 3.8, -2]);
  return w;
}

export function venice(o: Owned): World {
  const w = newWorld({ sun: "#ffe0b0", sunI: 2.1, sky: "#e4f6ff", ground: "#c9b09a", hemiI: 1.3, pos: [-5, 8, 6] });
  w.parts.push(
    ...ground("slab", ["#dccbb8", "#d3bfaa", "#e4d5c2"], "#a8917c"),
    // trattoria: warm plaster, arched windows, terracotta roof
    box(3.4, 2.4, 1.6, "#eea77e", { at: [-0.6, 1.2, -1.75], noise: 0.08 }),
    box(3.55, 0.12, 1.75, "#fbeedd", { at: [-0.6, 2.42, -1.75] }),
    cyl(0.62, 0.8, 0.5, "#c4573f", { at: [-0.6, 2.72, -1.75], seg: 4, rot: [0, Math.PI / 4, 0], scale: [3.4, 1, 1.7], noise: 0.3 }),
    ...[-1.75, -0.6, 0.55].flatMap((x) => windowUnit([x, 1.98, -0.93], 0.36, 0.3, "#fbeedd", { arch: true, shutters: "#2f7d6e" })),
    ...windowUnit([-1.7, 0.85, -0.93], 0.72, 0.66, "#fbeedd", { arch: true, flowers: "#e8364f" }),
    ...windowUnit([0.5, 0.85, -0.93], 0.72, 0.66, "#fbeedd", { arch: true, flowers: "#e8364f" }),
    ...door([-0.6, 0, -0.93], "#2f7d6e", { arch: true, h: 1.05 }),
    ...awning([-0.6, 1.55, -0.62], 3.1, "#2f8f8a"),
    ...displayCounter([-0.55, 0, 0.05], "venice", "#c4664a", "#fbeedd"),
    // stone footbridge over the side canal
    ...[...Array(9)].map((_, i) => {
      const t = (i - 4) / 4;
      return box(0.34, 0.14, 1.1, "#e8dccb", { at: [3.2 + t * 1.25, 0.66 - t * t * 0.55, -2.6], rot: [0, 0, -t * 0.5], noise: 0.14 });
    }),
    ...[-0.5, 0.5].map((z) => tube([[1.95, 0.55, -2.6 + z], [3.2, 1.2, -2.6 + z], [4.45, 0.55, -2.6 + z]], 0.04, "#c9b8a4")),
    ...[-1, -0.5, 0, 0.5, 1].flatMap((t) => [-0.5, 0.5].map((z) => cyl(0.03, 0.03, 0.5, "#c9b8a4", { at: [3.2 + t * 1.2, 0.9 - t * t * 0.55, -2.6 + z] }))),
    ...lampPost([-3.5, 0, 0], "#2f4a48", "#ffd98a"),
    ...lampPost([4.4, 0, -0.2], "#2f4a48", "#ffd98a"),
    ...flowerPot([-2.65, 0, -0.55], "#e8364f"),
    ...flowerPot([1.4, 0, -0.55], "#fffaf0"),
    ...[-5.2, -4.6, 4.9].flatMap((x, i) => [cyl(0.09, 0.09, 1.3, "#fffaf0", { at: [x, 0.65, -3.1] }), ...[0.4, 0.7, 1.0].map((y) => torus(0.095, 0.03, i % 2 ? "#2f8f8a" : "#c8403a", { at: [x, y, -3.1], rot: [Math.PI / 2 + 0.25, 0, 0] })), ball(0.1, GOLD, { at: [x, 1.35, -3.1], f: "metal" })]),
    ...umbrellaTable([-3.6, 0, 2], "#2f8f8a"),
  );
  w.water.push({ at: [0, 0.02, -4.3], w: 26, d: 2.4, color: "#46b4c2" });
  w.backdrop.push(box(26, 0.3, 0.25, "#e8dccb", { at: [0, 0.1, -3.05] }), box(26, 0.5, 0.3, "#d3bfaa", { at: [0, 0.2, -5.65] }));
  [-7.4, -5.6, -3.8, -2, -0.2, 5.2, 7].forEach((x, i) => w.backdrop.push(...block([x, 0, -6.4 - (i % 2) * 0.4], 1.75, 2.2 + (i % 3) * 0.55, ["#f6b79a", "#f8d68a", "#eea0a0", "#f4c2a0"][i % 4], "#bf5a42", "tile")));
  w.backdrop.push(...place(campanile(), [3, 0, -7.6]));
  w.movers.push({ parts: gondola, z: -4.3, y: 0.02, span: 5.5, speed: 0.14, scale: 1.15 });
  w.signs.push({ text: "TRATTORIA · LA PICCOLA RIVA", at: [-0.6, 2.38, -0.72], width: 2.3, bg: "#fbeedd", fg: "#7a3525" });
  w.steam.push([0.4, 3.2, -1.9]);
  return w;
}

export function newyork(o: Owned): World {
  const w = newWorld({ sun: "#fff0d6", sunI: 2, sky: "#dde9ff", ground: "#9a9aab", hemiI: 1.25, pos: [5, 9, 6] });
  w.parts.push(
    ...ground("slab", ["#c6c6d0", "#bdbdc8", "#cfcfd8"], "#8d8d9c"),
    // street with crossing
    box(26, 0.04, 1.5, "#565a6b", { at: [0, 0.0, -3.6], r: 0.01 }),
    ...[...Array(14)].map((_, i) => box(0.7, 0.012, 0.08, "#ffd86b", { at: [-9 + i * 1.4, 0.03, -3.6], r: 0.004 })),
    // brick diner with chrome trim and fire escape
    box(3.4, 3.0, 1.5, "#b9604a", { at: [-0.6, 1.5, -1.8], noise: 0.16 }),
    ...[...Array(10)].map((_, i) => box(3.42, 0.015, 0.02, "#d98d74", { at: [-0.6, 0.2 + i * 0.28, -1.04], r: 0.004 })),
    box(3.6, 0.2, 1.7, "#f0dfc8", { at: [-0.6, 3.05, -1.8] }),
    box(1.2, 0.28, 1.0, "#8a4636", { at: [-0.6, 3.28, -1.8] }),
    ...[-1.7, -0.6, 0.5].flatMap((x) => windowUnit([x, 2.45, -1.03], 0.55, 0.55, "#f0dfc8")),
    // fire escape
    box(2.9, 0.06, 0.42, "#35374a", { at: [-0.6, 2.05, -0.82] }),
    ...[...Array(15)].map((_, i) => cyl(0.012, 0.012, 0.34, "#35374a", { at: [-2.0 + i * 0.2, 2.24, -0.62] })),
    box(2.9, 0.035, 0.035, "#35374a", { at: [-0.6, 2.42, -0.62], r: 0.008 }),
    ...[0, 1, 2, 3, 4, 5].map((i) => box(0.3, 0.03, 0.2, "#35374a", { at: [0.55 + i * 0.12, 2.12 + i * 0.14, -0.82] })),
    ...windowUnit([-1.68, 0.9, -1.02], 0.9, 0.85, "#e8ecf4", { glass: "#ffe9b0" }),
    ...windowUnit([0.48, 0.9, -1.02], 0.9, 0.85, "#e8ecf4", { glass: "#ffe9b0" }),
    ...door([-0.6, 0, -1.02], "#d5303c"),
    ...awning([-0.6, 1.6, -0.74], 3.3, "#d5303c", "#fffaf0", 0.55),
    box(3.4, 0.09, 0.08, "#dfe3ee", { at: [-0.6, 0.35, -1.0], f: "metal" }),
    ...displayCounter([-0.55, 0, 0.05], "newyork", "#4a78d8", "#e8ecf4"),
    // neighbour townhouse with stoop
    box(1.7, 2.6, 1.3, "#d9a07c", { at: [2.55, 1.3, -1.95], noise: 0.12 }),
    box(1.85, 0.18, 1.45, "#8a5a48", { at: [2.55, 2.65, -1.95] }),
    ...[2.15, 2.95].flatMap((x) => [...windowUnit([x, 1.9, -1.28], 0.42, 0.6, "#f0dfc8"), ...windowUnit([x, 0.95, -1.28], 0.42, 0.55, "#f0dfc8")]),
    ...[0, 1, 2].map((i) => box(0.9, 0.12, 0.22, "#c9c0b0", { at: [2.55, 0.3 - i * 0.12, -1.2 + i * 0.22] })),
    // hydrant and bins
    cyl(0.13, 0.15, 0.42, "#e8b02e", { at: [3.7, 0.21, -0.2], f: "gloss" }),
    dome(0.14, "#e8b02e", { at: [3.7, 0.42, -0.2], f: "gloss" }),
    cyl(0.055, 0.055, 0.38, "#e8b02e", { at: [3.7, 0.26, -0.2], rot: [0, 0, Math.PI / 2] }),
    ...lampPost([-3.5, 0, 0], "#3d4a66", "#fff0b8"),
    ...flowerPot([-2.65, 0, -0.55], "#ffc22e", 1, "#4a5578"),
    ...flowerPot([1.4, 0, -0.55], "#ff6b8b", 1, "#4a5578"),
    ...tree([-4.4, 0, -1.3], "#e8a23a", 1.1),
    ...tree([4.6, 0, -1.6], "#7fb35a", 1.1),
    ...umbrellaTable([-3.6, 0, 2.1], "#ffbe3d"),
  );
  const colors = ["#8494bb", "#b97f72", "#9aa3b4", "#c9a07a"];
  [-8.4, -6.6, -4.8, -3, 4.4, 6.2, 8].forEach((x, i) => {
    const h = 3 + ((i * 7) % 5) * 0.75;
    w.backdrop.push(box(1.55, h, 1.2, colors[i % 4], { at: [x, h / 2, -7 - (i % 3)], noise: 0.05 }), box(0.7, 0.35, 0.7, "#5d6278", { at: [x, h + 0.17, -7 - (i % 3)] }));
    for (let y = 0.6; y < h - 0.3; y += 0.45)
      for (const dx of [-0.45, 0, 0.45]) w.backdrop.push(box(0.24, 0.22, 0.03, (i + Math.round(y * 4) + dx * 4) % 3 ? "#ffe6a3" : "#c4dcf5", { at: [x + dx, y, -6.39 - (i % 3)], f: "glow", r: 0.008 }));
  });
  [0, 1, 2, 3].forEach((i) => w.backdrop.push(box(1.7 - i * 0.4, 1.9 - i * 0.3, 1.2, "#a8b4d0", { at: [0.5, 0.95 + [0, 1.75, 3.25, 4.5][i], -11] })));
  w.backdrop.push(cyl(0.02, 0.08, 1.5, "#dfe3ee", { at: [0.5, 6.7, -11], f: "metal" }), ...place(liberty(), [2.8, 0, -5.8]));
  w.movers.push({ parts: () => car("#ffc02e", "#ffd35c"), z: -3.6, span: 7, speed: 0.22, scale: 0.9 });
  w.signs.push(
    { text: "CORNER COMET DINER", at: [-0.6, 1.93, -0.56], width: 2.3, bg: "#2b2450", fg: "#ffe45c", glow: true },
    { text: "BAGELS", at: [2.55, 2.42, -1.28], width: 0.9, bg: "#f0dfc8", fg: "#8a3a2a" },
  );
  return w;
}

export function london(o: Owned): World {
  const w = newWorld({ sun: "#f0e8ff", sunI: 1.5, sky: "#e8eef8", ground: "#a09a96", hemiI: 1.55, pos: [4, 8, 6] });
  const booth = (at: V3): Part[] =>
    place(
      [
        box(0.72, 1.7, 0.72, "#d5232f", { at: [0, 0.85, 0], f: "gloss" }),
        box(0.8, 0.14, 0.8, "#d5232f", { at: [0, 1.76, 0], f: "gloss" }),
        dome(0.42, "#d5232f", { at: [0, 1.82, 0], scale: [1, 0.45, 1], f: "gloss" }),
        ...[0.4, 0.68, 0.96, 1.24].flatMap((y) => [-0.17, 0, 0.17].map((x) => box(0.13, 0.22, 0.03, "#ffedc0", { at: [x, y, 0.36], f: "glow", r: 0.008 }))),
        box(0.5, 0.1, 0.02, "#fffaf0", { at: [0, 1.52, 0.37] }),
      ],
      at,
    );
  w.parts.push(
    ...ground("brick", ["#b9a89e", "#ab9990", "#c4b4a8", "#a89a98"], "#7f7472"),
    // tea room: deep green front, brick upper floor, bay windows
    box(3.4, 1.75, 1.6, "#24524a", { at: [-0.6, 0.875, -1.8] }),
    box(3.4, 1.2, 1.6, "#b4604c", { at: [-0.6, 2.35, -1.8], noise: 0.18 }),
    box(3.55, 0.12, 1.75, "#f2e6d0", { at: [-0.6, 1.78, -1.8] }),
    box(3.55, 0.12, 1.75, "#f2e6d0", { at: [-0.6, 2.98, -1.8] }),
    gable([-1.45, 3.04, -1.8], 1.75, 0.8, 1.7, "#4a5568"),
    gable([0.25, 3.04, -1.8], 1.75, 0.8, 1.7, "#4a5568"),
    box(0.26, 0.75, 0.26, "#8a4636", { at: [1.0, 3.45, -2.1] }),
    ...[-1.55, -0.6, 0.35].flatMap((x) => windowUnit([x, 2.38, -0.98], 0.42, 0.62, "#f2e6d0", { flowers: "#d8243c" })),
    ...[-1.7, 0.5].flatMap((x) => [box(0.95, 0.95, 0.28, "#24524a", { at: [x, 0.95, -0.92] }), ...windowUnit([x, 0.95, -0.76], 0.72, 0.7, "#f2e6d0")]),
    ...door([-0.6, 0, -0.98], "#c73e4a", { arch: true, h: 1.2 }),
    box(3.45, 0.3, 0.1, "#24524a", { at: [-0.6, 1.65, -0.94] }),
    ...displayCounter([-0.55, 0, 0.05], "london", "#24524a", "#f2e6d0"),
    box(1.6, 2.2, 1.2, "#d9cbb8", { at: [2.55, 1.1, -2.2], noise: 0.08 }),
    gable([2.55, 2.2, -2.2], 1.85, 0.75, 1.3, "#6a5570"),
    ...[2.2, 2.9].flatMap((x) => [...windowUnit([x, 1.65, -1.58], 0.38, 0.5, "#4a5568"), ...windowUnit([x, 0.75, -1.58], 0.38, 0.5, "#4a5568")]),
    ...booth([3.35, 0, -0.75]),
    ...lampPost([-3.5, 0, 0], "#1f2d2a", "#ffdc8a"),
    ...lampPost([4.4, 0, 0.2], "#1f2d2a", "#ffdc8a"),
    ...flowerPot([-2.65, 0, -0.55], "#d8243c"),
    ...flowerPot([1.4, 0, -0.55], "#ff8fab"),
    ...tree([-4.5, 0, -1.7], "#6f9a5c", 1.2),
    ...bush([-3.9, 0, -0.6], "#4f8a50"),
    ...umbrellaTable([-3.6, 0, 2.1], "#24524a"),
    // iron railing
    ...[...Array(9)].map((_, i) => cyl(0.018, 0.018, 0.6, "#1f2d2a", { at: [4 + i * 0.17, 0.3, -1.3] })),
    box(1.5, 0.04, 0.04, "#1f2d2a", { at: [4.68, 0.55, -1.3], r: 0.008 }),
  );
  [-7.4, -5.6, -3.8, -2, -0.2, 5.2, 7].forEach((x, i) => w.backdrop.push(...block([x, 0, -6.2 - (i % 2) * 0.4], 1.65, 2 + (i % 3) * 0.35, ["#b96a5a", "#d9cbb8", "#9aa8b8", "#c4806a"][i % 4], "#4a5568", "gable")));
  w.backdrop.push(...place(bigBen(), [3, 0, -7.8]));
  w.movers.push({ parts: doubleDecker, z: -4.1, span: 7, speed: 0.13, offset: 2 });
  w.signs.push({ text: "THE KETTLE & COMPASS", at: [-0.6, 1.66, -0.74], width: 2.3, bg: "#24524a", fg: "#f7dfa0" });
  w.ambient = "drizzle";
  w.steam.push([1.0, 3.95, -2.1]);
  return w;
}

export { WOOD };
