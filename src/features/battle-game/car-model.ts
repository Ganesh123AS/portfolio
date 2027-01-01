import {
  BoxGeometry,
  type BufferGeometry,
  CylinderGeometry,
  LatheGeometry,
  PlaneGeometry,
  SphereGeometry,
  Vector2,
} from "three";

import { joinShapes } from "./shapes";
import { box, paint, type Place, tube } from "./tone-shapes";

export const carWheel = { radius: 0.34, side: 0.8, away: 1.3 } as const;

const end = 2.08;
const belt = 0.93;
const sill = 0.25;
const arch = carWheel.radius + 0.08;
const sides = [-1, 1] as const;

type Line = readonly (readonly [at: number, height: number])[];

const deck: Line = [
  [-end, 0.6],
  [-2.02, 0.7],
  [-1.9, 0.765],
  [-1.6, 0.82],
  [-1, 0.9],
  [-0.8, 0.93],
  [0, 0.94],
  [1, 0.96],
  [1.6, 0.98],
  [1.92, 0.96],
  [2.03, 0.9],
  [end, 0.8],
];
const roofLine: Line = [
  [-0.98, 0.9],
  [-0.6, 1.14],
  [-0.25, 1.34],
  [-0.08, 1.4],
  [0.2, 1.435],
  [0.55, 1.44],
  [0.85, 1.41],
  [1.05, 1.34],
  [1.35, 1.17],
  [1.72, 0.95],
];

function follow(line: Line, at: number): number {
  const next = line.findIndex(([place]) => place >= at);
  const [to, high] = line[next] ?? [0, 0];
  const [from, low] = line[next - 1] ?? [to, high];
  return to === from ? high : low + ((at - from) / (to - from)) * (high - low);
}

const clampEnd = (z: number): number => Math.min(end, Math.max(-end, z));

function halfWidth(z: number): number {
  const late = Math.max(0, (Math.abs(z) - 1.25) / (end - 1.25));
  return 0.92 - 0.17 * late ** 2.4;
}

function lowerEdge(z: number): number {
  const away = Math.min(Math.abs(z - carWheel.away), Math.abs(z + carWheel.away));
  const rounded = away < arch ? carWheel.radius + Math.sqrt(arch ** 2 - away ** 2) : 0;
  return Math.max(sill + Math.max(0, Math.abs(z) - 1.8) * 0.25, rounded);
}

function bulge(y: number, top: number): number {
  const share = (y - sill) / (top - sill);
  const tuck = 0.05 * (1 - share) ** 3 + 0.05 * Math.max(0, share - 0.78) ** 0.8;
  const crease = 0.012 * Math.exp(-(((share - 0.7) / 0.07) ** 2));
  return 1 - tuck + crease;
}

const sidePoint = (side: number, at: number, y: number, out = 0): Place => {
  const z = clampEnd(at);
  return [side * (halfWidth(z) * bulge(y, follow(deck, z)) + out), y, z];
};

const cabinHalf = (y: number): number => 0.8 - 0.42 * Math.max(0, y - belt);

function sheet(
  columns: number,
  rows: number,
  place: (across: number, up: number) => Place,
): BufferGeometry {
  const plane = new PlaneGeometry(1, 1, columns, rows);
  const places = plane.getAttribute("position");
  for (let corner = 0; corner < places.count; corner += 1) {
    places.setXYZ(corner, ...place(places.getX(corner) + 0.5, places.getY(corner) + 0.5));
  }
  plane.computeVertexNormals();
  return plane.toNonIndexed();
}

const between = (from: number, to: number, share: number): number => from + (to - from) * share;

const patch = (
  side: number,
  [fromZ, toZ]: readonly [number, number],
  [low, high]: readonly [number, number],
  out = 0.006,
): BufferGeometry =>
  sheet(10, 3, (across, up) => {
    const z = between(fromZ, toZ, across);
    const top = follow(deck, clampEnd(z));
    return sidePoint(side, z, Math.min(top, between(low, high, up)), out);
  });

function createNose(at: -1 | 1): BufferGeometry {
  const z = at * end;
  return sheet(14, 8, (across, up) => {
    const y = between(lowerEdge(z), follow(deck, z), up);
    const aside = across * 2 - 1;
    const [x] = sidePoint(1, z, y);
    return [
      aside * x,
      y,
      z + at * 0.07 * (1 - aside ** 4) * Math.sin(Math.PI * (0.15 + up * 0.85)),
    ];
  });
}

const roofPanel = (from: number, to: number, lift: number): BufferGeometry =>
  sheet(18, 12, (along, across) => {
    const z = between(from, to, along);
    const y = follow(roofLine, z);
    const aside = across * 2 - 1;
    return [aside * cabinHalf(y), y + lift + 0.035 * (1 - aside ** 2), z];
  });

function createPillars(): BufferGeometry[] {
  return sides.flatMap((side) => {
    const edge = (z: number): Place => {
      const y = follow(roofLine, z);
      return [side * cabinHalf(y), y, z];
    };
    const rails = roofLine
      .slice(1)
      .map(([z], index) => tube(edge(roofLine[index]?.[0] ?? z), edge(z), 0.032));
    const posts = [0.16, 1.02].map((z) => tube([side * cabinHalf(belt), belt, z], edge(z), 0.03));
    return [...rails, ...posts];
  });
}

