/**
 * A tiny procedural modelling kit. Models are lists of coloured parts; `build` merges them
 * into one mesh per surface finish, so even a detailed object costs only a few draw calls.
 */
import {
  BufferAttribute,
  BufferGeometry,
  CapsuleGeometry,
  Color,
  ConeGeometry,
  CylinderGeometry,
  DoubleSide,
  Euler,
  ExtrudeGeometry,
  Group,
  LatheGeometry,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  Quaternion,
  Shape,
  SphereGeometry,
  CatmullRomCurve3,
  TorusGeometry,
  TubeGeometry,
  Vector2,
  Vector3,
  type Material,
} from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

export type V3 = [number, number, number];
export type Finish = "matte" | "gloss" | "metal" | "glass" | "glow";

export interface Part {
  /** ground pieces receive shadows but do not cast them */
  floor?: boolean;
  g: BufferGeometry;
  f: Finish;
}

export interface Opt {
  at?: V3;
  rot?: V3;
  scale?: V3 | number;
  f?: Finish;
  /** random light/dark speckle, for baked goods, stone, foliage */
  noise?: number;
  /** colour at the top of the shape; the main colour is at the bottom */
  top?: string;
}

const matrix = (at: V3 = [0, 0, 0], rot: V3 = [0, 0, 0], scale: V3 | number = 1) =>
  new Matrix4().compose(
    new Vector3(...at),
    new Quaternion().setFromEuler(new Euler(...rot)),
    typeof scale === "number" ? new Vector3(scale, scale, scale) : new Vector3(...scale),
  );

const hash = (x: number, y: number, z: number) => {
  const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453;
  return s - Math.floor(s);
};

function paint(source: BufferGeometry, color: string, o: Opt): Part {
  const g = source.index ? source.toNonIndexed() : source;
  g.deleteAttribute("uv");
  const pos = g.getAttribute("position");
  g.computeBoundingBox();
  const { min, max } = g.boundingBox!;
  const base = new Color(color);
  const top = o.top ? new Color(o.top) : null;
  const colors = new Float32Array(pos.count * 3);
  const c = new Color();
  for (let i = 0; i < pos.count; i++) {
    c.copy(base);
    if (top) c.lerp(top, (pos.getY(i) - min.y) / (max.y - min.y || 1));
    if (o.noise) c.multiplyScalar(1 + (hash(pos.getX(i), pos.getY(i), pos.getZ(i)) - 0.5) * o.noise);
    colors.set([c.r, c.g, c.b], i * 3);
  }
  g.setAttribute("color", new BufferAttribute(colors, 3));
  g.applyMatrix4(matrix(o.at, o.rot, o.scale));
  return { g, f: o.f ?? "matte" };
}

export const ball = (r: number, color: string, o: Opt = {}) => paint(new SphereGeometry(r, 18, 12), color, o);

/** Upper half sphere, handy for domes, foam and scoops. */
export const dome = (r: number, color: string, o: Opt = {}) =>
  paint(new SphereGeometry(r, 20, 8, 0, Math.PI * 2, 0, Math.PI / 2), color, o);

export const box = (w: number, h: number, d: number, color: string, o: Opt & { r?: number; seg?: number } = {}) => {
  const radius = Math.min(o.r ?? 0.05, Math.min(w, h, d) * 0.45);
  return paint(new RoundedBoxGeometry(w, h, d, o.seg ?? 2, radius), color, o);
};

export const cyl = (rTop: number, rBottom: number, h: number, color: string, o: Opt & { seg?: number; open?: boolean } = {}) =>
  paint(new CylinderGeometry(rTop, rBottom, h, o.seg ?? 22, 1, o.open), color, o);

export const cone = (r: number, h: number, color: string, o: Opt & { seg?: number } = {}) =>
  paint(new ConeGeometry(r, h, o.seg ?? 20), color, o);

export const capsule = (r: number, length: number, color: string, o: Opt = {}) =>
  paint(new CapsuleGeometry(r, length, 5, 12), color, o);

export const torus = (R: number, r: number, color: string, o: Opt & { arc?: number } = {}) =>
  paint(new TorusGeometry(R, r, 8, 28, o.arc ?? Math.PI * 2), color, o);

/** Profile is a list of [radius, height] points spun around the Y axis. */
export const lathe = (profile: [number, number][], color: string, o: Opt = {}) =>
  paint(new LatheGeometry(profile.map(([x, y]) => new Vector2(x, y)), 26), color, o);

export const tube = (points: V3[], r: number, color: string, o: Opt = {}) =>
  paint(new TubeGeometry(new CatmullRomCurve3(points.map((p) => new Vector3(...p))), points.length * 6, r, 8), color, o);

/** A flat outline given thickness, centred on z = 0. */
export const extrude = (outline: [number, number][], depth: number, color: string, o: Opt = {}) =>
  paint(
    new ExtrudeGeometry(new Shape(outline.map(([x, y]) => new Vector2(x, y))), { depth, bevelThickness: 0.04, bevelSize: 0.03, bevelSegments: 2 }).translate(0, 0, -depth / 2),
    color,
    o,
  );

/** Repeat a shape around a circle. */
export function ring(n: number, radius: number, make: (x: number, z: number, angle: number, i: number) => Part | Part[], phase = 0): Part[] {
  return Array.from({ length: n }, (_, i) => {
    const a = phase + (i / n) * Math.PI * 2;
    return make(Math.cos(a) * radius, Math.sin(a) * radius, a, i);
  }).flat();
}

/** Move / rotate / scale a whole group of parts. The originals are left untouched. */
export function place(parts: Part[], at: V3 = [0, 0, 0], scale: V3 | number = 1, rot: V3 = [0, 0, 0]): Part[] {
  const m = matrix(at, rot, scale);
  return parts.map((p) => ({ f: p.f, g: p.g.clone().applyMatrix4(m) }));
}

const materials = new Map<Finish, Material>();

export function material(f: Finish): Material {
  let m = materials.get(f);
  if (m) return m;
  const base = { vertexColors: true };
  if (f === "glow") m = new MeshBasicMaterial({ ...base, toneMapped: false });
  else if (f === "glass")
    m = new MeshStandardMaterial({ ...base, transparent: true, opacity: 0.38, roughness: 0.06, depthWrite: false, side: DoubleSide });
  else if (f === "metal") m = new MeshStandardMaterial({ ...base, roughness: 0.28, metalness: 0.75 });
  else m = new MeshStandardMaterial({ ...base, roughness: f === "gloss" ? 0.24 : 0.72, side: DoubleSide });
  materials.set(f, m);
  return m;
}

export function build(parts: Part[], shadows = false): Group {
  const group = new Group();
  const byFinish = new Map<Finish, BufferGeometry[]>();
  for (const p of parts) byFinish.set(p.f, [...(byFinish.get(p.f) ?? []), p.g]);
  byFinish.forEach((list, f) => {
    const mesh = new Mesh(mergeGeometries(list), material(f));
    mesh.castShadow = shadows && f !== "glass" && f !== "glow";
    mesh.receiveShadow = shadows;
    if (f === "glass") mesh.renderOrder = 2;
    group.add(mesh);
  });
  return group;
}

const cache = new Map<string, Group>();

/** Build once, then hand out lightweight clones that share geometry and materials. */
export function cached(key: string, make: () => Part[], shadows = false): Group {
  let g = cache.get(key);
  if (!g) {
    g = build(make(), shadows);
    cache.set(key, g);
  }
  return g.clone();
}
