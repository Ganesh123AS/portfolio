import { BoxGeometry, type BufferGeometry, CylinderGeometry, PlaneGeometry } from "three";

import { battleMap, mapSize } from "@/core/games/battle-map";
import { pavementHalf, type Road, roadHalf, roads } from "@/core/games/battle-roads";

import { joinShapes } from "./shapes";

const tile = 4;
const heights = { pavement: 0.02, asphalt: 0.035, marks: 0.05 } as const;
const dash = { length: 2.4, every: 6, width: 0.16 } as const;
const stripe = { count: 6, length: 2, width: 0.5, away: 1.7 } as const;

function layFlat(
  { along, at }: Road,
  place: number,
  aside: number,
  length: number,
  width: number,
  height: number,
): BufferGeometry {
  const isAcross = along === "x";
  const [x, z] = isAcross ? [place, at + aside] : [at + aside, place];
  const [wide, deep] = isAcross ? [length, width] : [width, length];
  const plane = new PlaneGeometry(wide, deep).rotateX(-Math.PI / 2).translate(x, height, z);
  const places = plane.getAttribute("position");
  const tiles = plane.getAttribute("uv");
  for (let corner = 0; corner < places.count; corner += 1) {
    tiles.setXY(corner, places.getX(corner) / tile, places.getZ(corner) / tile);
  }
  return plane;
}

const reachOf = ({ along }: Road): number => (along === "x" ? mapSize.halfX : mapSize.halfZ);

const layStrips = (half: number, height: number): BufferGeometry =>
  joinShapes(roads.map((road) => layFlat(road, 0, 0, reachOf(road) * 2, half * 2, height)));

export const createPavement = (): BufferGeometry => layStrips(pavementHalf, heights.pavement);

export const createAsphalt = (): BufferGeometry => layStrips(roadHalf, heights.asphalt);

export function createMarks(): BufferGeometry {
  const marks = roads.flatMap((road) => {
    const crossings = roads.filter(({ along }) => along !== road.along).map(({ at }) => at);
    const reach = reachOf(road);
    const dashes = Array.from(
      { length: Math.floor((reach * 2) / dash.every) },
      (_, index) => -reach + (index + 0.5) * dash.every,
    )
      .filter((place) => crossings.every((at) => Math.abs(at - place) > roadHalf + 4))
      .map((place) => layFlat(road, place, 0, dash.length, dash.width, heights.marks));
    const stripes = crossings.flatMap((at) =>
      [-1, 1].flatMap((side) =>
        Array.from({ length: stripe.count }, (_, index) => {
          const aside = (index - (stripe.count - 1) / 2) * stripe.width * 2;
          const place = at + side * (roadHalf + stripe.away);
          return layFlat(road, place, aside, stripe.length, stripe.width, heights.marks);
        }),
      ),
    );
    return [...dashes, ...stripes];
  });
  return joinShapes(marks);
}

const lamps = battleMap.filter(({ kind }) => kind === "lamp");

export const createLampPosts = (): BufferGeometry =>
  joinShapes(
    lamps.flatMap(({ x, z, top }) => [
      new CylinderGeometry(0.06, 0.1, top, 8).translate(x, top / 2, z),
      new CylinderGeometry(0.16, 0.2, 0.4, 8).translate(x, 0.2, z),
      new CylinderGeometry(0.05, 0.34, 0.2, 8).translate(x, top + 0.42, z),
    ]),
  );

export const createLampLights = (): BufferGeometry =>
  joinShapes(
    lamps.map(({ x, z, top }) => new BoxGeometry(0.34, 0.34, 0.34).translate(x, top + 0.16, z)),
  );
