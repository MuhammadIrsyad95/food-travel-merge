"use client";

/**
 * Draws the board in 3D. The camera is orthographic with one world unit per CSS pixel,
 * so every model lines up exactly with the invisible touch grid above it.
 */
import { Canvas, useFrame, type RootState } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState, type RefObject } from "react";
import {
  Box3, CanvasTexture, Group, Mesh, MeshBasicMaterial, MeshStandardMaterial, OctahedronGeometry, PlaneGeometry, SphereGeometry,
  Vector3, type Object3D,
} from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { foodModel } from "@/assets/food";
import { GENERATOR_MODELS } from "@/assets/generators";
import { cached } from "@/assets/kit";
import { createModel } from "@/assets/registry";
import { applyStudio } from "@/assets/studio";
import { UI_MODELS } from "@/assets/ui";
import { COLS, ROWS } from "@/game/board";
import type { Cell, Piece } from "@/game/types";
import { onFx, type BoardFx } from "@/store/ui";

export const GAP = 4;

export interface DragState {
  from: number;
  /** pointer position relative to the grid centre, in pixels, y up */
  x: number;
  y: number;
  active: boolean;
}

export interface Board3DProps {
  cells: Cell[];
  size: number;
  selected: number | null;
  over: number | null;
  hover: number | null;
  dragFrom: number | null;
  hints: Set<number>;
  drag: RefObject<DragState>;
  low: boolean;
}

export const cellPosition = (index: number, size: number) => {
  const step = size + GAP;
  return {
    x: -(COLS * step - GAP) / 2 + (index % COLS) * step + size / 2,
    y: (ROWS * step - GAP) / 2 - Math.floor(index / COLS) * step - size / 2,
  };
};

const TILT = 0.55;

const tileGeometry = new RoundedBoxGeometry(1, 1, 0.34, 3, 0.16);
const tileMaterials = Object.fromEntries(
  (
    [
      ["light", "#fff3e4"],
      ["dark", "#fbe2cc"],
      ["crate", "#dcb795"],
      ["selected", "#ff9fb4"],
      ["over", "#8fe3b9"],
      ["hint", "#ffd873"],
    ] as const
  ).map(([name, color]) => [name, new MeshStandardMaterial({ color, roughness: 0.6 })]),
) as Record<"light" | "dark" | "crate" | "selected" | "over" | "hint", MeshStandardMaterial>;

let shadowMaterial: MeshBasicMaterial | null = null;
const shadowGeometry = new PlaneGeometry(1, 1);

/** A soft radial blob: cheap contact shadow that reads as ambient occlusion. */
function contactShadow() {
  if (!shadowMaterial) {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 64;
    const g = canvas.getContext("2d")!;
    const gradient = g.createRadialGradient(32, 32, 4, 32, 32, 31);
    gradient.addColorStop(0, "rgba(110,62,38,0.5)");
    gradient.addColorStop(1, "rgba(110,62,38,0)");
    g.fillStyle = gradient;
    g.fillRect(0, 0, 64, 64);
    shadowMaterial = new MeshBasicMaterial({ map: new CanvasTexture(canvas), transparent: true, depthWrite: false });
  }
  return shadowMaterial;
}

const normals = new Map<string, { scale: number; offset: Vector3 }>();

/** Centre a model on the origin and scale it to fit a unit cell. */
function normalise(key: string, object: Object3D) {
  let n = normals.get(key);
  if (!n) {
    const box = new Box3().setFromObject(object);
    const size = box.getSize(new Vector3());
    const scale = 1 / Math.max(size.x, size.y * 0.98, size.z * 0.9);
    n = { scale, offset: box.getCenter(new Vector3()).multiplyScalar(-1) };
    normals.set(key, n);
  }
  object.position.copy(n.offset);
  const holder = new Group();
  holder.add(object);
  holder.scale.setScalar(n.scale);
  return holder;
}

const pieceKey = (p: Piece) => (p.kind === "generator" ? `gen:${p.id}` : `food:${p.id}:${p.level}`);

