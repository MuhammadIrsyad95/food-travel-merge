/** Shared rendering look: soft studio reflections and colour-faithful tone mapping. */
import { NeutralToneMapping, PMREMGenerator, type Scene, type Texture, type WebGLRenderer } from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

const environments = new WeakMap<WebGLRenderer, Texture>();

export function applyStudio(renderer: WebGLRenderer, scene: Scene, intensity = 0.34) {
  renderer.toneMapping = NeutralToneMapping;
  let env = environments.get(renderer);
  if (!env) {
    const pmrem = new PMREMGenerator(renderer);
    env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();
    environments.set(renderer, env);
  }
  scene.environment = env;
  scene.environmentIntensity = intensity;
}
