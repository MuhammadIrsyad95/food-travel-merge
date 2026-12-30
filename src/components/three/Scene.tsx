"use client";

import { OrbitControls } from "@react-three/drei";
import { Canvas, useFrame, useThree, type RootState } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import {
  CanvasTexture, Group, InstancedMesh, Mesh, MeshBasicMaterial, Object3D, PerspectiveCamera, PlaneGeometry, SphereGeometry,
  SRGBColorSpace,
} from "three";
import { makeCharacter, type Mood } from "@/assets/characters";
import { DECORATIONS } from "@/assets/decorations";
import { ball, build, place as placeParts, type V3 } from "@/assets/kit";
import { applyStudio } from "@/assets/studio";
import { UI_MODELS } from "@/assets/ui";
import { createWorld, type Mover, type Sign, type World } from "@/assets/worlds";
import { countItem } from "@/game/board";
import { destById, type Customer } from "@/game/destinations";
import { useGame, usePlace } from "@/store/game";
import { useUi } from "@/store/ui";
import { useLowQuality } from "../quality";

/** Geometry built for one view is released when that view changes. */
function useDisposable<T extends Object3D>(make: () => T, deps: unknown[]): T {
  const object = useMemo(make, deps);
  useEffect(
    () => () => object.traverse((o) => (o as Mesh).geometry?.dispose()),
    [object],
  );
  return object;
}

function Static({ world, shadows }: { world: World; shadows: boolean }) {
  const solid = useDisposable(() => build(world.parts.filter((p) => !p.floor), shadows), [world, shadows]);
  const floor = useDisposable(() => {
    const g = build(world.parts.filter((p) => p.floor));
    g.traverse((o) => (o.receiveShadow = shadows));
    return g;
  }, [world, shadows]);
  const far = useDisposable(() => build(world.backdrop), [world]);
  return (
    <>
      <primitive object={solid} />
      <primitive object={floor} />
      <primitive object={far} />
    </>
  );
}

function SignBoard({ sign }: { sign: Sign }) {
  const { texture, height } = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 512;
    canvas.height = 112;
    const g = canvas.getContext("2d")!;
    g.fillStyle = sign.bg;
    g.beginPath();
    g.roundRect(0, 0, 512, 112, 34);
    g.fill();
    g.strokeStyle = sign.fg;
    g.lineWidth = 4;
    g.beginPath();
    g.roundRect(10, 10, 492, 92, 26);
    g.stroke();
    g.fillStyle = sign.fg;
    g.textAlign = "center";
    g.textBaseline = "middle";
    let font = 58;
    do g.font = `800 ${font--}px ui-rounded, "Segoe UI", system-ui, sans-serif`;
    while (g.measureText(sign.text).width > 456 && font > 18);
    g.fillText(sign.text, 256, 59);
    const texture = new CanvasTexture(canvas);
    texture.colorSpace = SRGBColorSpace;
    texture.anisotropy = 4;
    return { texture, height: (sign.width * 112) / 512 };
  }, [sign]);
  useEffect(() => () => texture.dispose(), [texture]);
  return (
    <mesh position={sign.at} rotation={[0, sign.rotY ?? 0, 0]}>
      <planeGeometry args={[sign.width, height]} />
      <meshBasicMaterial map={texture} transparent toneMapped={!sign.glow} />
    </mesh>
  );
}

function Water({ at, w, d, color, animate }: World["water"][number] & { animate: boolean }) {
  const geometry = useMemo(() => {
    const g = new PlaneGeometry(w, d, 80, 8);
    g.rotateX(-Math.PI / 2);
    return g;
  }, [w, d]);
  useFrame(({ clock }) => {
    if (!animate) return;
    const p = geometry.getAttribute("position");
    for (let i = 0; i < p.count; i++) p.setY(i, Math.sin(p.getX(i) * 2.2 + clock.elapsedTime * 1.8) * 0.025 + Math.sin(p.getZ(i) * 4 - clock.elapsedTime * 1.3) * 0.02);
    p.needsUpdate = true;
    geometry.computeVertexNormals();
  });
  return (
    <mesh geometry={geometry} position={at}>
      <meshStandardMaterial color={color} roughness={0.12} metalness={0.25} />
    </mesh>
  );
}

