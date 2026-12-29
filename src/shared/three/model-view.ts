import {
  ACESFilmicToneMapping,
  BufferGeometry,
  DirectionalLight,
  type Group,
  HemisphereLight,
  Material,
  Mesh,
  PerspectiveCamera,
  PointLight,
  Scene,
  Texture,
  WebGLRenderer,
} from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";

import { themes } from "@/shared/theme";

import type { ModelSettings } from "./model-settings";

const sharpest = 1.5;
const turningFrame = 30;
const texturesPerFrame = 3;

export interface ModelView {
  readonly load: () => Promise<void>;
  readonly setActive: (isActive: boolean) => void;
  readonly resize: (width: number, height: number) => void;
  readonly dispose: () => void;
}

const nextFrame = (): Promise<void> =>
  new Promise((resolve) => {
    requestAnimationFrame(() => {
      resolve();
    });
  });

const isMaterial = (value: unknown): value is Material => value instanceof Material;

function listMaterials(model: Group): ReadonlySet<Material> {
  const materials = new Set<Material>();
  model.traverse((part) => {
    if (!(part instanceof Mesh)) return;
    const own: unknown = part.material;
    for (const material of [own].flat()) if (isMaterial(material)) materials.add(material);
  });
  return materials;
}

const isTexture = (value: unknown): value is Texture => value instanceof Texture;

function listTextures(materials: ReadonlySet<Material>): ReadonlySet<Texture> {
  const textures = new Set<Texture>();
  for (const material of materials) {
    for (const value of Object.values(material)) if (isTexture(value)) textures.add(value);
  }
  return textures;
}

function addLights(scene: Scene, settings: ModelSettings): void {
  const sky = new HemisphereLight(themes.light.surface, settings.groundLight, settings.skyStrength);
  const sun = new DirectionalLight(themes.light.surface, settings.sunStrength);
  sun.position.set(...settings.sun);
  scene.add(sky, sun);
  if (settings.centreStrength > 0) {
    scene.add(new PointLight(themes.light.surface, settings.centreStrength, 0, 0));
  }
}

export function createModelView(canvas: HTMLCanvasElement, settings: ModelSettings): ModelView {
  const renderer = new WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
    powerPreference: "low-power",
  });
  renderer.setPixelRatio(Math.min(sharpest, window.devicePixelRatio));
  renderer.toneMapping = ACESFilmicToneMapping;
  const scene = new Scene();
  const camera = new PerspectiveCamera(settings.fieldOfView, 1, 0.1, 200);
  camera.position.set(...settings.camera);
  addLights(scene, settings);

  const controls = new OrbitControls(camera, canvas);
  Object.assign(controls, {
    enableZoom: false,
    enablePan: false,
    minPolarAngle: settings.lowestAngle,
    maxPolarAngle: settings.highestAngle,
    autoRotate: settings.turnSpeed > 0,
    autoRotateSpeed: settings.turnSpeed,
  });
  controls.update();

  let model: Group | undefined;
  let isActive = false;
  let isGone = false;
  let waiting = 0;
  let last = 0;

  const draw = (now: number): void => {
    waiting = 0;
    if (!isActive || model === undefined) return;
    if (settings.turnSpeed > 0) {
      ask();
      if (now - last < turningFrame) return;
      controls.update(Math.min(0.1, (now - last) / 1000));
    }
    last = now;
    renderer.render(scene, camera);
  };
  const ask = (): void => {
    if (waiting === 0) waiting = requestAnimationFrame(draw);
  };
  controls.addEventListener("change", ask);

  const release = (group: Group): void => {
    const materials = listMaterials(group);
    for (const texture of listTextures(materials)) texture.dispose();
    for (const material of materials) material.dispose();
    group.traverse((part) => {
      const shape: unknown = part instanceof Mesh ? part.geometry : undefined;
      if (shape instanceof BufferGeometry) shape.dispose();
    });
  };

  return {
    load: async () => {
      const { scene: group } = await new GLTFLoader()
        .setMeshoptDecoder(MeshoptDecoder)
        .loadAsync(settings.file);
      group.scale.setScalar(settings.scale);
      group.position.set(...settings.position);
      group.rotation.set(...settings.rotation);
      let uploaded = 0;
      for (const texture of listTextures(listMaterials(group))) {
        if (isGone) break;
        renderer.initTexture(texture);
        uploaded += 1;
        if (uploaded % texturesPerFrame === 0) await nextFrame();
      }
      if (!isGone) await renderer.compileAsync(group, camera, scene);
      if (isGone) {
        release(group);
        return;
      }
      model = group;
      scene.add(group);
      renderer.render(scene, camera);
      ask();
    },
    setActive: (next) => {
      isActive = next;
      if (next) ask();
    },
    resize: (width, height) => {
      renderer.setSize(width, height, false);
      camera.aspect = width / Math.max(1, height);
      camera.updateProjectionMatrix();
      ask();
    },
    dispose: () => {
      isGone = true;
      cancelAnimationFrame(waiting);
      controls.dispose();
      if (model !== undefined) release(model);
      renderer.dispose();
    },
  };
}
