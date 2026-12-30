/**
 * Renders any model to a small transparent image, so menus show exactly the same 3D art
 * as the board. One offscreen renderer is shared, and each image is made once.
 */
import { Box3, DirectionalLight, HemisphereLight, OrthographicCamera, Scene, Vector3, WebGLRenderer } from "three";
import { createModel } from "./registry";
import { applyStudio } from "./studio";

const SIZE = 192;
const cache = new Map<string, string>();
const waiting = new Map<string, ((url: string) => void)[]>();
let studio: { renderer: WebGLRenderer; scene: Scene; camera: OrthographicCamera } | null = null;
let broken = false;
let scheduled = false;

function setup() {
  if (studio || broken) return studio;
  try {
    const renderer = new WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true });
    renderer.setSize(SIZE, SIZE);
    const scene = new Scene();
    applyStudio(renderer, scene);
    scene.add(new HemisphereLight("#fff8ee", "#c9a896", 1.5));
    const sun = new DirectionalLight("#fff0d8", 1.9);
    sun.position.set(-2, 5, 4);
    scene.add(sun);
    studio = { renderer, scene, camera: new OrthographicCamera() };
  } catch {
    broken = true; // no WebGL: components fall back to text
  }
  return studio;
}

function render(key: string): string {
  const s = setup();
  if (!s) return "";
  const { object, elevation, crop } = createModel(key);
  s.scene.add(object);
  const bounds = new Box3().setFromObject(object);
  const center = bounds.getCenter(new Vector3());
  const camera = s.camera;
  camera.position.set(center.x, center.y + Math.sin(elevation) * 40, center.z + Math.cos(elevation) * 40);
  camera.lookAt(center);
  camera.updateMatrixWorld();
  // Fit the frustum to the box as seen from the camera
  const view = new Box3();
  for (const x of [bounds.min.x, bounds.max.x])
    for (const y of [bounds.min.y, bounds.max.y])
      for (const z of [bounds.min.z, bounds.max.z]) view.expandByPoint(new Vector3(x, y, z).applyMatrix4(camera.matrixWorldInverse));
  const width = (view.max.x - view.min.x) * (crop ?? 1);
  const half = (Math.max(width, view.max.y - view.min.y) / 2) * 1.04;
  const cx = (view.max.x + view.min.x) / 2;
  const cy = (view.max.y + view.min.y) / 2;
  Object.assign(camera, { left: cx - half, right: cx + half, top: cy + half, bottom: cy - half, near: 0.1, far: 100 });
  camera.updateProjectionMatrix();
  s.renderer.render(s.scene, camera);
  s.scene.remove(object);
  return s.renderer.domElement.toDataURL();
}

/** Spread work across frames so a full collection page never freezes the screen. */
function pump() {
  const start = performance.now();
  for (const [key, listeners] of waiting) {
    let url = "";
    try {
      url = render(key);
    } catch (error) {
      console.error(`Could not draw ${key}`, error);
    }
    cache.set(key, url);
    waiting.delete(key);
    listeners.forEach((done) => done(url));
    if (performance.now() - start > 10) break;
  }
  scheduled = waiting.size > 0;
  if (scheduled) requestAnimationFrame(pump);
}

export const cachedThumbnail = (key: string) => cache.get(key);

export function requestThumbnail(key: string, done: (url: string) => void): () => void {
  const list = waiting.get(key) ?? [];
  list.push(done);
  waiting.set(key, list);
  if (!scheduled) {
    scheduled = true;
    requestAnimationFrame(pump);
  }
  return () => {
    const current = waiting.get(key);
    if (current) waiting.set(key, current.filter((d) => d !== done));
  };
}
