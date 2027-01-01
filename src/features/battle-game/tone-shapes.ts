import {
  BoxGeometry,
  type BufferGeometry,
  Color,
  CylinderGeometry,
  Float32BufferAttribute,
  Quaternion,
  Vector3,
} from "three";

import { fieldColors } from "@/shared/theme";

export type Tone = "tyre" | "glass" | "chrome" | "lampLight" | "tailLight" | "gunGrey" | "gunDark";
export type Place = readonly [x: number, y: number, z: number];

const toneColor = new Color();
const up = new Vector3(0, 1, 0);

export function paint(shape: BufferGeometry, tone: Tone): BufferGeometry {
  toneColor.set(fieldColors[tone]);
  const flat = shape.index === null ? shape : shape.toNonIndexed();
  const colors = Array.from({ length: flat.getAttribute("position").count }, () =>
    toneColor.toArray(),
  ).flat();
  return flat.setAttribute("color", new Float32BufferAttribute(colors, 3));
}

export const box = (size: Place, [x, y, z]: Place): BufferGeometry =>
  new BoxGeometry(...size).translate(x, y, z).toNonIndexed();

export function tube(from: Place, to: Place, radius: number): BufferGeometry {
  const start = new Vector3(...from);
  const way = new Vector3(...to).sub(start);
  const turn = new Quaternion().setFromUnitVectors(up, way.clone().normalize());
  return new CylinderGeometry(radius, radius, way.length(), 8)
    .applyQuaternion(turn)
    .translate(...start.addScaledVector(way, 0.5).toArray())
    .toNonIndexed();
}
