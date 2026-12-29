import { BoxGeometry, type BufferGeometry } from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

const cornersPerSide = 4;

export function joinShapes(pieces: readonly BufferGeometry[]): BufferGeometry {
  const whole = mergeGeometries([...pieces]);
  for (const piece of pieces) piece.dispose();
  return whole;
}

export function createBox(width: number, height: number, depth: number, tile = 2): BoxGeometry {
  const box = new BoxGeometry(width, height, depth);
  const places = box.getAttribute("uv");
  const sides = [
    [depth, height],
    [depth, height],
    [width, depth],
    [width, depth],
    [width, height],
    [width, height],
  ] as const;
  sides.forEach(([across, up], side) => {
    for (let corner = 0; corner < cornersPerSide; corner += 1) {
      const index = side * cornersPerSide + corner;
      places.setXY(index, (places.getX(index) * across) / tile, (places.getY(index) * up) / tile);
    }
  });
  return box;
}