/** Something that trundles back and forth: a bus, a boat, a tuk-tuk. */
function Moving({ mover }: { mover: Mover }) {
  const ref = useRef<Group>(null);
  const object = useDisposable(() => build(mover.parts()), [mover]);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime * mover.speed + (mover.offset ?? 0);
    const g = ref.current!;
    g.position.set(Math.sin(t) * mover.span, (mover.y ?? 0) + Math.sin(clock.elapsedTime * 3) * 0.012, mover.z);
    g.rotation.y = Math.cos(t) > 0 ? 0 : Math.PI;
  });
  return (
    <group ref={ref} scale={mover.scale ?? 1}>
      <primitive object={object} />
    </group>
  );
}

const puffGeometry = new SphereGeometry(0.075, 8, 8);
const puffMaterial = new MeshBasicMaterial({ color: "#ffffff", transparent: true, opacity: 0.55, depthWrite: false });

function Steam({ at }: { at: V3 }) {
  const ref = useRef<Group>(null);
  useFrame(({ clock }) => {
    ref.current!.children.forEach((puff, i) => {
      const t = (clock.elapsedTime * 0.45 + i / 3) % 1;
      puff.position.set(Math.sin(t * 6 + i) * 0.06, t * 0.6, 0);
      puff.scale.setScalar(Math.sin(t * Math.PI) * (0.6 + t * 0.6));
    });
  });
  return (
    <group ref={ref} position={at}>
      {[0, 1, 2].map((i) => (
        <mesh key={i} geometry={puffGeometry} material={puffMaterial} />
      ))}
    </group>
  );
}

const AMBIENT = {
  petals: { color: "#ffb3cb", scale: [0.07, 0.015, 0.05], fall: 0.35, drift: 0.5, count: 70 },
  leaves: { color: "#f08a3a", scale: [0.08, 0.015, 0.06], fall: 0.3, drift: 0.45, count: 40 },
  drizzle: { color: "#c4d8ee", scale: [0.008, 0.12, 0.008], fall: 4.5, drift: 0.02, count: 130 },
  fireflies: { color: "#fff08a", scale: [0.03, 0.03, 0.03], fall: -0.08, drift: 0.6, count: 36 },
} as const;

/** One instanced draw call for every petal, raindrop or firefly. */
function Ambient({ kind, low }: { kind: keyof typeof AMBIENT; low: boolean }) {
  const spec = AMBIENT[kind];
  const count = low ? Math.round(spec.count / 3) : spec.count;
  const ref = useRef<InstancedMesh>(null);
  const dummy = useMemo(() => new Object3D(), []);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    for (let i = 0; i < count; i++) {
      const seed = i * 12.9898;
      const y = ((((i * 0.37) % 5) - t * spec.fall) % 5 + 5) % 5;
      dummy.position.set(Math.sin(seed) * 6.5 + Math.sin(t * 0.7 + i) * spec.drift, y + 0.1, Math.cos(seed * 1.7) * 3.2 + Math.cos(t * 0.5 + i) * spec.drift * 0.4);
      dummy.rotation.set(kind === "drizzle" ? 0 : t + i, kind === "drizzle" ? 0 : i, 0);
      const pulse = kind === "fireflies" ? 0.6 + Math.sin(t * 3 + i) * 0.4 : 1;
      dummy.scale.set(spec.scale[0] * pulse, spec.scale[1] * pulse, spec.scale[2] * pulse);
      dummy.updateMatrix();
      ref.current!.setMatrixAt(i, dummy.matrix);
    }
    ref.current!.instanceMatrix.needsUpdate = true;
  });
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, count]} frustumCulled={false}>
      <sphereGeometry args={[1, 6, 4]} />
      <meshBasicMaterial color={spec.color} transparent opacity={kind === "drizzle" ? 0.55 : 0.95} toneMapped={false} />
    </instancedMesh>
  );
}

function Sky() {
  const clouds = useDisposable(
    () =>
      build(
        (
          [
            [-7, 7.2, -15, 1],
            [2.5, 8.6, -18, 1.25],
            [9, 6.4, -14, 0.85],
          ] as const
        ).flatMap(([x, y, z, s]) =>
          placeParts(
            [
              ball(0.85, "#ffffff", { f: "glow" }),
              ball(0.62, "#ffffff", { at: [0.85, -0.14, 0], f: "glow" }),
              ball(0.56, "#fdfaff", { at: [-0.8, -0.18, 0], f: "glow" }),
              ball(0.5, "#ffffff", { at: [0.25, 0.42, 0], f: "glow" }),
            ],
            [x, y, z],
            [s, s * 0.8, s * 0.6],
          ),
        ),
      ),
    [],
  );
  useFrame(({ clock }) => {
    clouds.position.x = Math.sin(clock.elapsedTime * 0.04) * 3;
  });
  return <primitive object={clouds} />;
}

