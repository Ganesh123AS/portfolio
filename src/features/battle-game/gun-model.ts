import {
  BoxGeometry,
  type BufferGeometry,
  Color,
  CylinderGeometry,
  Float32BufferAttribute,
} from "three";

import type { GunName } from "@/core/games/battle-guns";
import { fieldColors } from "@/shared/theme";

import { joinShapes } from "./shapes";

type Tone = "gunDark" | "gunGrey" | "gunGreen" | "timber";

interface Piece {
  readonly tone: Tone;
  readonly size: readonly [width: number, height: number, depth: number];
  readonly at: readonly [y: number, z: number];
  readonly lean?: number;
  readonly isRound?: boolean;
}

const pieces: Readonly<Record<GunName, readonly Piece[]>> = {
  m416: [
    { tone: "gunDark", size: [0.07, 0.12, 0.34], at: [0, 0] },
    { tone: "gunGrey", size: [0.075, 0.085, 0.3], at: [0.015, -0.32] },
    { tone: "gunDark", size: [0.03, 0.03, 0.3], at: [0.02, -0.6], isRound: true },
    { tone: "gunDark", size: [0.045, 0.24, 0.09], at: [-0.16, -0.08], lean: 0.25 },
    { tone: "gunDark", size: [0.045, 0.14, 0.06], at: [-0.11, 0.12], lean: -0.3 },
    { tone: "gunDark", size: [0.05, 0.12, 0.2], at: [-0.01, 0.28] },
    { tone: "gunGrey", size: [0.04, 0.12, 0.04], at: [-0.08, -0.36] },
    { tone: "gunGrey", size: [0.05, 0.07, 0.13], at: [0.1, 0], isRound: true },
  ],
  awm: [
    { tone: "gunGreen", size: [0.075, 0.12, 0.62], at: [-0.01, -0.02] },
    { tone: "gunGreen", size: [0.065, 0.16, 0.3], at: [-0.04, 0.4] },
    { tone: "gunDark", size: [0.035, 0.035, 0.75], at: [0.05, -0.68], isRound: true },
    { tone: "gunDark", size: [0.055, 0.055, 0.12], at: [0.05, -1.06], isRound: true },
    { tone: "gunDark", size: [0.05, 0.1, 0.12], at: [-0.11, -0.08] },
    { tone: "gunDark", size: [0.07, 0.07, 0.34], at: [0.14, -0.02], isRound: true },
    { tone: "gunDark", size: [0.095, 0.095, 0.1], at: [0.14, -0.2], isRound: true },
  ],
  groza: [
    { tone: "gunDark", size: [0.08, 0.15, 0.56], at: [0, 0.12] },
    { tone: "timber", size: [0.085, 0.1, 0.2], at: [-0.01, -0.22] },
    { tone: "gunGrey", size: [0.06, 0.06, 0.3], at: [0.02, -0.42], isRound: true },
    { tone: "timber", size: [0.045, 0.24, 0.1], at: [-0.17, 0.2], lean: 0.35 },
    { tone: "gunDark", size: [0.045, 0.14, 0.06], at: [-0.12, -0.06], lean: -0.25 },
    { tone: "gunDark", size: [0.03, 0.05, 0.36], at: [0.12, 0] },
  ],
  s12k: [
    { tone: "gunDark", size: [0.085, 0.14, 0.42], at: [0, 0] },
    { tone: "gunDark", size: [0.095, 0.1, 0.26], at: [0, -0.32] },
    { tone: "gunGrey", size: [0.055, 0.055, 0.4], at: [0.03, -0.58], isRound: true },
    { tone: "gunDark", size: [0.07, 0.24, 0.13], at: [-0.17, -0.1] },
    { tone: "gunDark", size: [0.045, 0.14, 0.06], at: [-0.12, 0.14], lean: -0.3 },
    { tone: "gunDark", size: [0.05, 0.13, 0.28], at: [-0.02, 0.33] },
  ],
};

const toneColor = new Color();

function createPiece({ tone, size, at, lean = 0, isRound = false }: Piece): BufferGeometry {
  const [width, height, depth] = size;
  const shape = isRound
    ? new CylinderGeometry(width / 2, width / 2, depth, 10).rotateX(Math.PI / 2)
    : new BoxGeometry(width, height, depth);
  toneColor.set(fieldColors[tone]);
  const colors = Array.from({ length: shape.getAttribute("position").count }, () => [
    ...toneColor.toArray(),
  ]).flat();
  return shape
    .setAttribute("color", new Float32BufferAttribute(colors, 3))
    .rotateX(lean)
    .translate(0, at[0], at[1]);
}

export function createGun(name: GunName): BufferGeometry {
  return joinShapes(pieces[name].map(createPiece));
}