const bubbleGeometry = new SphereGeometry(0.5, 24, 16);
const bubbleMaterial = new MeshStandardMaterial({ color: "#aee4ff", transparent: true, opacity: 0.3, roughness: 0.05, metalness: 0.2, depthWrite: false });
const bubbleShine = new MeshBasicMaterial({ color: "#ffffff" });

const easeOutBack = (t: number) => 1 + 2.7 * (t - 1) ** 3 + 1.7 * (t - 1) ** 2;

interface PieceProps {
  piece: Piece;
  index: number;
  size: number;
  selected: boolean;
  dragged: boolean;
  drag: RefObject<DragState>;
  taps: RefObject<Map<number, number>>;
}

function PieceModel({ piece, index, size, selected, dragged, drag, taps }: PieceProps) {
  const root = useRef<Group>(null);
  const body = useRef<Group>(null);
  const shadow = useRef<Mesh>(null);
  const key = pieceKey(piece);
  const model = useMemo(
    () => normalise(key, piece.kind === "generator" ? cached(key, GENERATOR_MODELS[piece.id]) : foodModel(piece.id, piece.level)),
    [key, piece.kind, piece.id, piece.level],
  );
  // Captured once: how this piece entered the board
  const [entrance] = useState(() => ({ from: piece.from, merged: piece.merged, age: 0 }));
  const started = useRef(false);

  useFrame((state, delta) => {
    const g = root.current!;
    const dt = Math.min(delta, 0.05);
    const time = state.clock.elapsedTime;
    const home = cellPosition(index, size);
    home.y -= size * 0.02;

    if (!started.current) {
      started.current = true;
      const from = entrance.from !== undefined ? cellPosition(entrance.from, size) : home;
      g.position.set(from.x, from.y, size);
    }

    entrance.age += dt;
    let appear = 1;
    let hop = 0;
    if (entrance.from !== undefined) {
      const t = Math.min(1, entrance.age / 0.42);
      const from = cellPosition(entrance.from, size);
      g.position.x = from.x + (home.x - from.x) * t;
      g.position.y = from.y + (home.y - from.y) * t;
      hop = Math.sin(t * Math.PI) * size * 0.75;
      appear = 0.35 + 0.65 * t;
      if (t >= 1) entrance.from = undefined;
    } else if (dragged && drag.current) {
      const k = 1 - Math.exp(-35 * dt);
      g.position.x += (drag.current.x - g.position.x) * k;
      g.position.y += (drag.current.y + size * 0.25 - g.position.y) * k;
    } else {
      const k = 1 - Math.exp(-16 * dt);
      g.position.x += (home.x - g.position.x) * k;
      g.position.y += (home.y - g.position.y) * k;
    }
    g.position.z = dragged ? size * 3 : hop > 0 ? size * 2 : size;

    if (entrance.merged) {
      const t = (entrance.age - 0.13) / 0.42;
      appear = t <= 0 ? 0.001 : t >= 1 ? 1 : easeOutBack(t);
    }

    const b = body.current!;
    let squashX = 1;
    let squashY = 1;
    let lift = hop;
    let spin = 0;
    if (piece.kind === "generator") {
      const breathe = Math.sin(time * 2.4 + index) * 0.025;
      squashY = 1 + breathe;
      squashX = 1 - breathe * 0.6;
      const tapped = taps.current.get(index);
      if (tapped !== undefined) {
        const t = (performance.now() - tapped) / 320;
        if (t >= 1) taps.current.delete(index);
        else {
          const wobble = Math.sin(t * Math.PI * 3) * (1 - t) * 0.22;
          squashY -= wobble;
          squashX += wobble;
        }
      }
    }
    if (piece.kind === "bubble") lift += Math.sin(time * 2 + index) * size * 0.06;
    if (selected && !dragged) {
      lift += Math.abs(Math.sin(time * 4.5)) * size * 0.1;
      spin = Math.sin(time * 3) * 0.22;
    }
    const scale = size * (piece.kind === "generator" ? 1.02 : piece.kind === "bubble" ? 0.64 : 0.94) * (dragged ? 1.22 : 1) * appear;
    b.scale.set(scale * squashX, scale * squashY, scale * squashX);
    b.position.y = lift;
    b.rotation.y = spin;

    const s = shadow.current!;
    s.scale.set(size * 0.82 * appear * (1 - lift / (size * 4)), size * 0.36 * appear, 1);
    s.position.set(0, -size * 0.3, -size * 0.55);
  });

  return (
    <group ref={root}>
      <mesh ref={shadow} geometry={shadowGeometry} material={contactShadow()} />
      <group ref={body}>
        <group rotation={[TILT, 0, 0]}>
          <primitive object={model} />
        </group>
        {piece.kind === "bubble" && (
          <>
            <mesh geometry={bubbleGeometry} material={bubbleMaterial} scale={1.45} renderOrder={5} />
            <mesh geometry={bubbleGeometry} material={bubbleShine} position={[-0.34, 0.36, 0.55]} scale={[0.14, 0.09, 0.05]} />
          </>
        )}
      </group>
    </group>
  );
}

