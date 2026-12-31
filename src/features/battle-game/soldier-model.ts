import {
  BoxGeometry,
  type BufferGeometry,
  CircleGeometry,
  Color,
  Euler,
  type Material,
  Matrix4,
  MeshBasicMaterial,
  MeshLambertMaterial,
  type Object3D,
  SphereGeometry,
} from "three";

import { type BattleGame, headHeight, type Soldier } from "@/core/games/battle";
import { type GunName, gunNames } from "@/core/games/battle-guns";
import { botCount } from "@/core/games/battle-levels";
import { fieldColors, type ThemeColors } from "@/shared/theme";
import { createSwarmMesh, disposeSwarms, type SwarmMesh } from "@/shared/three/swarm";

import { createGun } from "./gun-model";
import { joinShapes } from "./shapes";

const soldierCount = botCount + 1;
const hipHeight = 0.82;
const fallTime = 0.45;
const restTime = 4;
const sinkTime = 1;
const closestView = 0.95;
const saddleLift = 0.14;
const pedalReach = 0.45;
const thighLift = 0.75;

function box(
  width: number,
  height: number,
  depth: number,
  x: number,
  y: number,
  z: number,
): BufferGeometry {
  return new BoxGeometry(width, height, depth).translate(x, y, z);
}

const createBody = (): BufferGeometry =>
  joinShapes([
    box(0.5, 0.64, 0.27, 0, 1.13, 0),
    box(0.13, 0.13, 0.52, -0.17, 1.33, -0.32).rotateY(-0.18),
    box(0.13, 0.13, 0.4, 0.26, 1.33, -0.2),
  ]);

const createSkin = (): BufferGeometry =>
  joinShapes([
    new SphereGeometry(0.16, 14, 10).scale(1, 1.15, 1.05).translate(0, headHeight - 0.03, 0),
    new BoxGeometry(0.13, 0.14, 0.13).translate(0, 1.46, 0),
    new BoxGeometry(0.12, 0.11, 0.12).translate(-0.08, 1.35, -0.6),
    new BoxGeometry(0.12, 0.11, 0.12).translate(0.24, 1.35, -0.42),
  ]);

const createArmour = (): BufferGeometry =>
  joinShapes([
    box(0.55, 0.42, 0.34, 0, 1.17, 0),
    box(0.38, 0.46, 0.18, 0, 1.2, 0.25),
    new SphereGeometry(0.21, 14, 7, 0, Math.PI * 2, 0, Math.PI * 0.55).translate(0, headHeight, 0),
  ]);

const createLeg = (side: number): BufferGeometry =>
  joinShapes([
    box(0.19, 0.78, 0.22, side * 0.13, -0.39, 0),
    box(0.2, 0.12, 0.34, side * 0.13, -0.76, -0.05),
  ]);

export interface Squad {
  readonly parts: readonly Object3D[];
  readonly draw: (game: BattleGame) => void;
  readonly dispose: () => void;
}

export function createSquad(colors: ThemeColors): Squad {
  const part = (geometry: BufferGeometry, material: Material): SwarmMesh =>
    createSwarmMesh(geometry, material, soldierCount);
  const cloth = new MeshLambertMaterial({ color: colors.plateSoft });
  const trousers = new MeshLambertMaterial({ color: colors.hold });
  const body = part(createBody(), cloth);
  const skin = part(createSkin(), new MeshLambertMaterial({ color: fieldColors.skin }));
  const armour = part(createArmour(), new MeshLambertMaterial({ color: colors.onPanel }));
  const steel = new MeshLambertMaterial({ vertexColors: true });
  const guns = gunNames.map((name) => part(createGun(name).translate(0.2, 1.42, -0.48), steel));
  const gunsShown: Record<GunName, number> = { m416: 0, awm: 0, groza: 0, s12k: 0 };
  const leftLeg = part(createLeg(-1), trousers);
  const rightLeg = part(createLeg(1), trousers);
  const shade = part(
    new CircleGeometry(0.55, 18).rotateX(-Math.PI / 2),
    new MeshBasicMaterial({
      color: colors.plateInk,
      transparent: true,
      opacity: 0.35,
      depthWrite: false,
    }),
  );
  const people = [body, skin, armour, leftLeg, rightLeg, shade];
  const parts = [...people, ...guns];
  const place = new Matrix4();
  const swing = new Matrix4();
  const turn = new Euler(0, 0, 0, "YXZ");
  const ownColor = new Color(colors.panel);
  const botColor = new Color(colors.stamp);
  let shown = 0;

  const drawSoldier = (soldier: Soldier, color: Color, isCycling = false): void => {
    const { x, z, yaw, stride, isMoving, fallenFor, gun } = soldier;
    const isDown = soldier.life === 0;
    const sunk = isDown ? Math.max(0, fallenFor - restTime) / sinkTime : 0;
    if (sunk >= 1) return;
    turn.set(isDown ? (Math.min(1, fallenFor / fallTime) * Math.PI) / 2 : 0, yaw, 0);
    place
      .makeRotationFromEuler(turn)
      .setPosition(x, (isDown ? 0.16 : isCycling ? saddleLift : 0) - sunk * 0.6, z);
    body.setMatrixAt(shown, place);
    skin.setMatrixAt(shown, place);
    armour.setMatrixAt(shown, place);
    armour.setColorAt(shown, color);
    if (!isDown && !isCycling) {
      guns[gunNames.indexOf(gun)]?.setMatrixAt(gunsShown[gun], place);
      gunsShown[gun] += 1;
    }
    const lift = isCycling ? thighLift : 0;
    const swinging = isCycling ? pedalReach : isMoving ? 0.6 : 0;
    const step = Math.sin(stride) * swinging;
    swing
      .makeRotationX(lift + step)
      .setPosition(0, hipHeight, 0)
      .premultiply(place);
    leftLeg.setMatrixAt(shown, swing);
    swing
      .makeRotationX(lift - step)
      .setPosition(0, hipHeight, 0)
      .premultiply(place);
    rightLeg.setMatrixAt(shown, swing);
    place.makeTranslation(x, 0.02 - sunk, z);
    shade.setMatrixAt(shown, place);
    shown += 1;
  };

  return {
    parts,
    draw: ({ player, bots, camera, riding }) => {
      shown = 0;
      for (const name of gunNames) gunsShown[name] = 0;
      const distance = Math.hypot(camera.x - player.x, camera.y - headHeight, camera.z - player.z);
      if (distance > closestView && riding?.kind !== "car") {
        drawSoldier(player, ownColor, riding !== undefined);
      }
      for (const bot of bots) drawSoldier(bot, botColor);
      for (const mesh of people) mesh.count = shown;
      gunNames.forEach((name, index) => {
        const mesh = guns[index];
        if (mesh !== undefined) mesh.count = gunsShown[name];
      });
      for (const mesh of parts) mesh.instanceMatrix.needsUpdate = true;
      if (armour.instanceColor !== null) armour.instanceColor.needsUpdate = true;
    },
    dispose: () => {
      disposeSwarms(parts);
    },
  };
}
