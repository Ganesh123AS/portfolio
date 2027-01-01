import { Color, Matrix4, MeshLambertMaterial, type Object3D } from "three";

import type { BattleGame } from "@/core/games/battle";
import { isBroken, type Opening, openings } from "@/core/games/battle-openings";
import { fieldColors } from "@/shared/theme";
import { createSwarmMesh, disposeSwarms } from "@/shared/three/swarm";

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
    new MeshLambertMaterial({ transparent: true, opacity: 0.55, depthWrite: false }),
    windows.length,
  );
  const parts = [leaf, glass];
  const place = new Matrix4();
  const narrow = new Matrix4().makeScale(1, 1, 2.8 / 3.4);
  const whole = new Color(fieldColors.sky);
  const cracked = new Color(fieldColors.marks);
  const plain = new Color("white");
  const damaged = new Color("gray");

  const drawList = (
    { panes }: BattleGame,
    list: readonly Opening[],
    draw: (opening: Opening, index: number, hits: number, swing: number) => void,
  ): void => {
    list.forEach((opening, index) => {
      const pane = panes[openings.indexOf(opening)];
      if (pane === undefined) return;
      draw(opening, index, pane.hits, pane.swing);
      if (isBroken(pane)) {
        const mesh = opening.opens === "door" ? leaf : glass;
        mesh.setMatrixAt(index, place.makeScale(0, 0, 0));
      }
    });
  };

  return {
    parts,
    draw: (game) => {
      drawList(game, doors, ({ x, z, halfWidth, side }, index, hits, swing) => {
        place.makeRotationY(side * swing * doorAngle).setPosition(x - halfWidth, 0, z);
        leaf.setMatrixAt(index, place);
        leaf.setColorAt(index, hits > 0 ? damaged : plain);
      });
      drawList(game, windows, ({ x, z, bottom, top, halfWidth, halfDepth }, index, hits) => {
        if (halfWidth > halfDepth) place.makeRotationY(Math.PI / 2).multiply(narrow);
        else place.identity();
        glass.setMatrixAt(index, place.setPosition(x, (bottom + top) / 2, z));
        glass.setColorAt(index, hits > 0 ? cracked : whole);
      });
      for (const mesh of parts) {
        mesh.count = mesh === leaf ? doors.length : windows.length;
        mesh.instanceMatrix.needsUpdate = true;
        if (mesh.instanceColor !== null) mesh.instanceColor.needsUpdate = true;
      }
    },
    dispose: () => {
      disposeSwarms(parts);
    },
  };
}
