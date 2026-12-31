import type { Difficulty, Direction, Random } from "./games";

export const fieldSize = 18;

interface SnakePace {
  readonly start: number;
  readonly fastest: number;
}

const paces: Readonly<Record<Difficulty, SnakePace>> = {
  easy: { start: 0.2, fastest: 0.1 },
  medium: { start: 0.15, fastest: 0.065 },
  hard: { start: 0.105, fastest: 0.05 },
};

export interface SnakeGame {
  readonly difficulty: Difficulty;
  readonly body: number[];
  readonly taken: Uint8Array;
  readonly turns: Direction[];
  direction: Direction;
  food: number;
  score: number;
  isOver: boolean;
}

const opposites: Readonly<Record<Direction, Direction>> = {
  up: "down",
  down: "up",
  left: "right",
  right: "left",
};

function placeFood(game: SnakeGame, random: Random): number {
  const free = game.taken.length - game.body.length;
  let skip = Math.floor(random() * free);
  for (let cell = 0; cell < game.taken.length; cell += 1) {
    if (game.taken[cell] === 1) continue;
    if (skip === 0) return cell;
    skip -= 1;
  }
  return -1;
}

export function startSnake(random: Random, difficulty: Difficulty = "medium"): SnakeGame {
  const middle = Math.floor(fieldSize / 2) * fieldSize + 5;
  const body = [middle, middle - 1, middle - 2];
  const taken = new Uint8Array(fieldSize ** 2);
  for (const cell of body) taken[cell] = 1;
  const game: SnakeGame = {
    difficulty,
    body,
    taken,
    turns: [],
    direction: "right",
    food: -1,
    score: 0,
    isOver: false,
  };
  game.food = placeFood(game, random);
  return game;
}

export function turnSnake(game: SnakeGame, direction: Direction): void {
  const last = game.turns.at(-1) ?? game.direction;
  if (game.turns.length < 2 && direction !== last && direction !== opposites[last]) {
    game.turns.push(direction);
  }
}

function findNextCell(head: number, direction: Direction): number {
  const column = head % fieldSize;
  if (direction === "left") return column === 0 ? -1 : head - 1;
  if (direction === "right") return column === fieldSize - 1 ? -1 : head + 1;
  const cell = direction === "up" ? head - fieldSize : head + fieldSize;
  return cell < 0 || cell >= fieldSize ** 2 ? -1 : cell;
}

export function stepSnake(game: SnakeGame, random: Random): void {
  if (game.isOver) return;
  game.direction = game.turns.shift() ?? game.direction;
  const next = findNextCell(game.body[0] ?? 0, game.direction);
  const isEating = next === game.food;
  if (!isEating) {
    const tail = game.body.pop();
    if (tail !== undefined) game.taken[tail] = 0;
  }
  if (next === -1 || game.taken[next] === 1) {
    game.isOver = true;
    return;
  }
  game.body.unshift(next);
  game.taken[next] = 1;
  if (!isEating) return;
  game.score += 10;
  game.food = placeFood(game, random);
  game.isOver = game.food === -1;
}

export function secondsPerStep({ difficulty, score }: SnakeGame): number {
  const { start, fastest } = paces[difficulty];
  return Math.max(fastest, start - score * 0.0005);
}
