import { type Block, countStoreys, houses, houseSize, type Point, reachBlock } from "./battle-map";
import type { BattleGame } from "./battle-state";

export interface Opening extends Block {
  readonly opens: "door" | "window";
  readonly side: -1 | 1;
}

export interface Pane {
  hits: number;
  swing: number;
}

export const hitsToBreak = 2;

const paneHalf = 0.06;
const doorReach = 2.6;
const swingSpeed = 3;
const passableFrom = 0.5;
const bodyRadius = 0.45;
const tuckedFrom = 0.3;
const tuckedTo = 1;

function fitHouse({ x, z }: (typeof houses)[number], house: number): Opening[] {
  const { halfWidth: wide, halfDepth: deep, height } = houseSize;
  return Array.from({ length: countStoreys(house) }, (_, level) => {
    const base = level * height;
    return ([-1, 1] as const).flatMap((side): Opening[] => [
      {
        opens: level === 0 ? "door" : "window",
        side,
        kind: "wall",
        x,
        z: z + side * deep,
        halfWidth: 1.4,
        halfDepth: paneHalf,
        bottom: level === 0 ? 0 : base + 1.1,
        top: base + 2.25,
      },
      {
        opens: "window",
        side,
        kind: "wall",
        x: x + side * wide,
        z,
        halfWidth: paneHalf,
        halfDepth: 1.7,
        bottom: base + 1.1,
        top: base + 2.25,
      },
    ]);
  }).flat();
}

export const openings: readonly Opening[] = houses.flatMap(fitHouse);

export const closePanes = (): readonly Pane[] => openings.map(() => ({ hits: 0, swing: 0 }));

export const isBroken = ({ hits }: Pane): boolean => hits >= hitsToBreak;

export interface PaneHit {
  readonly distance: number;
  readonly pane: Pane | undefined;
}

export function reachPanes(
  { panes }: BattleGame,
  from: Point,
  way: Point,
  farthest: number,
): PaneHit {
  let distance = farthest;
  let pane: Pane | undefined;
  openings.forEach((opening, index) => {
    const state = panes[index];
    if (state === undefined || isBroken(state) || state.swing >= passableFrom) return;
    const reached = reachBlock(opening, from, way);
    if (reached >= distance) return;
    distance = reached;
    pane = state;
  });
  return { distance, pane };
}

export function hitsWindow({ panes }: BattleGame, { x, y, z }: Point): boolean {
  return openings.some((opening, index) => {
    const pane = panes[index];
    if (opening.opens !== "window" || pane === undefined || isBroken(pane)) return false;
    return (
      Math.abs(x - opening.x) < opening.halfWidth + bodyRadius &&
      Math.abs(z - opening.z) < opening.halfDepth + bodyRadius &&
      opening.top > y + tuckedFrom &&
      opening.bottom < y + tuckedTo
    );
  });
}

export function moveDoors({ panes, player, bots }: BattleGame, seconds: number): void {
  const walkers = [player, ...bots].filter(({ life, y }) => life > 0 && y < 1);
  openings.forEach(({ opens, x, z }, index) => {
    const pane = panes[index];
    if (opens !== "door" || pane === undefined) return;
    const isWanted = walkers.some((walker) => Math.hypot(walker.x - x, walker.z - z) < doorReach);
    const step = seconds * swingSpeed;
    pane.swing = isWanted ? Math.min(1, pane.swing + step) : Math.max(0, pane.swing - step);
  });
}
