import { type BufferGeometry, Color, CylinderGeometry } from "three";

import type { SupplyKind } from "@/core/games/battle";
import { fieldColors } from "@/shared/theme";

import { tint } from "./house-model";
import { createBox, joinShapes } from "./shapes";

export const supplyKinds: readonly SupplyKind[] = ["bag", "medkit", "drink"];

const shapes: Readonly<Record<SupplyKind, () => readonly BufferGeometry[]>> = {
  bag: () => [
    tint(createBox(0.5, 0.6, 0.28).translate(0, 0.3, 0), new Color(fieldColors.gunGreen)),
    tint(createBox(0.36, 0.24, 0.1).translate(0, 0.2, 0.19), new Color(fieldColors.timber)),
    tint(createBox(0.24, 0.1, 0.06).translate(0, 0.65, 0), new Color(fieldColors.gunDark)),
  ],
  medkit: () => [
    tint(createBox(0.5, 0.34, 0.22).translate(0, 0.17, 0), new Color(fieldColors.marks)),
    ...[-0.12, 0.12].flatMap((z) => [
      tint(createBox(0.24, 0.08, 0.02).translate(0, 0.17, z), new Color(fieldColors.tailLight)),
      tint(createBox(0.08, 0.24, 0.02).translate(0, 0.17, z), new Color(fieldColors.tailLight)),
    ]),
  ],
  drink: () => [
    tint(
      new CylinderGeometry(0.11, 0.11, 0.34, 12).translate(0, 0.17, 0),
      new Color(fieldColors.lampLight),
    ),
    tint(
      new CylinderGeometry(0.09, 0.09, 0.04, 12).translate(0, 0.36, 0),
      new Color(fieldColors.chrome),
    ),
  ],
};

export const createSupplyShape = (kind: SupplyKind): BufferGeometry => joinShapes(shapes[kind]());