// ---- effects ----------------------------------------------------------------

const sparkGeometry = new OctahedronGeometry(1, 0);
const sparkColors = ["#ffd23a", "#ff7a9c", "#6fd6ff", "#9be86a", "#ffffff"].map((c) => new MeshBasicMaterial({ color: c, transparent: true, toneMapped: false }));
const woodMaterial = new MeshBasicMaterial({ color: "#b97e47", transparent: true });

interface Effect {
  id: number;
  fx: BoardFx;
  x: number;
  y: number;
}

function Burst({ x, y, size, count, wood, delay, done }: { x: number; y: number; size: number; count: number; wood?: boolean; delay: number; done: () => void }) {
  const group = useRef<Group>(null);
  const age = useRef(-delay);
  const bits = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => {
        const a = (i / count) * Math.PI * 2 + Math.random() * 0.5;
        const speed = 0.8 + Math.random() * 0.9;
        return { vx: Math.cos(a) * speed, vy: Math.sin(a) * speed, r: 0.055 + Math.random() * 0.06, material: wood ? woodMaterial : sparkColors[i % sparkColors.length] };
      }),
    [count, wood],
  );
  useFrame((_, delta) => {
    age.current += Math.min(delta, 0.05);
    const t = age.current / 0.55;
    const g = group.current!;
    g.visible = t > 0;
    if (t >= 1) return done();
    g.children.forEach((child, i) => {
      const bit = bits[i];
      child.position.set(bit.vx * size * t, bit.vy * size * t - (wood ? 1.6 : 0.5) * size * t * t, 0);
      child.scale.setScalar(bit.r * size * (1 - t * t));
      child.rotation.set(t * 6, t * 5 + i, 0);
    });
  });
  return (
    <group ref={group} position={[x, y, size * 3.5]}>
      {bits.map((bit, i) => (
        <mesh key={i} geometry={sparkGeometry} material={bit.material} />
      ))}
    </group>
  );
}

/** The consumed item sliding into its partner just before the new one pops. */
function Ghost({ model, from, to, size }: { model: string; from: { x: number; y: number }; to: { x: number; y: number }; size: number }) {
  const ref = useRef<Group>(null);
  const age = useRef(0);
  const objects = useMemo(() => [0, 1].map(() => normalise(model, createModel(model).object)), [model]);
  useFrame((_, delta) => {
    age.current += Math.min(delta, 0.05);
    const t = Math.min(1, age.current / 0.14);
    const [a, b] = ref.current!.children;
    ref.current!.visible = t < 1;
    a.position.set(from.x + (to.x - from.x) * t, from.y + (to.y - from.y) * t, size * 2.2);
    b.position.set(to.x + Math.sin(t * Math.PI) * size * 0.14, to.y, size * 1.6);
    a.scale.setScalar(size * 0.86 * (1 - t * 0.25));
    b.scale.setScalar(size * 0.86 * (1 - t * 0.25));
  });
  return (
    <group ref={ref}>
      {objects.map((object, i) => (
        <group key={i}>
          <group rotation={[TILT, 0, 0]}>
            <primitive object={object} />
          </group>
        </group>
      ))}
    </group>
  );
}

