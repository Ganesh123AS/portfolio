import { Color, Matrix4, MeshLambertMaterial, MeshStandardMaterial, type Object3D } from "three";

import type { BattleGame } from "@/core/games/battle";
import {
  hitsToBreak,
  isBroken,
  type Opening,
  openings,
  type Pane,
} from "@/core/games/battle-openings";
import { fieldColors } from "@/shared/theme";
import { createSwarmMesh, disposeSwarms, type SwarmMesh } from "@/shared/three/swarm";

import { tint } from "./house-model";
import { createBox, joinShapes } from "./shapes";

const doorAngle = Math.PI * 0.52;

export interface Openings {
  readonly parts: readonly Object3D[];
  readonly draw: (game: BattleGame) => void;
  readonly dispose: () => void;
}

export function createOpenings(): Openings {
  const doors = openings.filter(({ opens }) => opens === "door");
  const windows = openings.filter(({ opens }) => opens === "window");
  const wood = new Color(fieldColors.timber);
  const trim = new Color(fieldColors.crate);
  const metal = new Color(fieldColors.chrome);
  const leaf = createSwarmMesh(
    joinShapes([
      tint(createBox(2.76, 2.18, 0.1).translate(1.38, 1.1, 0), wood),
      ...[0.55, 1.6].map((y) => tint(createBox(2.2, 0.7, 0.13).translate(1.38, y, 0), trim)),
      tint(createBox(0.1, 0.1, 0.24).translate(2.45, 1.08, 0), metal),
    ]),
    new MeshLambertMaterial({ vertexColors: true }),
    doors.length,
  );
  const glass = createSwarmMesh(
    createBox(0.05, 1.15, 3.4),
    new MeshStandardMaterial({
      transparent: true,
      opacity: 0.6,
      depthWrite: false,
      roughness: 0.06,
      metalness: 0.7,
    }),
    windows.length,
  );
  const parts = [leaf, glass];
  const place = new Matrix4();
  const narrow = new Matrix4().makeScale(1, 1, 2.8 / 3.4);
  const nothing = new Matrix4().makeScale(0, 0, 0);
  const whole = new Color(fieldColors.pane);
  const cracked = new Color(fieldColors.marks);
  const plain = new Color("white");
  const damaged = new Color("gray");

  const spots = openings.map((opening) =>
    (opening.opens === "door" ? doors : windows).indexOf(opening),
  );
  const shown = openings.map(() => -1);

  const drawDoor = ({ x, z, halfWidth, side }: Opening, index: number, pane: Pane): void => {
    place.makeRotationY(side * pane.swing * doorAngle).setPosition(x - halfWidth, 0, z);
    leaf.setMatrixAt(index, isBroken(pane) ? nothing : place);
    leaf.setColorAt(index, pane.hits > 0 ? damaged : plain);
  };
  const drawWindow = (opening: Opening, index: number, pane: Pane): void => {
    const { x, z, bottom, top, halfWidth, halfDepth } = opening;
    if (halfWidth > halfDepth) place.makeRotationY(Math.PI / 2).multiply(narrow);
    else place.identity();
    place.setPosition(x, (bottom + top) / 2, z);
    glass.setMatrixAt(index, isBroken(pane) ? nothing : place);
    glass.setColorAt(index, pane.hits > 0 ? cracked : whole);
  };
  const refresh = (mesh: SwarmMesh): void => {
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor !== null) mesh.instanceColor.needsUpdate = true;
  };

  return {
    parts,
    draw: ({ panes }) => {
      openings.forEach((opening, index) => {
        const pane = panes[index];
        const spot = spots[index];
        if (pane === undefined || spot === undefined) return;
        const state = Math.min(pane.hits, hitsToBreak) * 2 + pane.swing;
        if (shown[index] === state) return;
        shown[index] = state;
        const isDoor = opening.opens === "door";
        (isDoor ? drawDoor : drawWindow)(opening, spot, pane);
        refresh(isDoor ? leaf : glass);
      });
    },
    dispose: () => {
      disposeSwarms(parts);
    },
  };
}
