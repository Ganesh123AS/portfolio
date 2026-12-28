import { describe, expect, test } from "vitest";

import {
  ballRadius,
  court,
  movePaddle,
  paddle,
  serveBall,
  startBricks,
  stepBricks,
} from "@/core/games/brick-breaker";
import {
  dealCards,
  hideCards,
  isComplete,
  type MemoryGame,
  openCard,
  pairCount,
  scoreTurns,
} from "@/core/games/memory-match";
import {
  canMove,
  hasReachedGoal,
  type MergeGame,
  playMove,
  slideTiles,
  startMerge,
} from "@/core/games/number-merge";
import {
  flight,
  flightSpeed,
  scoreFlight,
  type SkyGame,
  skyLimits,
  startFlight,
  steerShip,
  stepFlight,
} from "@/core/games/sky-runner";
import { fieldSize, secondsPerStep, startSnake, stepSnake, turnSnake } from "@/core/games/snake";
import {
  type Board,
  chooseCell,
  emptyBoard,
  findBestCell,
  findWin,
  listFreeCells,
  type Mark,
  placeMark,
} from "@/core/games/tic-tac-toe";

function repeatable(seed = 7): () => number {
  let state = seed;
  return () => {
    state = (state * 16807) % 2147483647;
    return state / 2147483647;
  };
}

const boardOf = (marks: string): Board =>
  Array.from(marks, (mark): Mark | null => (mark === "x" || mark === "o" ? mark : null));

describe("tic-tac-toe", () => {
  test("finds the winning line", () => {
    expect(findWin(boardOf("xxx-oo---"))).toEqual({ mark: "x", line: [0, 1, 2] });
    expect(findWin(boardOf("xo-xo--x-"))).toBeUndefined();
  });

  test("takes a win and blocks a loss", () => {
    expect(findBestCell(boardOf("oo-xx----"), "o")).toBe(2);
    expect(findBestCell(boardOf("xx-o-----"), "o")).toBe(2);
  });

  test("the unbeatable computer never loses, whatever the player does", () => {
    const playAll = (board: Board): boolean =>
      listFreeCells(board).every((cell) => {
        const mine = placeMark(board, cell, "x");
        if (findWin(mine) !== undefined) return false;
        const answer = findBestCell(mine, "o");
        if (answer === undefined) return true;
        const next = placeMark(mine, answer, "o");
        return findWin(next) !== undefined || playAll(next);
      });
    expect(playAll(emptyBoard)).toBe(true);
  });

  test("the easy computer sometimes picks any free cell", () => {
    expect(chooseCell(boardOf("oo-xx----"), "o", 1, () => 0.99)).toBe(8);
    expect(chooseCell(boardOf("xoxoxoxox"), "o", 0, () => 0.5)).toBeUndefined();
  });
});

describe("memory match", () => {
  const dealt: MemoryGame = {
    cards: Array.from({ length: pairCount * 2 }, (_, card) => Math.floor(card / 2)),
    open: [],
    found: new Set(),
    turns: 0,
  };

  test("deals every picture twice", () => {
    const cards = dealCards(repeatable()).cards;
    expect([...cards].sort((a, b) => a - b)).toEqual(dealt.cards);
    expect(cards).not.toEqual(dealt.cards);
  });

  test("keeps a pair and hides two different cards", () => {
    const pair = openCard(openCard(dealt, 0), 1);
    expect([pair.found.has(0), pair.open, pair.turns]).toEqual([true, [], 1]);
    const wrong = openCard(openCard(dealt, 0), 2);
    expect(wrong.open).toEqual([0, 2]);
    expect(openCard(wrong, 4)).toBe(wrong);
    expect(hideCards(wrong).open).toEqual([]);
  });

  test("ignores a card that is already open or found", () => {
    const one = openCard(dealt, 0);
    expect(openCard(one, 0)).toBe(one);
    const pair = openCard(one, 1);
    expect(openCard(pair, 0)).toBe(pair);
  });

  test("ends when every pair is found, and fewer turns score more", () => {
    const end = dealt.cards.reduce<MemoryGame>((game, _, card) => openCard(game, card), dealt);
    expect(isComplete(end)).toBe(true);
    expect([scoreTurns(end.turns), scoreTurns(10), scoreTurns(99)]).toEqual([100, 90, 10]);
  });
});

