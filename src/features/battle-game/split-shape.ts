import { BufferAttribute, BufferGeometry } from "three";

const cell = 90;

export const findCell = (x: number, z: number): string =>
  `${Math.floor(x / cell)}:${Math.floor(z / cell)}`;

function pickCorners(shape: BufferGeometry, corners: readonly number[]): BufferGeometry {
  const places = new Map<number, number>();
  const index = corners.map((corner) => {
    const place = places.get(corner) ?? places.size;
    places.set(corner, place);
    return place;
  });
  const piece = new BufferGeometry();
  for (const [name, source] of Object.entries(shape.attributes)) {
    const { itemSize } = source;
    const values = new Float32Array(places.size * itemSize);
    for (const [from, to] of places) {
      for (let part = 0; part < itemSize; part += 1) {
        values[to * itemSize + part] = source.getComponent(from, part);
      }
    }
    piece.setAttribute(name, new BufferAttribute(values, itemSize));
  }
  return piece.setIndex(index);
}

export function splitShape(shape: BufferGeometry): readonly BufferGeometry[] {
  const places = shape.getAttribute("position");
  const { index } = shape;
  const count = index?.count ?? places.count;
  const cornerAt = (place: number): number => index?.getX(place) ?? place;
  const cells = new Map<string, number[]>();
  for (let place = 0; place < count; place += 3) {
    const first = cornerAt(place);
    const name = findCell(places.getX(first), places.getZ(first));
    const corners = cells.get(name) ?? [];
    corners.push(first, cornerAt(place + 1), cornerAt(place + 2));
    cells.set(name, corners);
  }
  const pieces = [...cells.values()].map((corners) => pickCorners(shape, corners));
  shape.dispose();
  return pieces;
}
