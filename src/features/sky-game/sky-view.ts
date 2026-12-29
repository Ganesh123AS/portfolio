import {
  BoxGeometry,
  type BufferGeometry,
  ConeGeometry,
  DirectionalLight,
  GridHelper,
  HemisphereLight,
  LatheGeometry,
  MeshBasicMaterial,
  MeshLambertMaterial,
  MeshPhongMaterial,
  MeshStandardMaterial,
  type PerspectiveCamera,
  TetrahedronGeometry,
  Vector2,
} from "three";

import { flight, type SkyGame } from "@/core/games/sky-runner";
import type { SceneView } from "@/shared/game";
import type { ThemeColors } from "@/shared/theme";
import { createStage } from "@/shared/three/stage";
import { createSwarmMesh, disposeSwarms } from "@/shared/three/swarm";

import { fillInstances, placeMountains } from "./fill-instances";
import { createPlane } from "./plane-model";
import { readBulletColor } from "./bullet-color";
import { createCracks, createGrain, createRockGeometry } from "./rock-shape";

const mountainCount = 34;
const gridCell = 6;
const sharpest = 1.75;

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

export function createSkyView(canvas: HTMLCanvasElement, colors: ThemeColors): SceneView<SkyGame> {
  const stage = createStage(canvas, {
    sharpest,
    sky: colors.paper,
    fog: { near: 45, far: 125 },
    lens: { fieldOfView: 62, farthest: 150 },
    frame: frameFlight,
  });
  const { scene } = stage;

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
  const cracks = createCracks();
  const rockShape = createRockGeometry();
  const rocks = createSwarmMesh(
    rockShape,
    new MeshStandardMaterial({
      color: colors.plateSoft,
      vertexColors: true,
      roughness: 0.92,
      bumpMap: grain,
      bumpScale: 2.2,
    }),
    flight.rockCount,
  );
  const blackRocks = createSwarmMesh(
    rockShape,
    new MeshStandardMaterial({
      color: colors.coal,
      roughness: 0.42,
      bumpMap: grain,
      bumpScale: 2.6,
      emissive: colors.stamp,
      emissiveMap: cracks,
    }),
    flight.blackRockCount,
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
  const bulletMaterial = new MeshBasicMaterial();
  const bullets = createSwarmMesh(
    new BoxGeometry(0.12, 0.12, 1.3),
    bulletMaterial,
    flight.bulletCount,
  );
  const sparks = createSwarmMesh(
    new TetrahedronGeometry(1, 0),
    new MeshBasicMaterial({ color: colors.plateMid }),
    flight.sparkCount,
  );
  const swarms = [mountains, rocks, blackRocks, drops, bullets, sparks];

  const plane = createPlane(colors);
  const ship = plane.group;
  let shownPower = -1;

  scene.add(new HemisphereLight(colors.onPanel, colors.panel, 2), sun, grid, ...swarms, ship);

  return {
    draw: (game) => {
      fillInstances(rocks, game.rocks, game.distance * 0.02, 1, 2.1);
      fillInstances(blackRocks, game.blackRocks, game.distance * 0.03, 1, 2.1);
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
      if (game.power !== shownPower) {
        shownPower = game.power;
        plane.upgrade(shownPower);
        bulletMaterial.color.set(colors[readBulletColor(shownPower)]);
      }
      plane.animate(shownPower, game.distance, game.life > 0 && game.safeFor > 0);
      ship.scale.setScalar(1 + Math.sin(game.upgradeFor * 5.2) * 0.35);
      stage.render();
    },
    resize: stage.resize,
    lowerQuality: stage.lowerQuality,
    dispose: () => {
      grid.dispose();
      grain.dispose();
      cracks.dispose();
      disposeSwarms(swarms);
      plane.dispose();
      stage.dispose();
    },
  };
}
