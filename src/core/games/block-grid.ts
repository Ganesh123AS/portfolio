import type { Block, Point } from "./battle-map";

export interface Area {
  readonly halfX: number;
  readonly halfZ: number;
}

export interface GridOptions {
  readonly area: Area;
  readonly cellSize: number;
  readonly margin: number;
}

export interface BlockGrid {
  readonly near: (x: number, z: number) => readonly Block[];
  readonly reach: (from: Point, way: Point, farthest: number) => number;
}

export function reachBlock(block: Block, from: Point, to: Point): number {
  let enter = 0;
  let leave = Infinity;
  const cross = (start: number, way: number, low: number, high: number): void => {
    if (way === 0) {
      if (start < low || start > high) enter = Infinity;
      return;
    }
    const first = (low - start) / way;
    const second = (high - start) / way;
    enter = Math.max(enter, Math.min(first, second));
    leave = Math.min(leave, Math.max(first, second));
  };
  cross(from.x, to.x, block.x - block.halfWidth, block.x + block.halfWidth);
  if (enter > leave) return Infinity;
  cross(from.z, to.z, block.z - block.halfDepth, block.z + block.halfDepth);
  if (enter > leave) return Infinity;
  cross(from.y, to.y, block.bottom, block.top);
  return enter <= leave ? enter : Infinity;
}

const nothing: readonly Block[] = [];

export function createBlockGrid(
  blocks: readonly Block[],
  { area, cellSize, margin }: GridOptions,
): BlockGrid {
  const columns = Math.floor((area.halfX * 2) / cellSize) + 1;
  const rows = Math.floor((area.halfZ * 2) / cellSize) + 1;
  const cells = Array.from({ length: columns * rows }, (): Block[] => []);
  const columnOf = (x: number): number => Math.floor((x + area.halfX) / cellSize);
  const rowOf = (z: number): number => Math.floor((z + area.halfZ) / cellSize);

  for (const block of blocks) {
    const wide = block.halfWidth + margin;
    const deep = block.halfDepth + margin;
    for (let column = columnOf(block.x - wide); column <= columnOf(block.x + wide); column += 1) {
      for (let row = rowOf(block.z - deep); row <= rowOf(block.z + deep); row += 1) {
        if (column < 0 || column >= columns || row < 0 || row >= rows) continue;
        cells[row * columns + column]?.push(block);
      }
    }
  }

  const readCell = (column: number, row: number): readonly Block[] =>
    column < 0 || column >= columns ? nothing : (cells[row * columns + column] ?? nothing);

  const untilEdge = (place: number, way: number, cell: number, half: number): number => {
    if (way === 0) return Infinity;
    const edge = (cell + (way > 0 ? 1 : 0)) * cellSize - half;
    return (edge - place) / way;
  };

  const isGone = (cell: number, step: number, count: number): boolean =>
    (cell < 0 && step <= 0) || (cell >= count && step >= 0);

  return {
    near: (x, z) => readCell(columnOf(x), rowOf(z)),
    reach: (from, way, farthest) => {
      let column = columnOf(from.x);
      let row = rowOf(from.z);
      const stepColumn = Math.sign(way.x);
      const stepRow = Math.sign(way.z);
      let nextColumn = untilEdge(from.x, way.x, column, area.halfX);
      let nextRow = untilEdge(from.z, way.z, row, area.halfZ);
      let entered = 0;
      let nearest = farthest;
      while (entered <= nearest) {
        for (const block of readCell(column, row)) {
          nearest = Math.min(nearest, reachBlock(block, from, way));
        }
        if (stepColumn === 0 && stepRow === 0) break;
        if (nextColumn < nextRow) {
          entered = nextColumn;
          column += stepColumn;
          nextColumn += cellSize / Math.abs(way.x);
        } else {
          entered = nextRow;
          row += stepRow;
          nextRow += cellSize / Math.abs(way.z);
        }
        if (isGone(column, stepColumn, columns) || isGone(row, stepRow, rows)) break;
      }
      return nearest;
    },
  };
}