export function createCarBody(): BufferGeometry {
  const flank = (side: number): BufferGeometry =>
    sheet(104, 12, (along, up) => {
      const z = between(-end, end, along);
      return sidePoint(side, z, between(lowerEdge(z), follow(deck, z), up));
    });
  const lid = sheet(64, 12, (along, across) => {
    const z = between(-end, end, along);
    const y = follow(deck, z);
    const aside = across * 2 - 1;
    const rib = z < -0.9 ? 0.014 * Math.exp(-(((Math.abs(aside) - 0.5) / 0.08) ** 2)) : 0;
    return [aside * sidePoint(1, z, y)[0], y + 0.04 * (1 - aside ** 2) + rib, z];
  });
  return joinShapes([
    ...sides.map(flank),
    lid,
    createNose(-1),
    createNose(1),
    roofPanel(-0.2, 1, 0.012),
    ...createPillars(),
    ...sides.flatMap((side) => [
      new SphereGeometry(0.1, 12, 8)
        .scale(1.05, 0.72, 0.7)
        .translate(side * 0.98, 1, -0.62)
        .toNonIndexed(),
      box([0.16, 0.04, 0.06], [side * 0.86, 0.95, -0.6]),
    ]),
  ]);
}

export function createCarGloss(): BufferGeometry {
  const cabin = sides.map((side) =>
    sheet(24, 6, (along, up) => {
      const z = between(-0.98, 1.72, along);
      const y = between(0.9, follow(roofLine, z), up);
      return [side * cabinHalf(y), y, z];
    }),
  );
  return joinShapes([
    ...[...cabin, roofPanel(-0.98, 1.72, 0)].map((shape) => paint(shape, "glass")),
    ...sides.flatMap((side) => [
      paint(patch(side, [-2.07, -1.74], [0.6, 0.73], 0.008), "lampLight"),
      paint(box([0.3, 0.09, 0.04], [side * 0.53, 0.555, -2.115]), "lampLight"),
      paint(patch(side, [1.8, 2.07], [0.72, 0.87], 0.008), "tailLight"),
      paint(box([0.32, 0.09, 0.04], [side * 0.52, 0.69, 2.12]), "tailLight"),
      ...[-0.02, 0.86].map((z) =>
        paint(box([0.025, 0.03, 0.17], [side * 0.925, 0.81, z]), "chrome"),
      ),
      paint(patch(side, [-0.85, 1.6], [0.925, 0.96], 0.004), "chrome"),
    ]),
    ...[0.49, 0.54, 0.59].map((y) => paint(box([0.62, 0.014, 0.03], [0, y, -2.165]), "chrome")),
  ]);
}

export function createCarTrim(): BufferGeometry {
  const seams = [-0.74, 0.17, 1.02];
  return joinShapes([
    paint(box([1.3, 0.28, 3.8], [0, 0.48, 0]), "tyre"),
    paint(box([0.68, 0.17, 0.04], [0, 0.54, -2.145]), "tyre"),
    paint(box([1.2, 0.1, 0.06], [0, 0.36, -2.11]), "tyre"),
    paint(box([1.24, 0.13, 0.06], [0, 0.38, 2.11]), "tyre"),
    ...[-1, 1].map((at) => paint(box([0.44, 0.1, 0.02], [0, 0.44, at * 2.17]), "chrome")),
    ...sides.flatMap((side) => [
      ...seams.map((z) => paint(patch(side, [z - 0.006, z + 0.006], [0.3, 0.93], 0.004), "tyre")),
      paint(patch(side, [-0.86, 0.86], [0.25, 0.33], 0.012), "tyre"),
      paint(tube([side * 0.5, 0.27, 1.9], [side * 0.5, 0.27, 2.14], 0.035), "gunGrey"),
    ]),
  ]);
}

export function createCarWheel(): BufferGeometry {
  const { radius } = carWheel;
  const disc = (size: number, width: number): BufferGeometry =>
    new CylinderGeometry(size, size, width, 24).rotateZ(Math.PI / 2);
  const tyre = new LatheGeometry(
    [
      [0.215, -0.1],
      [0.3, -0.112],
      [0.33, -0.095],
      [radius, -0.06],
      [radius, 0.06],
      [0.33, 0.095],
      [0.3, 0.112],
      [0.215, 0.1],
    ].map(([out = 0, aside = 0]) => new Vector2(out, aside)),
    28,
  ).rotateZ(Math.PI / 2);
  const rim = new LatheGeometry(
    [
      [0.225, -0.108],
      [0.2, -0.1],
      [0.2, 0.1],
      [0.225, 0.108],
    ].map(([out = 0, aside = 0]) => new Vector2(out, aside)),
    28,
  ).rotateZ(Math.PI / 2);
  const spokes = Array.from({ length: 10 }, (_, index) => {
    const pair = Math.floor(index / 2);
    const angle = (pair / 5) * Math.PI * 2 + (index % 2 === 0 ? -0.13 : 0.13);
    return paint(new BoxGeometry(0.19, 0.2, 0.028).translate(0, 0.115, 0).rotateX(angle), "chrome");
  });
  return joinShapes([
    paint(tyre, "tyre"),
    paint(rim, "chrome"),
    paint(disc(0.15, 0.06), "gunGrey"),
    paint(disc(0.05, 0.21), "chrome"),
    ...spokes,
  ]);
}
