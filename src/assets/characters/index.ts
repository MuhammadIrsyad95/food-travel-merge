/** Chibi-style customers. Head, body and arms are separate so scenes can animate them. */
import { Group } from "three";
import type { Customer } from "@/game/destinations";
import { ball, box, build, capsule, cone, cyl, dome, lathe, ring, torus, tube, type Part } from "../kit";

export type Mood = "curious" | "happy" | "excited" | "celebrate";

const HEAD_Y = 1.12;
const R = 0.42;
const INK = "#35242c";

const hashName = (name: string) => [...name].reduce((n, c) => (n * 31 + c.charCodeAt(0)) >>> 0, 7);

const ACCESSORIES = ["none", "glasses", "scarf", "beret", "flower", "headphones", "bowtie"] as const;
const OUTFITS = ["stripes", "apron", "overalls", "buttons", "dots", "vest"] as const;
const ACCENTS = ["#f0435c", "#ffc629", "#3fb8a0", "#4a78d8", "#a97ff0", "#ff8a3a"];

const look = (p: Customer) => {
  const h = hashName(p.name);
  return {
    accessory: ACCESSORIES[h % ACCESSORIES.length],
    outfit: OUTFITS[(h >>> 4) % OUTFITS.length],
    accent: ACCENTS[(h >>> 8) % ACCENTS.length],
  };
};

function body(p: Customer): Part[] {
  const { outfit, accent, accessory } = look(p);
  const parts: Part[] = [
    lathe([[0, 0.16], [0.3, 0.18], [0.31, 0.34], [0.24, 0.64], [0.13, 0.78], [0, 0.8]], p.shirt),
    ...[-0.13, 0.13].flatMap((x) => [
      capsule(0.085, 0.12, "#4a5578", { at: [x, 0.13, 0] }),
      ball(0.11, "#5d3b30", { at: [x, 0.06, 0.04], scale: [1, 0.65, 1.3], f: "gloss" }),
    ]),
  ];
  if (outfit === "stripes") parts.push(...[0.33, 0.45, 0.57].map((y) => torus(0.31 - (y - 0.34) * 0.24, 0.018, "#fffaf0", { at: [0, y, 0], rot: [Math.PI / 2, 0, 0] })));
  if (outfit === "apron")
    parts.push(box(0.34, 0.36, 0.05, "#fffaf0", { at: [0, 0.37, 0.29], rot: [-0.17, 0, 0] }), box(0.16, 0.09, 0.03, accent, { at: [0, 0.33, 0.33], rot: [-0.17, 0, 0] }));
  if (outfit === "overalls")
    parts.push(
      lathe([[0.31, 0.18], [0.325, 0.34], [0.29, 0.47]], "#5578c8"),
      box(0.28, 0.17, 0.05, "#5578c8", { at: [0, 0.53, 0.25], rot: [-0.24, 0, 0] }),
      ...[-0.1, 0.1].map((x) => ball(0.028, "#ffd23a", { at: [x, 0.58, 0.27], f: "metal" })),
    );
  if (outfit === "buttons") parts.push(...[0.3, 0.44, 0.58].map((y) => ball(0.033, accent, { at: [0, y, 0.33 - (y - 0.3) * 0.32], f: "gloss" })));
  if (outfit === "dots") parts.push(...ring(7, 0.3, (x, z, _a, i) => ball(0.04, "#fffaf0", { at: [x * (i % 2 ? 0.87 : 1), 0.31 + (i % 2) * 0.22, z * (i % 2 ? 0.87 : 1)] }), Math.PI / 2));
  if (outfit === "vest")
    parts.push(...[-1, 1].map((s) => box(0.14, 0.42, 0.07, accent, { at: [s * 0.14, 0.46, 0.25], rot: [-0.2, s * 0.35, 0] })));

  if (accessory === "scarf")
    parts.push(torus(0.17, 0.065, accent, { at: [0, 0.76, 0], rot: [Math.PI / 2, 0, 0] }), box(0.12, 0.28, 0.07, accent, { at: [0.11, 0.62, 0.23], rot: [-0.2, 0, 0.15] }));
  else parts.push(torus(0.14, 0.035, "#fffaf0", { at: [0, 0.77, 0], rot: [Math.PI / 2, 0, 0] }));
  if (accessory === "bowtie")
    parts.push(
      ...[-1, 1].map((s) => cone(0.075, 0.14, accent, { at: [s * 0.08, 0.72, 0.22], rot: [0, 0, (s * Math.PI) / 2], scale: [1, 1, 0.5] })),
      ball(0.038, accent, { at: [0, 0.72, 0.23] }),
    );
  return parts;
}