describe("number merge", () => {
  const gameOf = (...rows: readonly (readonly number[])[]): MergeGame => ({
    tiles: rows.flatMap((values, row) =>
      values.flatMap((value, column) =>
        value === 0 ? [] : [{ id: row * 4 + column + 1, value, row, column }],
      ),
    ),
    score: 0,
    nextId: 100,
  });
  const rowOf = ({ tiles }: MergeGame, row: number): number[] => {
    const values = [0, 0, 0, 0];
    for (const tile of tiles) if (tile.row === row) values[tile.column] = tile.value;
    return values;
  };

  test("merges each tile once and adds the score", () => {
    const next = slideTiles(gameOf([2, 2, 2, 2]), "left");
    expect(rowOf(next, 0)).toEqual([4, 4, 0, 0]);
    expect(next.score).toBe(8);
    expect(rowOf(slideTiles(gameOf([4, 2, 2, 0]), "right"), 0)).toEqual([0, 0, 4, 4]);
  });

  test("moves up and down as well", () => {
    const game = gameOf([2, 0, 0, 0], [0, 0, 0, 0], [2, 4, 0, 0]);
    expect(rowOf(slideTiles(game, "up"), 0)).toEqual([4, 4, 0, 0]);
    expect(rowOf(slideTiles(game, "down"), 3)).toEqual([4, 4, 0, 0]);
  });

  test("adds a tile only after a real move", () => {
    const stuck = gameOf([2, 4, 0, 0]);
    expect(playMove(stuck, "left", repeatable())).toBe(stuck);
    expect(playMove(stuck, "right", repeatable()).tiles).toHaveLength(3);
    expect(startMerge(repeatable()).tiles).toHaveLength(2);
  });

  test("knows when nothing can move and when the goal is reached", () => {
    const full = gameOf([2, 4, 2, 4], [4, 2, 4, 2], [2, 4, 2, 4], [4, 2, 4, 2]);
    expect(canMove(full)).toBe(false);
    expect(canMove(gameOf([2, 4, 2, 4], [2, 8, 4, 2], [4, 2, 8, 4], [2, 4, 2, 8]))).toBe(true);
    expect([hasReachedGoal(full), hasReachedGoal(gameOf([2048, 0, 0, 0]))]).toEqual([false, true]);
  });
});

describe("snake", () => {
  test("eats, grows and speeds up", () => {
    const game = startSnake(repeatable());
    const before = secondsPerStep(game);
    game.food = (game.body[0] ?? 0) + 1;
    stepSnake(game, repeatable());
    expect([game.body.length, game.score, game.isOver]).toEqual([4, 10, false]);
    expect(game.body).not.toContain(game.food);
    expect(secondsPerStep(game)).toBeLessThan(before);
  });

  test("cannot turn back on itself, even with two quick turns", () => {
    const game = startSnake(repeatable());
    turnSnake(game, "left");
    expect(game.turns).toEqual([]);
    turnSnake(game, "up");
    turnSnake(game, "down");
    turnSnake(game, "left");
    expect(game.turns).toEqual(["up", "left"]);
  });

  test.each(["up", "right", "down"] as const)("stops at the wall going %s", (direction) => {
    const game = startSnake(repeatable());
    game.food = 0;
    turnSnake(game, direction);
    for (let step = 0; step < fieldSize; step += 1) stepSnake(game, repeatable());
    expect(game.isOver).toBe(true);
  });

  test("may follow its own tail but not run into its body", () => {
    const game = startSnake(repeatable());
    game.food = 0;
    for (const direction of ["up", "left", "down"] as const) {
      turnSnake(game, direction);
      stepSnake(game, repeatable());
    }
    expect(game.isOver).toBe(false);

    const longer = startSnake(repeatable());
    for (let bite = 0; bite < 3; bite += 1) {
      longer.food = (longer.body[0] ?? 0) + 1;
      stepSnake(longer, repeatable());
    }
    longer.food = 0;
    for (const direction of ["up", "left", "down"] as const) {
      turnSnake(longer, direction);
      stepSnake(longer, repeatable());
    }
    expect(longer.isOver).toBe(true);
  });
});

