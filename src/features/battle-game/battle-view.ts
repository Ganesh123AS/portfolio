import {
  Color,
  DirectionalLight,
  Fog,
  HemisphereLight,
  PerspectiveCamera,
  Scene,
  WebGLRenderer,
} from "three";

import type { BattleGame } from "@/core/games/battle";
import { mapSize } from "@/core/games/battle-map";
import type { ThemeColors } from "@/shared/theme";

import { createEffects } from "./effects-model";
import { createField } from "./field-model";
import { createSquad } from "./soldier-model";

const sharpest = 1.5;
const lowerRatios = [1, 0.75] as const;
const zoomEase = 0.3;
const effectCount = 32;

export interface BattleView {
  readonly draw: (game: BattleGame) => void;
  readonly resize: (width: number, height: number) => void;
  readonly lowerQuality: () => void;
  readonly dispose: () => void;
}

function createSun(color: string): DirectionalLight {
  const sun = new DirectionalLight(color, 2.2);
  sun.position.set(90, 130, 45);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.bias = -0.0008;
  sun.shadow.normalBias = 0.06;
  const { camera } = sun.shadow;
  const reach = mapSize.halfZ * 1.08;
  Object.assign(camera, { left: -reach, right: reach, top: reach, bottom: -reach });
  Object.assign(camera, { near: 1, far: 330 });
  return sun;
}

export function createBattleView(canvas: HTMLCanvasElement, colors: ThemeColors): BattleView {
  const renderer = new WebGLRenderer({
    canvas,
    antialias: true,
    powerPreference: "high-performance",
  });
  renderer.setPixelRatio(Math.min(sharpest, window.devicePixelRatio));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.autoUpdate = false;
  renderer.shadowMap.needsUpdate = true;

  const scene = new Scene();
  scene.background = new Color(colors.paper);
  scene.fog = new Fog(colors.paper, 35, 135);
  const camera = new PerspectiveCamera(68, 1, 0.1, 170);
  camera.rotation.order = "YXZ";

  const field = createField(colors);
  const squad = createSquad(colors);
  const effects = createEffects(colors, effectCount, effectCount);
  const sun = createSun(colors.onPanel);
  scene.add(
    new HemisphereLight(colors.onPanel, colors.plateSoft, 1.5),
    sun,
    ...field.parts,
    ...squad.parts,
    ...effects.parts,
  );

  let quality = 0;
  let zoom = 1;

  return {
    draw: (game) => {
      if (zoom !== game.zoom) {
        zoom += (game.zoom - zoom) * zoomEase;
        if (Math.abs(game.zoom - zoom) < 0.01) zoom = game.zoom;
        camera.zoom = zoom;
        camera.updateProjectionMatrix();
      }
      camera.position.set(game.camera.x, game.camera.y, game.camera.z);
      camera.rotation.set(game.pitch, game.player.yaw, 0);
      field.showZone(game.zone);
      field.openRoof(game.player.x, game.player.z);
      squad.draw(game);
      effects.draw(game);
      renderer.render(scene, camera);
    },
    resize: (width, height) => {
      renderer.setSize(width, height, false);
      camera.aspect = width / Math.max(1, height);
      camera.fov = camera.aspect < 1.2 ? 76 : 62;
      camera.updateProjectionMatrix();
    },
    lowerQuality: () => {
      const ratio = lowerRatios[quality];
      if (ratio === undefined) return;
      quality += 1;
      if (ratio < renderer.getPixelRatio()) renderer.setPixelRatio(ratio);
    },
    dispose: () => {
      field.dispose();
      squad.dispose();
      effects.dispose();
      sun.dispose();
      renderer.dispose();
    },
  };
}