function Effects({ size, drag, taps }: { size: number; drag: RefObject<DragState>; taps: RefObject<Map<number, number>> }) {
  const [effects, setEffects] = useState<Effect[]>([]);
  const nextId = useRef(0);

  useEffect(
    () =>
      onFx((fx) => {
        if (fx.type === "tap") taps.current.set(fx.cell, performance.now());
        const cell = fx.type === "merge" ? fx.to : fx.cell;
        let { x, y } = cellPosition(cell, size);
        if (fx.type === "merge") {
          // A dragged item converges from wherever the finger let go
          const origin = drag.current?.from === fx.from && drag.current.active ? drag.current : cellPosition(fx.from, size);
          x = origin.x;
          y = origin.y;
        }
        setEffects((list) => [...list.slice(-6), { id: ++nextId.current, fx, x, y }]);
      }),
    [size, drag, taps],
  );

  return (
    <>
      {effects.map(({ id, fx, x, y }) => {
        const done = () => setEffects((list) => list.filter((e) => e.id !== id));
        if (fx.type === "merge") {
          const to = cellPosition(fx.to, size);
          return (
            <group key={id}>
              <Ghost model={fx.model} from={{ x, y }} to={to} size={size} />
              <Burst x={to.x} y={to.y} size={size} count={14} delay={0.13} done={done} />
            </group>
          );
        }
        return <Burst key={id} x={x} y={y} size={size} count={fx.type === "tap" ? 6 : 10} wood={fx.type === "open"} delay={fx.type === "open" ? 0.15 : 0} done={done} />;
      })}
    </>
  );
}

// ---- scene ------------------------------------------------------------------

function Board({ cells, size, selected, over, hover, dragFrom, hints, drag }: Board3DProps) {
  const taps = useRef(new Map<number, number>());
  const crate = useMemo(() => normalise("ui:crate", cached("ui:crate", UI_MODELS.crate)), []);
  const crates = useMemo(() => cells.map(() => crate.clone()), [cells.length, crate]);
  return (
    <>
      {cells.map((cell, i) => {
        const { x, y } = cellPosition(i, size);
        const state = over === i ? "over" : selected === i ? "selected" : hints.has(i) ? "hint" : cell.locked ? "crate" : ((i % COLS) + Math.floor(i / COLS)) % 2 ? "dark" : "light";
        const lifted = over === i || (hover === i && !cell.locked) ? 1.08 : 1;
        return (
          <group key={i}>
            <mesh geometry={tileGeometry} material={tileMaterials[state]} position={[x, y, 0]} scale={[size * lifted, size * lifted, size]} rotation={[-0.3, 0, 0]} />
            {cell.locked && (
              <group position={[x, y, size * 0.7]} scale={size * 0.78} rotation={[0.42, ((i * 37) % 7) * 0.05 - 0.15, 0]}>
                <primitive object={crates[i]} />
              </group>
            )}
          </group>
        );
      })}
      {cells.map((cell, i) =>
        cell.piece && !cell.locked ? (
          <PieceModel key={cell.piece.uid} piece={cell.piece} index={i} size={size} selected={selected === i} dragged={dragFrom === i} drag={drag} taps={taps} />
        ) : null,
      )}
      <Effects size={size} drag={drag} taps={taps} />
    </>
  );
}

const onCreated = ({ gl, scene }: RootState) => applyStudio(gl, scene);

export default function Board3D(props: Board3DProps) {
  return (
    <Canvas
      orthographic
      dpr={props.low ? 1 : [1, 2]}
      gl={{ alpha: true, antialias: true }}
      camera={{ position: [0, 0, 1000], near: 1, far: 3000, zoom: 1 }}
      onCreated={onCreated}
      style={{ pointerEvents: "none" }}
    >
      <hemisphereLight args={["#fff8ee", "#d2a98e", 1.45]} />
      <directionalLight position={[-300, 500, 600]} intensity={1.7} color="#fff0d8" />
      <Board {...props} />
    </Canvas>
  );
}