function hair(p: Customer): Part[] {
  const c = p.hair;
  const y = HEAD_Y;
  // cap of hair over the back and top of the head
  const cap: Part[] = [
    dome(R * 1.07, c, { at: [0, y + 0.02, -0.02], rot: [-0.42, 0, 0] }),
    ball(R * 0.98, c, { at: [0, y + 0.02, -0.1], scale: [1.03, 1, 0.92] }),
  ];
  const fringe = [-0.24, -0.08, 0.09, 0.24].map((x, i) => ball(0.14, c, { at: [x, y + 0.29 - Math.abs(x) * 0.16, 0.28], scale: [1.1, 0.72 + (i % 2) * 0.14, 0.7], rot: [0, 0, x] }));
  switch (p.style) {
    case "bob":
      return [...cap, ...fringe, ...[-1, 1].map((s) => ball(0.2, c, { at: [s * 0.37, y - 0.12, -0.02], scale: [0.8, 1.45, 1.1] }))];
    case "long":
      return [...cap, ...fringe, capsule(0.3, 0.35, c, { at: [0, y - 0.3, -0.2], scale: [1.25, 1, 0.65] }), ...[-1, 1].map((s) => capsule(0.1, 0.3, c, { at: [s * 0.37, y - 0.2, 0.02] }))];
    case "bun":
      return [...cap, ...fringe, ball(0.2, c, { at: [0, y + 0.5, -0.06] }), torus(0.14, 0.035, look(p).accent, { at: [0, y + 0.4, -0.05], rot: [Math.PI / 2, 0, 0] })];
    case "short":
      return [...cap, ball(0.18, c, { at: [-0.12, y + 0.34, 0.22], scale: [1.6, 0.8, 1], rot: [0, 0, 0.3] }), ball(0.14, c, { at: [0.17, y + 0.33, 0.21], scale: [1.3, 0.8, 1], rot: [0, 0, -0.4] })];
    case "curly":
      return [
        ...cap,
        ...ring(9, 0.33, (x, z, _a, i) => ball(0.17, c, { at: [x, y + 0.28 + (i % 2) * 0.07, z * 0.9 - 0.04], noise: 0.14 })),
        ball(0.22, c, { at: [0, y + 0.44, -0.04] }),
        ...[-1, 1].map((s) => ball(0.17, c, { at: [s * 0.4, y - 0.02, -0.04] })),
      ];
    case "cap":
      return [
        ...cap,
        dome(R * 1.13, p.shirt, { at: [0, y + 0.13, 0], rot: [-0.14, 0, 0], scale: [1, 0.82, 1] }),
        cyl(0.26, 0.26, 0.045, p.shirt, { at: [0, y + 0.19, 0.4], rot: [0.08, 0, 0], scale: [1, 1, 0.85] }),
        ball(0.055, "#fffaf0", { at: [0, y + 0.53, -0.06] }),
      ];
  }
}

function face(mood: Mood): Part[] {
  const y = HEAD_Y;
  const z = R - 0.035;
  const open = mood === "excited" || mood === "celebrate";
  const eyes = [-0.15, 0.15].flatMap((x, i): Part[] => {
    if (mood === "celebrate") return [torus(0.06, 0.018, INK, { at: [x, y - 0.02, z + 0.012], arc: Math.PI })];
    const big = mood === "excited" ? 1.18 : 1;
    const up = mood === "curious" ? (i ? 0.025 : 0) : 0;
    return [
      ball(0.062 * big, INK, { at: [x, y + up, z - 0.008], scale: [0.85, 1.15, 0.5], f: "gloss" }),
      ball(0.021 * big, "#ffffff", { at: [x + 0.02, y + 0.03 + up, z + 0.028], f: "glow" }),
    ];
  });
  const brows = [-0.15, 0.15].map((x, i) =>
    capsule(0.013, 0.08, INK, { at: [x, y + 0.13 + (mood === "curious" && i ? 0.035 : 0), z - 0.04], rot: [0, 0, Math.PI / 2 + (mood === "curious" && i ? 0.35 : 0)] }),
  );
  const mouth: Part[] = open
    ? [
        cyl(0.085, 0.085, 0.03, "#7a2b3a", { at: [0, y - 0.15, z - 0.02], rot: [Math.PI / 2, 0, 0], scale: [1, 1, 0.9] }),
        ball(0.048, "#ff7a8f", { at: [0, y - 0.19, z - 0.005], scale: [1.2, 0.7, 0.4] }),
      ]
    : mood === "curious"
      ? [torus(0.033, 0.016, "#a8404f", { at: [0.02, y - 0.15, z - 0.005] })]
      : [torus(0.075, 0.018, "#a8404f", { at: [0, y - 0.11, z - 0.008], arc: Math.PI, rot: [0, 0, Math.PI] })];
  return [
    ...eyes,
    ...brows,
    ...mouth,
    ...[-0.24, 0.24].map((x) => ball(0.068, "#ff8a94", { at: [x, y - 0.1, z - 0.075], scale: [1.1, 0.65, 0.4], rot: [0, x * 2, 0] })),
    ball(0.028, "#e8a088", { at: [0, y - 0.065, R - 0.005] }),
  ];
}

