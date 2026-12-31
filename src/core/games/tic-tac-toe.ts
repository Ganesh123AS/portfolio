import type { Difficulty, Random } from "./games";

export const mistakeShare: Readonly<Record<Difficulty, number>> = {
  easy: 0.6,
  medium: 0.25,
  hard: 0,
};

export type Mark = "x" | "o";
export type Board = readonly (Mark | null)[];

export interface Win {
  readonly mark: Mark;
  readonly line: readonly number[];
}

export const emptyBoard: Board = Array.from({ length: 9 }, () => null);

const lines: readonly (readonly [number, number, number])[] = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];

export function findWin(board: Board): Win | undefined {
  for (const line of lines) {
    const [a, b, c] = line;
    const mark = board[a];
    if (mark && mark === board[b] && mark === board[c]) return { mark, line };
  }
  return undefined;
}

export function listFreeCells(board: Board): readonly number[] {
  return board.flatMap((mark, cell) => (mark === null ? [cell] : []));
}

export function placeMark(board: Board, cell: number, mark: Mark): Board {
  return board.with(cell, mark);
}

export function otherMark(mark: Mark): Mark {
  return mark === "x" ? "o" : "x";
}

function rateBoard(board: Board, turn: Mark, best: number, worst: number): number {
  if (findWin(board) !== undefined) return -10 + (9 - listFreeCells(board).length);
  const cells = listFreeCells(board);
  if (cells.length === 0) return 0;
  let limit = best;
  for (const cell of cells) {
    const rating = -rateBoard(placeMark(board, cell, turn), otherMark(turn), -worst, -limit);
    if (rating >= worst) return rating;
    limit = Math.max(limit, rating);
  }
  return limit;
}

export function findBestCell(board: Board, mark: Mark): number | undefined {
  let bestCell: number | undefined;
  let bestRating = -Infinity;
  for (const cell of listFreeCells(board)) {
    const rating = -rateBoard(
      placeMark(board, cell, mark),
      otherMark(mark),
      -Infinity,
      -bestRating,
    );
    if (rating > bestRating) {
      bestRating = rating;
      bestCell = cell;
    }
  }
  return bestCell;
}

export function chooseCell(
  board: Board,
  mark: Mark,
  mistakes: number,
  random: Random,
): number | undefined {
  if (random() >= mistakes) return findBestCell(board, mark);
  const cells = listFreeCells(board);
  return cells[Math.floor(random() * cells.length)];
}
