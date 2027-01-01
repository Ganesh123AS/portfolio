import {
  BoxGeometry,
  type BufferGeometry,
  Color,
  type InstancedMesh,
  type Material,
  MeshBasicMaterial,
  MeshLambertMaterial,
  Object3D,
  OctahedronGeometry,
} from "three";
import { type BattleGame, puffTime, tracerTime } from "@/core/games/battle";
import { placeSupplies } from "@/core/games/battle-bag";
import { gunNames } from "@/core/games/battle-guns";
import { botCount } from "@/core/games/battle-levels";
import { houses } from "@/core/games/battle-map";
import { fieldColors, type ThemeColors } from "@/shared/theme";
import { createSwarmMesh, disposeSwarms, type SwarmMesh } from "@/shared/three/swarm";

import { createGun } from "./gun-model";
import { createSupplyShape, supplyKinds } from "./supply-model";
import { createBox, joinShapes } from "./shapes";

function createCross(): BufferGeometry {
  return joinShapes([
    new BoxGeometry(0.5, 0.17, 0.17).translate(0, 0.78, 0),
    new BoxGeometry(0.17, 0.5, 0.17).translate(0, 0.78, 0),
  ]);
}

const createAmmoBox = (): BufferGeometry =>
  joinShapes([
    createBox(0.62, 0.34, 0.36, 1).translate(0, 0.17, 0),
    createBox(0.66, 0.06, 0.4, 1).translate(0, 0.36, 0),
  ]);

export interface Effects {
  readonly parts: readonly Object3D[];
  readonly draw: (game: BattleGame) => void;
  readonly dispose: () => void;
}

export function createEffects(
  colors: ThemeColors,
  tracerCount: number,
  puffCount: number,
): Effects {
  const swarm = (geometry: BufferGeometry, material: Material, count: number): SwarmMesh => {
    const mesh = createSwarmMesh(geometry, material, count);
    mesh.count = 0;
    return mesh;
  };
  const tracers = swarm(new BoxGeometry(0.035, 0.035, 1), new MeshBasicMaterial(), tracerCount);
  const puffs = swarm(
    new OctahedronGeometry(0.16),
    new MeshBasicMaterial({ color: colors.engrave }),
    puffCount,
  );
  const crosses = swarm(createCross(), new MeshBasicMaterial({ color: colors.onPanel }), botCount);
  const ammoBoxes = swarm(
    createAmmoBox(),
    new MeshLambertMaterial({ color: fieldColors.pine }),
    botCount + houses.length,
  );
  const steel = new MeshLambertMaterial({ vertexColors: true });
  const guns = gunNames.map((name) => swarm(createGun(name), steel, botCount + houses.length));
  const paint = new MeshLambertMaterial({ vertexColors: true });
  const supplyCount = placeSupplies().length;
  const supplies = supplyKinds.map((kind) => swarm(createSupplyShape(kind), paint, supplyCount));
  const parts = [tracers, puffs, crosses, ammoBoxes, ...guns, ...supplies];
  const pen = new Object3D();
  const ownColor = new Color(colors.engrave);
  const botColor = new Color(colors.stamp);
  let turn = 0;

  const put = (mesh: InstancedMesh, index: number): void => {
    pen.updateMatrix();
    mesh.setMatrixAt(index, pen.matrix);
  };
  const show = (mesh: InstancedMesh, count: number): void => {
    if (count > 0) mesh.instanceMatrix.needsUpdate = true;
    mesh.count = count;
  };

  const drawTracers = (game: BattleGame): void => {
    let shown = 0;
    for (const { from, to, left, isFromBot } of game.tracers) {
      if (left === 0) continue;
      const thin = left / tracerTime;
      pen.position.set((from.x + to.x) / 2, (from.y + to.y) / 2, (from.z + to.z) / 2);
      pen.lookAt(to.x, to.y, to.z);
      pen.scale.set(thin, thin, Math.hypot(to.x - from.x, to.y - from.y, to.z - from.z));
      put(tracers, shown);
      tracers.setColorAt(shown, isFromBot ? botColor : ownColor);
      shown += 1;
    }
    show(tracers, shown);
    if (shown > 0 && tracers.instanceColor !== null) tracers.instanceColor.needsUpdate = true;
  };

  const drawPuffs = (game: BattleGame): void => {
    let shown = 0;
    for (const { x, y, z, left } of game.puffs) {
      if (left === 0) continue;
      pen.position.set(x, y, z);
      pen.rotation.set(left * 9, left * 7, 0);
      pen.scale.setScalar(left / puffTime);
      put(puffs, shown);
      shown += 1;
    }
    show(puffs, shown);
  };

  const drawLoot = (game: BattleGame): void => {
    let boxes = 0;
    let healing = 0;
    turn += 0.03;
    pen.scale.setScalar(1);
    for (const { x, y, z, life, isThere } of game.loot) {
      if (!isThere) continue;
      pen.position.set(x, y + 0.05, z);
      pen.rotation.set(0, x, 0);
      put(ammoBoxes, boxes);
      boxes += 1;
      if (life === 0) continue;
      pen.position.y = y + Math.sin(turn + healing) * 0.06;
      pen.rotation.y = turn;
      put(crosses, healing);
      healing += 1;
    }
    show(ammoBoxes, boxes);
    show(crosses, healing);
  };

  const drawGuns = (game: BattleGame): void => {
    guns.forEach((mesh, index) => {
      let shown = 0;
      for (const { x, y, z, gun, isThere } of game.groundGuns) {
        if (!isThere || gun.name !== gunNames[index]) continue;
        pen.position.set(x, y + 0.42 + Math.sin(turn + x) * 0.05, z);
        pen.rotation.set(0, turn * 0.6, 0);
        put(mesh, shown);
        shown += 1;
      }
      show(mesh, shown);
    });
  };

  const drawSupplies = (game: BattleGame): void => {
    supplies.forEach((mesh, index) => {
      let shown = 0;
      for (const { kind, x, y, z, isThere } of game.supplies) {
        if (!isThere || kind !== supplyKinds[index]) continue;
        pen.position.set(x, y + 0.08, z);
        pen.rotation.set(0, turn * 0.6, 0);
        put(mesh, shown);
        shown += 1;
      }
      show(mesh, shown);
    });
  };

  return {
    parts,
    draw: (game) => {
      drawTracers(game);
      drawPuffs(game);
      drawLoot(game);
      drawGuns(game);
      drawSupplies(game);
    },
    dispose: () => {
      disposeSwarms(parts);
    },
  };
}
