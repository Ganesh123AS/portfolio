import {
  BoxGeometry,
  type BufferGeometry,
  Color,
  ConeGeometry,
  DirectionalLight,
  DynamicDrawUsage,
  Fog,
  GridHelper,
  Group,
  HemisphereLight,
  InstancedMesh,
  LatheGeometry,
  type Material,
  Mesh,
  MeshBasicMaterial,
  MeshLambertMaterial,
  MeshPhongMaterial,
  MeshStandardMaterial,
  PerspectiveCamera,
  Scene,
  TetrahedronGeometry,
  Vector2,
  WebGLRenderer,
} from "three";

import { flight, type SkyGame } from "@/core/games/sky-runner";
import type { ThemeColors } from "@/shared/theme";

import { fillInstances, placeMountains } from "./fill-instances";
import { createGrain, createRockGeometry } from "./rock-shape";

const mountainCount = 34;
const gridCell = 6;
const sharpest = 1.75;
const lowerRatios = [1, 0.75] as const;

export interface SkyView {
  readonly draw: (game: SkyGame) => void;
  readonly resize: (width: number, height: number) => void;
  readonly lowerQuality: () => void;
  readonly dispose: () => void;
}

function frameFlight(camera: PerspectiveCamera, aspect: number): void {
  camera.aspect = aspect;
  camera.fov = aspect < 1.2 ? 72 : 62;
  const spread = Math.tan((camera.fov * Math.PI) / 360) * aspect;
  const away = Math.max(8.5, (flight.halfWidth + 1) / spread);
  camera.position.set(0, 4.6 + (away - 8.5) * 0.35, away);
  camera.lookAt(0, 2.2, -12);
}

const dropOutline = [
  [0, -1],
  [0.36, -0.92],
  [0.62, -0.68],
  [0.7, -0.36],
  [0.6, -0.02],
  [0.38, 0.38],
  [0.16, 0.86],
  [0, 1.35],
] as const;

function createDropGeometry(): BufferGeometry {
  return new LatheGeometry(
    dropOutline.map(([x, y]) => new Vector2(x, y)),
    14,
  );
}

function createSwarmMesh(
  geometry: BufferGeometry,
  material: Material,
  count: number,
): InstancedMesh<BufferGeometry, Material> {
  const mesh = new InstancedMesh(geometry, material, count);
  mesh.instanceMatrix.setUsage(DynamicDrawUsage);
  mesh.frustumCulled = false;
  mesh.matrixAutoUpdate = false;
  return mesh;
}

export function createSkyView(canvas: HTMLCanvasElement, colors: ThemeColors): SkyView {
  const renderer = new WebGLRenderer({
    canvas,
    antialias: true,
    powerPreference: "high-performance",
  });
  renderer.setPixelRatio(Math.min(sharpest, window.devicePixelRatio));

  const scene = new Scene();
  scene.background = new Color(colors.paper);
  scene.fog = new Fog(colors.paper, 45, 125);
  const camera = new PerspectiveCamera(62, 1, 0.1, 150);

  const sun = new DirectionalLight(colors.onPanel, 2);
  sun.position.set(6, 12, 8);

  const grid = new GridHelper(240, 240 / gridCell, colors.plateMid, colors.line);
  grid.position.y = -1.5;

  const mountains = createSwarmMesh(
    new ConeGeometry(1, 1, 4),
    new MeshLambertMaterial({ color: colors.line, flatShading: true }),
    mountainCount,
  );
  const grain = createGrain();
  const rocks = createSwarmMesh(
    createRockGeometry(),
    new MeshStandardMaterial({
      color: colors.plateSoft,
      vertexColors: true,
      roughness: 0.92,
      bumpMap: grain,
      bumpScale: 2.2,
    }),
    flight.rockCount,
  );
  const drops = createSwarmMesh(
    createDropGeometry(),
    new MeshPhongMaterial({
      color: colors.engrave,
      emissive: colors.panel,
      emissiveIntensity: 0.55,
      specular: colors.onPanel,
      shininess: 90,
    }),
    flight.dropCount,
  );
  const bullets = createSwarmMesh(
    new BoxGeometry(0.1, 0.1, 1.5),
    new MeshBasicMaterial({ color: colors.ink }),
    flight.bulletCount,
  );
  const sparks = createSwarmMesh(
    new TetrahedronGeometry(1, 0),
    new MeshBasicMaterial({ color: colors.plateMid }),
    flight.sparkCount,
  );
  const swarms = [mountains, rocks, drops, bullets, sparks];

  const hullMaterial = new MeshLambertMaterial({ color: colors.ink, flatShading: true });
  const wingMaterial = new MeshLambertMaterial({ color: colors.panel });
  const hull = new Mesh(new ConeGeometry(0.34, 1.7, 5).rotateX(-Math.PI / 2), hullMaterial);
  const wings = new Mesh(new BoxGeometry(1.9, 0.07, 0.5).translate(0, -0.02, 0.35), wingMaterial);
  const tail = new Mesh(new BoxGeometry(0.07, 0.5, 0.36).translate(0, 0.28, 0.62), wingMaterial);
  const ship = new Group().add(hull, wings, tail);

  scene.add(new HemisphereLight(colors.onPanel, colors.panel, 2), sun, grid, ...swarms, ship);

  let quality = 0;

  return {
    draw: (game) => {
      fillInstances(rocks, game.rocks, game.distance * 0.02, 1, 2.1);
      fillInstances(drops, game.drops, 0, 0);
      fillInstances(bullets, game.bullets, 0, 0);
      fillInstances(sparks, game.sparks, game.distance * 0.1, 1);
      placeMountains(mountains, game.distance);
      grid.position.z = game.distance % gridCell;
      const leanX = game.goalX - game.shipX;
      const leanY = game.goalY - game.shipY;
      ship.position.set(game.shipX, game.shipY, 0);
      if (game.life === 0) ship.rotation.set(-0.7, 0, game.crashFor * 9);
      else ship.rotation.set(leanY * 0.12, -leanX * 0.06, -leanX * 0.16);
      hullMaterial.wireframe = game.life > 0 && game.safeFor > 0;
      renderer.render(scene, camera);
    },
    resize: (width, height) => {
      renderer.setSize(width, height, false);
      frameFlight(camera, width / Math.max(1, height));
      camera.updateProjectionMatrix();
    },
    lowerQuality: () => {
      const ratio = lowerRatios[quality];
      if (ratio === undefined) return;
      quality += 1;
      if (ratio < renderer.getPixelRatio()) renderer.setPixelRatio(ratio);
    },
    dispose: () => {
      grid.dispose();
      grain.dispose();
      for (const mesh of swarms) mesh.dispose();
      for (const { geometry, material } of [...swarms, hull, wings, tail]) {
        geometry.dispose();
        material.dispose();
      }
      renderer.dispose();
    },
  };
}
