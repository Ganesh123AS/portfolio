import { DirectionalLight, HemisphereLight, type PerspectiveCamera } from "three";

import type { BattleGame } from "@/core/games/battle";
import type { SceneView } from "@/shared/game";
import { fieldColors, type ThemeColors } from "@/shared/theme";
import { createStage } from "@/shared/three/stage";

import { createEffects } from "./effects-model";
import { createField } from "./field-model";
import { createOpenings } from "./opening-model";
import { createSky } from "./sky";
import { createSquad } from "./soldier-model";
import { createVehicles } from "./vehicle-model";

const sharpest = 1.5;
const zoomEase = 0.3;
const shadowReach = 95;
const shadowStep = 18;
const runningZoom = 0.85;
const effectCount = 32;

function frameBattle(camera: PerspectiveCamera, aspect: number): void {
  camera.aspect = aspect;
  camera.fov = aspect < 1.2 ? 76 : 62;
}

function createSun(color: string): DirectionalLight {
  const sun = new DirectionalLight(color, 2.2);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.bias = -0.0008;
  sun.shadow.normalBias = 0.06;
  const { camera } = sun.shadow;
  const reach = shadowReach;
  Object.assign(camera, { left: -reach, right: reach, top: reach, bottom: -reach });
  Object.assign(camera, { near: 1, far: 330 });
  return sun;
}

export function createBattleView(
  canvas: HTMLCanvasElement,
  colors: ThemeColors,
): SceneView<BattleGame> {
  const stage = createStage(canvas, {
    sharpest,
    sky: fieldColors.sky,
    fog: { near: 50, far: 185 },
    lens: { fieldOfView: 68, farthest: 200 },
    frame: frameBattle,
  });
  const { renderer, scene, camera } = stage;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.autoUpdate = false;
  renderer.shadowMap.needsUpdate = true;
  camera.rotation.order = "YXZ";

  const sky = createSky();
  scene.background = sky;
  scene.environment = sky;
  scene.environmentIntensity = 0.55;

  const field = createField(colors);
  const squad = createSquad(colors);
  const openings = createOpenings();
  const vehicles = createVehicles();
  const effects = createEffects(colors, effectCount, effectCount);
  const sun = createSun(colors.onPanel);
  scene.add(
    new HemisphereLight(colors.onPanel, colors.plateSoft, 1.5),
    sun,
    sun.target,
    ...field.parts,
    ...squad.parts,
    ...openings.parts,
    ...vehicles.parts,
    ...effects.parts,
  );

  let zoom = 1;
  let [sunX, sunZ] = [Infinity, Infinity];
  const followSun = (x: number, z: number): void => {
    if (Math.hypot(x - sunX, z - sunZ) < shadowStep) return;
    [sunX, sunZ] = [x, z];
    sun.position.set(x + 90, 130, z + 45);
    sun.target.position.set(x, 0, z);
    renderer.shadowMap.needsUpdate = true;
  };

  return {
    draw: (game) => {
      const { player, isSprinting, isAiming, riding } = game;
      const isRunning = isSprinting && player.isMoving && !isAiming && riding === undefined;
      const wanted = isRunning ? runningZoom : game.zoom;
      if (zoom !== wanted) {
        zoom += (wanted - zoom) * zoomEase;
        if (Math.abs(wanted - zoom) < 0.01) zoom = wanted;
        camera.zoom = zoom;
        camera.updateProjectionMatrix();
      }
      camera.position.set(game.camera.x, game.camera.y, game.camera.z);
      camera.rotation.set(game.pitch, game.player.yaw, 0);
      followSun(player.x, player.z);
      field.showZone(game.zone);
      squad.draw(game);
      openings.draw(game);
      vehicles.draw(game);
      effects.draw(game);
      stage.render();
    },
    resize: stage.resize,
    lowerQuality: stage.lowerQuality,
    dispose: () => {
      sky.dispose();
      field.dispose();
      squad.dispose();
      openings.dispose();
      vehicles.dispose();
      effects.dispose();
      sun.dispose();
      stage.dispose();
    },
  };
}
