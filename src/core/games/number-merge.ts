import type { Difficulty, Random } from "./games";

export const columnCount = 5;
export const rowCount = 6;
export const goalValue = 2048;
export const mostBonuses = 3;

const startValues = [2, 4, 8] as const;
const highestDrop = 64;
const firstBonus = 6;

interface MergeRules {
  readonly fallTime: number;
  readonly bonusEvery: number;
}

const mergeRules: Readonly<Record<Difficulty, MergeRules>> = {
  easy: { fallTime: 1.4, bonusEvery: 7 },
  medium: { fallTime: 1, bonusEvery: 10 },
  hard: { fallTime: 0.6, bonusEvery: 16 },
};

export interface Tile {
  readonly id: number;
  readonly value: number;
  readonly column: number;
  readonly row: number;
}

export interface MergeGame {
  readonly difficulty: Difficulty;
  readonly tiles: readonly Tile[];
  readonly fallingId: number;
  readonly falling: number;
  readonly next: number;
  readonly column: number;
  readonly active: number | undefined;
  readonly drops: number;
  readonly bonuses: number;
  readonly score: number;
  readonly isSettling: boolean;
  readonly isOver: boolean;
}

function pickValue(tiles: readonly Tile[], random: Random): number {
  const highest = findHighest({ tiles });
  const limit = Math.min(highestDrop, Math.max(startValues.at(-1) ?? 2, highest / 4));
  const choices = Math.floor(Math.log2(limit));
  return 2 ** (1 + Math.floor(random() * choices));
}

export function startMerge(random: Random, difficulty: Difficulty = "medium"): MergeGame {
  return {
    difficulty,
    tiles: [],
    fallingId: 1,
    falling: pickValue([], random),
    next: pickValue([], random),
    column: Math.floor(columnCount / 2),
    active: undefined,
    drops: 0,
    bonuses: 0,
    score: 0,
    isSettling: false,
    isOver: false,
  };
}

export function heightOf({ tiles }: MergeGame, column: number): number {
  return tiles.reduce((height, tile) => height + (tile.column === column ? 1 : 0), 0);
}

export function canDrop(game: MergeGame, column: number): boolean {
  const height = heightOf(game, column);
  if (height < rowCount) return true;
  return game.tiles.some(
    (tile) => tile.column === column && tile.row === height - 1 && tile.value === game.falling,
  );
}

export function aimAt(game: MergeGame, column: number): MergeGame {
  const aimed = Math.min(columnCount - 1, Math.max(0, column));
  return aimed === game.column ? game : { ...game, column: aimed };
}

export function dropNumber(game: MergeGame, column: number, random: Random): MergeGame {
  if (game.isSettling || game.isOver || !canDrop(game, column)) return game;
  const drops = game.drops + 1;
  const { bonusEvery } = mergeRules[game.difficulty];
  const isBonusDue = drops >= firstBonus && (drops - firstBonus) % bonusEvery === 0;
  const dropped: Tile = {
    id: game.fallingId,
    value: game.falling,
    column,
    row: heightOf(game, column),
  };
  const tiles = [...game.tiles, dropped];
  return {
    ...game,
    tiles,
    column,
    drops,
    bonuses: Math.min(mostBonuses, game.bonuses + (isBonusDue ? 1 : 0)),
    active: dropped.id,
    fallingId: game.fallingId + 1,
    falling: game.next,
    next: pickValue(tiles, random),
    isSettling: true,
  };
}

export function landNumber(game: MergeGame, random: Random): MergeGame {
  const columns = Array.from({ length: columnCount }, (_, column) => column);
  const target = canDrop(game, game.column)
    ? game.column
    : columns
        .filter((column) => canDrop(game, column))
        .sort((first, second) => heightOf(game, first) - heightOf(game, second))[0];
  return target === undefined ? game : dropNumber(game, target, random);
}

function areNeighbours(first: Tile, second: Tile): boolean {
  return Math.abs(first.column - second.column) + Math.abs(first.row - second.row) === 1;
}

function settle(tiles: readonly Tile[]): readonly Tile[] {
  return tiles.map((tile) => {
    const row = tiles.reduce(
      (below, other) => below + (other.column === tile.column && other.row < tile.row ? 1 : 0),
      0,
    );
    return row === tile.row ? tile : { ...tile, row };
  });
}

function joinInto(
  game: MergeGame,
  target: Tile,
  joined: readonly Tile[],
  value: number,
): MergeGame {
  const gone = new Set(joined.map(({ id }) => id));
  const tiles = game.tiles
    .filter(({ id }) => !gone.has(id))
    .map((tile) => (tile.id === target.id ? { ...tile, value } : tile));
  return {
    ...game,
    tiles: settle(tiles),
    active: target.id,
    score: game.score + value,
    isSettling: true,
  };
}

function findEqual({ tiles }: MergeGame, target: Tile): readonly Tile[] {
  return tiles.filter((tile) => tile.value === target.value && areNeighbours(tile, target));
}

export function settleStep(game: MergeGame): MergeGame {
  if (!game.isSettling) return game;
  const newestFirst = [...game.tiles].sort(
    (first, second) =>
      Number(second.id === game.active) - Number(first.id === game.active) || second.id - first.id,
  );
  for (const tile of newestFirst) {
    const equal = findEqual(game, tile);
    if (equal.length > 0) return joinInto(game, tile, equal, tile.value * 2 ** equal.length);
  }
  const settled = { ...game, active: undefined, isSettling: false };
  const hasRoom = Array.from({ length: columnCount }, (_, column) => column).some((column) =>
    canDrop(settled, column),
  );
  return { ...settled, isOver: !hasRoom && settled.bonuses === 0 };
}

export function spendBonus(game: MergeGame, firstId: number, secondId: number): MergeGame {
  const first = game.tiles.find(({ id }) => id === firstId);
  const second = game.tiles.find(({ id }) => id === secondId);
  if (game.bonuses === 0 || game.isSettling || !first || !second || first === second) return game;
  const merged = joinInto(game, second, [first], Math.max(first.value, second.value) * 2);
  return { ...merged, bonuses: game.bonuses - 1 };
}

export function secondsToFall({ difficulty, drops }: MergeGame): number {
  return Math.max(2.4, 7 - drops * 0.05) * mergeRules[difficulty].fallTime;
}

export function hasReachedGoal({ tiles }: MergeGame): boolean {
  return tiles.some(({ value }) => value >= goalValue);
}

export interface Join {
  readonly target: Tile;
  readonly parts: readonly Tile[];
}

export function findJoin(before: MergeGame, after: MergeGame): Join | undefined {
  const target = after.tiles.find(({ id }) => id === after.active);
  const kept = new Set(after.tiles.map(({ id }) => id));
  const gone = before.tiles.filter(({ id }) => !kept.has(id));
  if (target === undefined || gone.length === 0) return undefined;
  return { target, parts: [...before.tiles.filter(({ id }) => id === target.id), ...gone] };
}

export function findHighest({ tiles }: Pick<MergeGame, "tiles">): number {
  return Math.max(0, ...tiles.map(({ value }) => value));
}