function head(p: Customer, mood: Mood): Part[] {
  const { accessory, accent } = look(p);
  const y = HEAD_Y;
  const parts = [
    ball(R, p.skin, { at: [0, y, 0] }),
    ...[-1, 1].map((s) => ball(0.085, p.skin, { at: [s * R * 0.97, y - 0.03, 0] })),
    ...hair(p),
    ...face(mood),
  ];
  if (accessory === "glasses")
    parts.push(
      ...[-0.15, 0.15].map((x) => torus(0.105, 0.016, accent, { at: [x, y, R + 0.035], f: "metal" })),
      box(0.09, 0.018, 0.018, accent, { at: [0, y + 0.02, R + 0.04], f: "metal", r: 0.006 }),
    );
  if (accessory === "beret" && p.style !== "cap" && p.style !== "bun")
    parts.push(ball(0.34, accent, { at: [0.08, y + 0.43, -0.02], scale: [1.15, 0.36, 1.1], rot: [0, 0, -0.22] }), ball(0.04, accent, { at: [0.11, y + 0.56, -0.02] }));
  if (accessory === "flower")
    parts.push(...ring(5, 0.065, (x, fy) => ball(0.055, accent, { at: [0.32 + x, y + 0.27 + fy, 0.27], scale: [1, 1, 0.5] })), ball(0.04, "#fff1a8", { at: [0.32, y + 0.27, 0.31] }));
  if (accessory === "headphones")
    parts.push(
      torus(R * 1.14, 0.04, accent, { at: [0, y + 0.02, -0.02], arc: Math.PI, f: "gloss" }),
      ...[-1, 1].map((s) => cyl(0.13, 0.13, 0.1, accent, { at: [s * R * 1.12, y - 0.02, -0.02], rot: [0, 0, Math.PI / 2], f: "gloss" })),
    );
  return parts;
}

/** Arm hanging from a shoulder pivot at the origin. */
const arm = (p: Customer): Part[] => [capsule(0.072, 0.2, p.shirt, { at: [0, -0.16, 0] }), ball(0.078, p.skin, { at: [0, -0.34, 0] })];

const cache = new Map<string, Group>();

export interface Rig {
  root: Group;
  head: Group;
  arms: [Group, Group];
}

export function makeCharacter(p: Customer, mood: Mood, shadows = false): Rig {
  const key = `${p.name}:${p.skin}:${p.shirt}:${mood}:${shadows}`;
  let proto = cache.get(key);
  if (!proto) {
    proto = new Group();
    const torso = build(body(p), shadows);
    const headGroup = build(head(p, mood), shadows);
    headGroup.name = "head";
    proto.add(torso, headGroup);
    for (const side of [-1, 1]) {
      const a = build(arm(p), shadows);
      a.name = side < 0 ? "armL" : "armR";
      a.position.set(side * 0.27, 0.66, 0);
      const raised = mood === "celebrate" || mood === "excited";
      a.rotation.z = side * (raised ? 2.45 : 0.3);
      proto.add(a);
    }
    cache.set(key, proto);
  }
  const root = proto.clone();
  return {
    root,
    head: root.getObjectByName("head") as Group,
    arms: [root.getObjectByName("armL") as Group, root.getObjectByName("armR") as Group],
  };
}

export { tube };