describe("brick breaker", () => {
  test("the ball waits on the paddle until it is served", () => {
    const game = startBricks();
    movePaddle(game, 100);
    stepBricks(game, 0.1);
    expect([game.ballX, game.ballY]).toEqual([100, paddle.top - ballRadius]);
    movePaddle(game, -50);
    expect(game.paddleX).toBe(paddle.width / 2);
    serveBall(game);
    expect(game.speedY).toBeLessThan(0);
  });

  test("a brick breaks, the ball turns back and the score grows", () => {
    const game = startBricks();
    const bricks = game.left;
    serveBall(game);
    for (let step = 0; step < 240 && game.score === 0; step += 1) stepBricks(game, 1 / 120);
    expect([game.score, game.left]).toEqual([10, bricks - 1]);
    expect(game.speedY).toBeGreaterThan(0);
  });

  test("a missed ball costs a life", () => {
    const game = startBricks();
    serveBall(game);
    game.ballY = court.height + 50;
    game.speedY = 100;
    stepBricks(game, 1 / 120);
    expect([game.lives, game.isServing]).toEqual([2, true]);
  });

  test("a player who follows the ball clears levels, and it never leaves the court", () => {
    const game = startBricks();
    const random = repeatable();
    for (let step = 0; step < 120 * 240 && game.level < 3; step += 1) {
      serveBall(game);
      movePaddle(game, game.ballX + (random() - 0.5) * 70);
      stepBricks(game, 1 / 120);
      expect(game.ballX).toBeGreaterThan(-ballRadius);
      expect(game.ballX).toBeLessThan(court.width + ballRadius);
      expect(game.ballY).toBeGreaterThan(-ballRadius);
    }
    expect(game.level).toBe(3);
    expect(game.lives).toBe(3);
  });
});

describe("sky runner", () => {
  const clearSky = (game: SkyGame): void => {
    game.rocks.x.fill(100);
    game.crystals.x.fill(100);
  };

  test("flies faster with distance and stays inside the limits", () => {
    const game = startFlight(repeatable());
    clearSky(game);
    const speed = flightSpeed(game);
    steerShip(game, 99, 99);
    for (let step = 0; step < 60; step += 1) stepFlight(game, 1 / 60, repeatable());
    expect(flightSpeed(game)).toBeGreaterThan(speed);
    expect(game.shipX).toBeLessThanOrEqual(flight.halfWidth);
    expect(game.shipY).toBeLessThanOrEqual(skyLimits.top);
    expect(game.shipX).toBeGreaterThan(5);
  });

  test("collects a crystal", () => {
    const game = startFlight(repeatable());
    clearSky(game);
    game.crystals.x[0] = game.shipX;
    game.crystals.y[0] = game.shipY;
    game.crystals.z[0] = -0.1;
    stepFlight(game, 1 / 60, repeatable());
    expect([game.collected, scoreFlight(game)]).toEqual([1, 25]);
  });

  test("a rock costs one shield, then the ship is safe for a moment, and three end the game", () => {
    const game = startFlight(repeatable());
    const crash = (): void => {
      clearSky(game);
      game.rocks.x[0] = game.shipX;
      game.rocks.y[0] = game.shipY;
      game.rocks.z[0] = -0.1;
      stepFlight(game, 1 / 60, repeatable());
    };
    crash();
    crash();
    expect(game.shields).toBe(2);
    game.safeFor = 0;
    crash();
    game.safeFor = 0;
    crash();
    expect([game.shields, game.isOver]).toEqual([0, true]);
  });

  test("reuses the same rocks for ever and always leaves them in front or beside", () => {
    const game = startFlight(repeatable());
    const { z } = game.rocks;
    const random = repeatable();
    for (let step = 0; step < 2000; step += 1) {
      game.safeFor = 1;
      stepFlight(game, 1 / 60, random);
    }
    expect(game.rocks.z).toBe(z);
    expect(Math.max(...z)).toBeLessThanOrEqual(flight.behind);
    expect(Math.min(...z)).toBeGreaterThanOrEqual(flight.farAway - 10);
  });
});
