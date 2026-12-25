export interface GuillocheRing {
  readonly path: string;
  readonly rotations: readonly number[];
}

export type GuillochePattern = readonly GuillocheRing[];

export const guillocheSize = 1000;
const centre = guillocheSize / 2;
const pointsPerPetal = 12;

interface Point {
  readonly x: number;
  readonly y: number;
}

interface RingShape {
  readonly petals: number;
  readonly outerRadius: number;
  readonly innerRadius: number;
  readonly sharpness: number;
  readonly lean: number;
  readonly copies: number;
}

function hashSeed(seed: string): number {
  let hash = 2166136261;
  for (const letter of seed) {
    hash ^= letter.codePointAt(0) ?? 0;
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function createRandom(seed: string): () => number {
  let state = hashSeed(seed);
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let mixed = Math.imul(state ^ (state >>> 15), state | 1);
    mixed ^= mixed + Math.imul(mixed ^ (mixed >>> 7), mixed | 61);
    return ((mixed ^ (mixed >>> 14)) >>> 0) / 4294967296;
  };
}

function smoothPath(points: readonly Point[]): string {
  const curves = points.map((point, index) => {
    const next = points[(index + 1) % points.length] ?? point;
    const middleX = Math.round((point.x + next.x) / 2);
    const middleY = Math.round((point.y + next.y) / 2);
    return `${Math.round(point.x)} ${Math.round(point.y)} ${middleX} ${middleY}`;
  });
  const start = curves.at(-1)?.split(" ").slice(2).join(" ") ?? "0 0";
  return `M${start}Q${curves.join(" ")}Z`;
}

function createRing(shape: RingShape): GuillocheRing {
  const { petals, outerRadius, innerRadius, sharpness, lean, copies } = shape;
  const middle = (outerRadius + innerRadius) / 2;
  const depth = (outerRadius - innerRadius) / 2 / (1 + sharpness);
  const count = petals * pointsPerPetal;

  const points = Array.from({ length: count }, (_, index): Point => {
    const angle = (index / count) * Math.PI * 2;
    const wave = Math.cos(petals * angle) + sharpness * Math.cos(2 * petals * angle + lean);
    const radius = middle + depth * wave;
    return { x: centre + radius * Math.cos(angle), y: centre + radius * Math.sin(angle) };
  });

  const step = 360 / petals / copies;
  return {
    path: smoothPath(points),
    rotations: Array.from({ length: copies }, (_, index) => Number((index * step).toFixed(2))),
  };
}

export function createGuilloche(seed: string, copies: number): GuillochePattern {
  const random = createRandom(seed);
  const between = (from: number, to: number): number => from + random() * (to - from);
  const wholeBetween = (from: number, to: number): number => Math.floor(between(from, to + 1));

  const boundary = between(190, 350);
  const outerRing = createRing({
    petals: wholeBetween(5, 13),
    outerRadius: 490,
    innerRadius: boundary,
    sharpness: between(0, 0.45),
    lean: between(0, Math.PI * 2),
    copies,
  });
  const innerRing = createRing({
    petals: wholeBetween(3, 9),
    outerRadius: boundary - 18,
    innerRadius: between(25, boundary * 0.45),
    sharpness: between(0, 0.45),
    lean: between(0, Math.PI * 2),
    copies: Math.round(copies * 0.75),
  });
  return [outerRing, innerRing];
}