/** A customer who waits, waves, and jumps for joy when an order is served. */
function Townsperson({
  person,
  mood,
  at,
  scale = 0.75,
  walk,
  seed = 0,
  hat,
}: {
  person: Customer;
  mood: Mood;
  at: V3;
  scale?: number;
  walk?: { span: number; speed: number };
  seed?: number;
  hat?: boolean;
}) {
  const ref = useRef<Group>(null);
  const celebrate = useUi((s) => s.celebrate);
  const seen = useRef(celebrate);
  const party = useRef(-10);
  const rig = useMemo(() => {
    const r = makeCharacter(person, mood, true);
    if (hat) {
      const chef = build(UI_MODELS.chefhat());
      chef.position.set(0, 1.45, -0.02);
      chef.scale.setScalar(0.85);
      r.head.add(chef);
    }
    return r;
  }, [person, mood, hat]);

  useFrame(({ clock }) => {
    const t = clock.elapsedTime + seed * 1.7;
    if (seen.current !== celebrate) {
      seen.current = celebrate;
      party.current = clock.elapsedTime;
    }
    const excited = clock.elapsedTime - party.current < 2;
    const g = ref.current!;
    let x = at[0];
    let facing = Math.sin(t * 0.5) * 0.25;
    if (walk) {
      const w = t * walk.speed;
      x = at[0] + Math.sin(w) * walk.span;
      facing = Math.cos(w) > 0 ? 1.1 : -1.1;
    }
    const bounce = excited ? Math.abs(Math.sin(t * 9)) * 0.28 : walk ? Math.abs(Math.sin(t * 6)) * 0.05 : 0;
    g.position.set(x, at[1] + bounce, at[2]);
    g.rotation.y = excited ? Math.sin(t * 9) * 0.3 : facing;
    g.scale.set(scale, scale * (1 + Math.sin(t * 2.2) * 0.012), scale);
    rig.head.rotation.z = Math.sin(t * 1.3) * 0.05;
    const [left, right] = rig.arms;
    const waving = !walk && !excited && t % 9 < 1.8;
    const rest = walk ? Math.sin(t * 6) * 0.5 : 0;
    left.rotation.z = excited ? -2.5 - Math.sin(t * 12) * 0.25 : -0.3;
    right.rotation.z = excited ? 2.5 + Math.sin(t * 12) * 0.25 : waving ? 2.3 + Math.sin(t * 10) * 0.35 : 0.3;
    left.rotation.x = rest;
    right.rotation.x = -rest;
  });

  return (
    <group ref={ref}>
      <primitive object={rig.root} />
    </group>
  );
}

const CHEF: Customer = { name: "Pip", skin: "#f2c29b", hair: "#8a4a2b", shirt: "#fffaf2", style: "short", line: "" };

/** Spots where ground decorations stand; up to three never overlap. */
const SPOTS: V3[] = [
  [-3.3, 0, 2.0],
  [3.25, 0, 1.15],
  [-1.6, 0, 3.4],
  [1.7, 0, 3.4],
];

function Decorations({ models, shadows }: { models: string[]; shadows: boolean }) {
  const key = models.join();
  const group = useDisposable(() => {
    let spot = 0;
    return build(
      models.flatMap((m) => {
        const deco = DECORATIONS[m];
        return deco.overhead ? deco.parts() : placeParts(deco.parts(), SPOTS[spot++ % SPOTS.length], 0.85);
      }),
      shadows,
    );
  }, [key, shadows]);
  return <primitive object={group} />;
}

/** Keeps the restaurant framed on tall phones and wide desktops, with a gentle opening zoom. */
function CameraRig() {
  const camera = useThree((s) => s.camera) as PerspectiveCamera;
  const size = useThree((s) => s.size);
  const intro = useRef(0);
  useFrame((_, delta) => {
    intro.current = Math.min(1, intro.current + delta / 1.4);
    const aspect = size.width / size.height;
    const fov = aspect < 1.15 ? Math.min(62, 44 / Math.max(aspect, 0.62)) : 40;
    const next = fov + (1 - intro.current) ** 3 * 9;
    if (Math.abs(camera.fov - next) > 0.01) {
      camera.fov = next;
      camera.updateProjectionMatrix();
    }
  });
  return null;
}

