import type { Direction, Random } from "./games";

export const boardSize = 4;
export const goalValue = 2048;

export interface Tile {
  readonly id: number;
  readonly value: number;
  readonly row: number;
  readonly column: number;
}

export interface MergeGame {
  readonly tiles: readonly Tile[];
  readonly score: number;
  readonly nextId: number;
}

function findFreeSpots(tiles: readonly Tile[]): readonly Pick<Tile, "row" | "column">[] {
  const taken = new Set(tiles.map(({ row, column }) => row * boardSize + column));
  return Array.from({ length: boardSize ** 2 }, (_, index) => index)
    .filter((index) => !taken.has(index))
    .map((index) => ({ row: Math.floor(index / boardSize), column: index % boardSize }));
}

function addTile(game: MergeGame, random: Random): MergeGame {
  const spots = findFreeSpots(game.tiles);
  const spot = spots[Math.floor(random() * spots.length)];
  if (spot === undefined) return game;
  const tile: Tile = { id: game.nextId, value: random() < 0.9 ? 2 : 4, ...spot };
  return { ...game, tiles: [...game.tiles, tile], nextId: game.nextId + 1 };
}

export function startMerge(random: Random): MergeGame {
  return addTile(addTile({ tiles: [], score: 0, nextId: 1 }, random), random);
}

export function slideTiles(game: MergeGame, direction: Direction): MergeGame {
  const isVertical = direction === "up" || direction === "down";
  const isReversed = direction === "down" || direction === "right";
  const lineOf = (tile: Tile): number => (isVertical ? tile.column : tile.row);
  const placeOf = (tile: Tile): number => (isVertical ? tile.row : tile.column);
  const sign = isReversed ? -1 : 1;
  let gained = 0;
  let hasMoved = false;

  const tiles: Tile[] = [];

  for (let line = 0; line < boardSize; line += 1) {
    const waiting = game.tiles
      .filter((tile) => lineOf(tile) === line)
      .sort((first, second) => sign * (placeOf(first) - placeOf(second)));
    const placed: Tile[] = [];
    let canMerge = false;
    for (const tile of waiting) {
      const last = placed.at(-1);
      if (canMerge && last?.value === tile.value) {
        placed[placed.length - 1] = { ...last, value: last.value * 2 };
        gained += last.value * 2;
        hasMoved = true;
        canMerge = false;
        continue;
      }
      const place = isReversed ? boardSize - 1 - placed.length : placed.length;
      if (place !== placeOf(tile)) hasMoved = true;
      placed.push(isVertical ? { ...tile, row: place } : { ...tile, column: place });
      canMerge = true;
    }
    tiles.push(...placed);
  }
  return hasMoved ? { ...game, tiles, score: game.score + gained } : game;
}

export function playMove(game: MergeGame, direction: Direction, random: Random): MergeGame {
  const moved = slideTiles(game, direction);
  return moved === game ? game : addTile(moved, random);
}

export function canMove(game: MergeGame): boolean {
  if (game.tiles.length < boardSize ** 2) return true;
  return (["up", "left"] as const).some((direction) => slideTiles(game, direction) !== game);
}

export function hasReachedGoal({ tiles }: MergeGame): boolean {
  return tiles.some(({ value }) => value >= goalValue);
}
