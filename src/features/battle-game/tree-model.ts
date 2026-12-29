import {
  BufferAttribute,
  type BufferGeometry,
  ConeGeometry,
  CylinderGeometry,
  IcosahedronGeometry,
} from "three";

import { hash, readNoise } from "@/shared/three/noise";

import { joinShapes } from "./shapes";

const lumps = [
  [0, 4.5, 0, 1.75],
  [1.25, 3.8, 0.35, 1.25],
  [-1.15, 3.9, 0.5, 1.3],
  [0.2, 3.7, -1.25, 1.2],
  [-0.35, 3.75, 1.3, 1.05],
  [0.45, 5.6, -0.25, 1.15],
] as const;

const branches = [
  [0.5, 0.9],
  [2.7, 0.8],
  [4.6, 0.85],
] as const;

function shadeByHeight(shape: BufferGeometry, low: number, high: number): BufferGeometry {
  const places = shape.getAttribute("position");
  const shades = new Float32Array(places.count * 3);
  for (let index = 0; index < places.count; index += 1) {
    const share = Math.min(1, Math.max(0, (places.getY(index) - low) / (high - low)));
    shades.fill(0.5 + share * 0.5, index * 3, index * 3 + 3);
  }
  return shape.setAttribute("color", new BufferAttribute(shades, 3));
}

function createLump(x: number, y: number, z: number, radius: number): BufferGeometry {
  const lump = new IcosahedronGeometry(1, 3);
  const places = lump.getAttribute("position");
  for (let index = 0; index < places.count; index += 1) {
    const [atX, atY, atZ] = [places.getX(index), places.getY(index), places.getZ(index)];
    const bump =
      readNoise(atX * 2.4 + 9 + x, atY * 2.4 + 9, atZ * 2.4 + 9 + z) * 0.42 +
      readNoise(atX * 6 + 20, atY * 6 + 20 + y, atZ * 6 + 20) * 0.26;
    const reach = radius * (0.74 + bump);
    places.setXYZ(index, atX * reach + x, atY * reach * 0.85 + y, atZ * reach + z);
  }
  lump.computeVertexNormals();
  return lump;
}

export function createLeaves(): BufferGeometry {
  return shadeByHeight(
    joinShapes(lumps.map(([x, y, z, radius]) => createLump(x, y, z, radius))),
    2.4,
    6,
  );
}

export function createTrunk(): BufferGeometry {
  return joinShapes([
    new CylinderGeometry(0.26, 0.44, 3.6, 9).translate(0, 1.8, 0),
    new CylinderGeometry(0.44, 0.62, 0.3, 9).translate(0, 0.15, 0),
    ...branches.map(([angle, lean]) =>
      new CylinderGeometry(0.07, 0.14, 1.7, 6)
        .translate(0, 0.85, 0)
        .rotateZ(lean)
        .rotateY(angle)
        .translate(0, 2.6, 0),
    ),
  ]);
}

export function createNeedles(): BufferGeometry {
  const layers = Array.from({ length: 6 }, (_, layer) => {
    const radius = 2.1 - layer * 0.31;
    const cone = new ConeGeometry(radius, 1.75, 18, 1);
    const places = cone.getAttribute("position");
    for (let index = 0; index < places.count; index += 1) {
      const away = Math.hypot(places.getX(index), places.getZ(index));
      if (away < radius * 0.5) continue;
      const corner = Math.round(
        (Math.atan2(places.getZ(index), places.getX(index)) / Math.PI) * 9 + 9,
      );
      const share = 0.72 + hash(corner % 18, layer, 3) * 0.4;
      places.setXYZ(
        index,
        places.getX(index) * share,
        places.getY(index) - (1 - share) * 0.5,
        places.getZ(index) * share,
      );
    }
    cone.computeVertexNormals();
    return cone.rotateY(layer * 0.7).translate(0, 2.5 + layer * 0.92, 0);
  });
  return shadeByHeight(joinShapes(layers), 1.6, 7.4);
}

export function createPineTrunk(): BufferGeometry {
  return new CylinderGeometry(0.16, 0.42, 5, 9).translate(0, 2.5, 0);
}