/** Drag to look around; otherwise the camera drifts slowly from side to side. */
function Orbit() {
  const ref = useRef<React.ComponentRef<typeof OrbitControls>>(null);
  useFrame(({ clock }) => {
    if (ref.current) ref.current.autoRotateSpeed = Math.cos(clock.elapsedTime * 0.25) * 0.35;
  });
  return (
    <OrbitControls
      ref={ref}
      target={[-0.2, 1.75, -0.8]}
      enablePan={false}
      enableZoom={false}
      minAzimuthAngle={-0.45}
      maxAzimuthAngle={0.45}
      minPolarAngle={1.12}
      maxPolarAngle={1.45}
      autoRotate
      enableDamping
    />
  );
}

const onCreated = ({ gl, scene }: RootState) => applyStudio(gl, scene, 0.28);

export default function Scene() {
  const dest = destById(useGame((s) => s.current));
  const place = usePlace();
  const low = useLowQuality();
  const { seating = 0, charm = 0, kitchen = 0, pantry = 0 } = place.upgrades;
  const world = useMemo(
    () => createWorld(dest.id, { seating, charm, kitchen, pantry }, dest.colors.accent, dest.colors.trim),
    [dest, seating, charm, kitchen, pantry],
  );
  const decorations = dest.decorations.filter((d) => place.decorations.includes(d.id)).map((d) => d.model);
  const { light } = world;
  const seats: V3[] = [
    [-2.83, 0.12, 1.15],
    [2.18, 0.12, 1.4],
    [-1.13, 0.12, 2.55],
    [3.78, 0.12, 2.6],
  ];

  return (
    <Canvas
      shadows={low ? false : "percentage"}
      dpr={low ? 1 : [1, 1.75]}
      camera={{ position: [0.6, 3.7, 9], fov: 40, far: 80 }}
      onCreated={onCreated}
      aria-label={`3D view of ${dest.restaurant} in ${dest.city}`}
    >
      <color attach="background" args={[light.sky]} />
      <fog attach="fog" args={[light.sky, 17, 36]} />
      <hemisphereLight args={[light.sky, light.ground, light.hemiI]} />
      <directionalLight
        position={light.pos}
        intensity={light.sunI}
        color={light.sun}
        castShadow={!low}
        shadow-mapSize={[1536, 1536]}
        shadow-camera-left={-8}
        shadow-camera-right={8}
        shadow-camera-top={8}
        shadow-camera-bottom={-8}
        shadow-bias={-0.0004}
        shadow-normalBias={0.025}
        shadow-radius={3}
      />
      <ambientLight intensity={0.15} />
      <CameraRig />
      <Sky />
      <Static world={world} shadows={!low} />
      {world.signs.map((s) => (
        <SignBoard key={`${dest.id}-${s.text}`} sign={s} />
      ))}
      {world.water.map((w, i) => (
        <Water key={i} {...w} animate={!low} />
      ))}
      {world.movers.map((m, i) => (
        <Moving key={`${dest.id}-${i}`} mover={m} />
      ))}
      {world.steam.map((s, i) => (
        <Steam key={i} at={s} />
      ))}
      {world.ambient && <Ambient key={dest.id} kind={world.ambient} low={low} />}
      <Decorations models={decorations} shadows={!low} />

      <Townsperson person={CHEF} mood="happy" at={[-0.55, 0.08, -0.45]} scale={0.74} hat />
      {place.orders.map((order, i) => (
        <Townsperson
          key={order.id}
          person={dest.customers[order.customer]}
          mood={order.lines.every((l) => countItem(place, l) >= l.qty) ? "excited" : i % 2 ? "curious" : "happy"}
          at={seats[i]}
          scale={0.66}
          seed={i + 1}
        />
      ))}
      <Townsperson person={dest.customers[5]} mood="happy" at={[0, 0, 0.68]} scale={0.56} walk={{ span: 4.5, speed: 0.16 }} seed={9} />
      <Townsperson person={dest.customers[4]} mood="curious" at={[0, 0, -3.0]} walk={{ span: 5.5, speed: 0.12 }} seed={4} />
      <Orbit />
    </Canvas>
  );
}
