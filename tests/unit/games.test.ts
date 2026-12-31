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
  aimAt,
  columnCount,
  dropNumber,
  hasReachedGoal,
  landNumber,
  type MergeGame,
  rowCount,
  settleStep,
  spendBonus,
  startMerge,
} from "@/core/games/number-merge";
import {
  flight,
  flightSpeed,
  readGun,
  scoreFlight,
  type SkyGame,
  skyLimits,
  startFlight,
  steerShip,
  stepFlight,
  type Swarm,
} from "@/core/games/sky-runner";
import { readLifeState } from "@/core/games/life";
import { countLevel, pointsPerLevel, readLevel, skyLevels } from "@/core/games/sky-levels";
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
    difficulty: "medium",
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
  const gameOf = (columns: readonly (readonly number[])[], falling = 2): MergeGame => ({
    ...startMerge(repeatable()),
    falling,
    fallingId: 100,
    tiles: columns.flatMap((values, column) =>
      values.map((value, row) => ({ id: column * 10 + row + 1, value, row, column })),
    ),
  });
  const settle = (game: MergeGame): MergeGame => {
    let current = game;
    while (current.isSettling) current = settleStep(current);
    return current;
  };
  const columnOf = ({ tiles }: MergeGame, column: number): number[] =>
    tiles
      .filter((tile) => tile.column === column)
      .sort((first, second) => first.row - second.row)
      .map(({ value }) => value);

  test("equal numbers that touch join in a chain and score", () => {
    const game = settle(dropNumber(gameOf([[8, 4, 2]]), 0, repeatable()));
    expect([columnOf(game, 0), game.score]).toEqual([[16], 4 + 8 + 16]);
  });

  test("joins on three sides at once, and the numbers above fall down", () => {
    const three = settle(dropNumber(gameOf([[16, 2], [4], [8, 2]]), 1, repeatable()));
    expect([0, 1, 2].map((column) => columnOf(three, column))).toEqual([[16], [4, 8], [8]]);
  });

  test("a full column takes only a number that joins its top", () => {
    const full = [2, 4, 2, 4, 2, 8];
    const wrong = gameOf([full], 2);
    expect(dropNumber(wrong, 0, repeatable())).toBe(wrong);
    expect(columnOf(settle(dropNumber(gameOf([full], 8), 0, repeatable())), 0)).toEqual([
      2, 4, 2, 4, 2, 16,
    ]);
  });

  test("a number that is left alone lands in its column, or in the lowest open one", () => {
    const full = [2, 4, 2, 4, 2, 8];
    const game = gameOf([[4], [4, 8], full, [4], []], 2);
    expect(landNumber(game, repeatable()).tiles.at(-1)?.column).toBe(4);
    expect(landNumber({ ...game, column: 1 }, repeatable()).tiles.at(-1)?.column).toBe(1);
  });

  test("the bonus joins any two numbers into double the larger one", () => {
    const game = { ...gameOf([[2], [], [], [64]]), bonuses: 1 };
    const next = settle(spendBonus(game, 1, 31));
    expect([columnOf(next, 0), columnOf(next, 3), next.bonuses, next.score]).toEqual([
      [],
      [128],
      0,
      128,
    ]);
    expect(spendBonus(next, 1, 31)).toBe(next);
  });

  test("the game ends only when every column is full and no bonus is left", () => {
    const first = [2, 4, 2, 4, 2, 4];
    const second = [4, 2, 4, 2, 4, 2];
    const full = { ...gameOf([first, second, first, second, first], 32), isSettling: true };
    expect(settleStep(full).isOver).toBe(true);
    expect(settleStep({ ...full, bonuses: 1 }).isOver).toBe(false);
  });

  test("a whole random game gives only even numbers, some bonuses, and comes to an end", () => {
    const random = repeatable();
    let game = startMerge(random);
    let bonuses = 0;
    while (!game.isOver && game.drops < 5000) {
      const before = game.bonuses;
      game = settle(landNumber(aimAt(game, Math.floor(random() * columnCount)), random));
      if (game.bonuses > before) bonuses += 1;
      expect(game.tiles.every(({ value, row }) => value % 2 === 0 && row <= rowCount)).toBe(true);
      const [one, two] = game.tiles;
      if (game.bonuses > 0 && one && two) game = settle(spendBonus(game, one.id, two.id));
    }
    expect(game.isOver).toBe(true);
    expect(bonuses).toBeGreaterThan(0);
    expect(hasReachedGoal(gameOf([[2048]]))).toBe(true);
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
    let [left, right, top] = [Infinity, -Infinity, Infinity];
    for (let step = 0; step < 120 * 240 && game.level < 3; step += 1) {
      serveBall(game);
      movePaddle(game, game.ballX + (random() - 0.5) * 70);
      stepBricks(game, 1 / 120);
      left = Math.min(left, game.ballX);
      right = Math.max(right, game.ballX);
      top = Math.min(top, game.ballY);
    }
    expect(left).toBeGreaterThan(-ballRadius);
    expect(right).toBeLessThan(court.width + ballRadius);
    expect(top).toBeGreaterThan(-ballRadius);
    expect(game.level).toBe(3);
    expect(game.lives).toBe(3);
  });
});

describe("sky runner", () => {
  const frame = 1 / 60;
  const clearSky = (game: SkyGame): void => {
    game.rocks.x.fill(100);
    game.drops.size.fill(0);
    game.blackRocks.size.fill(0);
    game.nextBlackRockAt = Infinity;
  };
  const putAhead = (game: SkyGame, swarm: Swarm, z: number): void => {
    clearSky(game);
    swarm.x[0] = game.shipX;
    swarm.y[0] = game.shipY;
    swarm.z[0] = z;
  };

  test("flies faster with distance and stays inside the limits", () => {
    const game = startFlight(repeatable());
    clearSky(game);
    const speed = flightSpeed(game);
    steerShip(game, 99, 99);
    for (let step = 0; step < 60; step += 1) stepFlight(game, frame, repeatable());
    expect(flightSpeed(game)).toBeGreaterThan(speed);
    expect(game.shipX).toBeLessThanOrEqual(flight.halfWidth);
    expect(game.shipY).toBeLessThanOrEqual(skyLimits.top);
    expect(game.shipX).toBeGreaterThan(5);
  });

  test("each water drop adds one level of power, up to ten", () => {
    const game = startFlight(repeatable());
    const powers = Array.from({ length: 12 }, () => {
      putAhead(game, game.drops, -0.1);
      game.drops.size[0] = 0.6;
      stepFlight(game, frame, repeatable());
      return game.power;
    });
    expect(game.upgradeFor).toBeGreaterThan(0);
    expect(powers).toEqual([2, 3, 4, 5, 6, 7, 8, 9, 10, 10, 10, 10]);
    expect(scoreFlight(game)).toBeGreaterThanOrEqual(300);
  });

  test("every level makes the gun stronger", () => {
    const strength = Array.from({ length: 10 }, (_, level) => {
      const { barrels, shotsPerSecond, damage, bulletSize } = readGun(level + 1);
      return barrels * shotsPerSecond * damage * bulletSize;
    });
    expect(strength).toEqual([...new Set(strength)].sort((first, second) => first - second));
  });

  test("a hit takes one level of the gun away, but never the last one", () => {
    const loseLevel = (power: number): number => {
      const game = startFlight(repeatable());
      game.power = power;
      game.reloadFor = 1;
      putAhead(game, game.rocks, -0.1);
      stepFlight(game, frame, repeatable());
      expect(game.hits).toBe(1);
      return game.power;
    };
    expect([10, 4, 2, 1].map(loseLevel)).toEqual([9, 3, 1, 1]);
  });

  test("water drops come only out of destroyed rocks: always a big one, sometimes a small one", () => {
    const game = startFlight(repeatable());
    expect(game.drops.size.every((size) => size === 0)).toBe(true);
    const countDrops = (size: number, chance: number): number => {
      clearSky(game);
      game.reloadFor = 1;
      game.rocks.x[0] = 9;
      game.rocks.y[0] = 3;
      game.rocks.z[0] = -40;
      game.rocks.size[0] = size;
      game.rockHealth[0] = 1;
      game.bullets.x[0] = 9;
      game.bullets.y[0] = 3;
      game.bullets.z[0] = -40;
      game.bullets.size[0] = 1;
      stepFlight(game, 0.001, () => chance);
      return game.drops.size.filter((value) => value > 0).length;
    };
    expect([countDrops(1.6, 0.9), countDrops(0.7, 0.9), countDrops(0.7, 0.1)]).toEqual([1, 0, 1]);
    expect(game.drops.x[0]).toBe(flight.halfWidth);
  });

  test("breaks a big rock after several hits", () => {
    const game = startFlight(repeatable());
    putAhead(game, game.rocks, -40);
    game.rocks.size[0] = 2;
    game.rockHealth[0] = 3;
    let steps = 0;
    while (game.bonus === 0 && steps < 120) {
      stepFlight(game, frame, repeatable());
      steps += 1;
      if (steps === 25) expect([game.bonus, game.rockHealth[0]]).toEqual([0, 1]);
    }
    expect(game.bonus).toBe(10);
    expect(game.life).toBe(100);
    expect(game.rocks.z[0]).toBeLessThan(-100);
    expect(game.sparks.size.some((size) => size > 0)).toBe(true);
  });

  test("a big rock takes more life than a small one, and then the ship is safe for a moment", () => {
    const lose = (size: number): number => {
      const game = startFlight(repeatable());
      putAhead(game, game.rocks, -0.1);
      game.rocks.size[0] = size;
      stepFlight(game, frame, repeatable());
      expect([game.hits, 100 - game.life]).toEqual([1, game.lastDamage]);
      putAhead(game, game.rocks, -0.1);
      stepFlight(game, frame, repeatable());
      expect(game.hits).toBe(1);
      return game.lastDamage;
    };
    expect([lose(0.6), lose(2)]).toEqual([8, 35]);
  });

  test("the life is good, then low, then critical under 30%", () => {
    expect([100, 61, 60, 30, 29, 0].map(readLifeState)).toEqual([
      "good",
      "good",
      "low",
      "low",
      "critical",
      "critical",
    ]);
  });

  test("at zero the plane falls down first, and only then the game is over", () => {
    const game = startFlight(repeatable());
    game.life = 5;
    game.power = 3;
    putAhead(game, game.rocks, -0.1);
    stepFlight(game, frame, repeatable());
    expect([game.life, game.isOver]).toEqual([0, false]);
    clearSky(game);
    const height = game.shipY;
    for (let step = 0; step < 40; step += 1) stepFlight(game, frame, repeatable());
    expect(game.shipY).toBeLessThan(height);
    expect(game.bullets.size.some((size) => size > 0)).toBe(false);
    for (let step = 0; step < 80; step += 1) stepFlight(game, frame, repeatable());
    expect(game.isOver).toBe(true);
  });

  test("reuses the same rocks for ever and removes them soon after they pass", () => {
    const game = startFlight(repeatable());
    const { z } = game.rocks;
    const random = repeatable();
    for (let step = 0; step < 2000; step += 1) {
      game.safeFor = 1;
      stepFlight(game, frame, random);
    }
    expect(game.rocks.z).toBe(z);
    expect(Math.max(...z)).toBeLessThanOrEqual(flight.behind);
    expect(Math.min(...z)).toBeGreaterThanOrEqual(flight.farAway - 30);
  });

  test("the level goes up at 2, 4, 6, 8 and 10 thousand points and gets harder each time", () => {
    const scores = [0, 1999, 2000, 4000, 6000, 8000, 10000, 50000];
    expect(scores.map(countLevel)).toEqual([1, 1, 2, 3, 4, 5, 6, 6]);
    skyLevels.slice(1).forEach((level, index) => {
      const easier = skyLevels[index];
      if (easier === undefined) throw new Error("There is no easier level");
      expect(level.rocks).toBeGreaterThan(easier.rocks);
      expect(level.toughness).toBeGreaterThan(easier.toughness);
      expect(level.blackRockEvery).toBeLessThan(easier.blackRockEvery);
      expect(level.dropShare).toBeLessThan(easier.dropShare);
    });
    expect(Math.max(...skyLevels.map(({ rocks }) => rocks))).toBe(flight.rockCount);
  });

  test("a new level sends more rocks but does not change the speed", () => {
    const game = startFlight(repeatable());
    const random = repeatable();
    const speed = flightSpeed(game);
    expect(game.rocksInUse).toBe(readLevel(0).rocks);
    game.bonus = pointsPerLevel * 5;
    expect(flightSpeed(game)).toBe(speed);
    for (let step = 0; step < 30; step += 1) stepFlight(game, frame, random);
    expect(game.rocksInUse).toBe(flight.rockCount);
    expect(game.rocks.size.every((size) => size > 0)).toBe(true);
  });

  test("the sides are as dangerous as the middle", () => {
    const countHits = (x: number, y: number): number => {
      const game = startFlight(repeatable());
      const random = repeatable(11);
      steerShip(game, x, y);
      for (let step = 0; step < 60 * 240; step += 1) {
        game.life = 100;
        game.bullets.size.fill(0);
        stepFlight(game, frame, random);
      }
      return game.hits;
    };
    const middle = countHits(0, 2.5);
    for (const x of [-flight.halfWidth, flight.halfWidth]) {
      expect(countHits(x, 2.5)).toBeGreaterThan(middle * 0.75);
      expect(countHits(x, skyLimits.bottom)).toBeGreaterThan(middle * 0.75);
    }
  });

  test("a black rock breaks into three pieces, each into two, and only then disappears", () => {
    const game = startFlight(repeatable());
    const random = repeatable();
    game.distance = game.nextBlackRockAt;
    stepFlight(game, frame, random);
    clearSky(game);
    const { x, y, z, size } = game.blackRocks;
    size[0] = 1.5;
    z[0] = -40;

    const counts: number[] = [];
    const sizes = new Set<string>();
    while (counts.length < 20 && size.some((value) => value > 0)) {
      const target = size.indexOf(Math.max(...size));
      sizes.add((size[target] ?? 0).toFixed(2));
      game.blackHealth.fill(1);
      game.bullets.x[0] = x[target] ?? 0;
      game.bullets.y[0] = y[target] ?? 0;
      game.bullets.z[0] = z[target] ?? 0;
      game.bullets.size[0] = 1;
      stepFlight(game, 0.001, random);
      counts.push(size.filter((value) => value > 0).length);
    }
    expect(counts).toEqual([3, 4, 5, 6, 5, 4, 3, 2, 1, 0]);
    expect([...sizes]).toEqual(["1.50", "0.90", "0.54"]);
    expect(game.bonus).toBe(200);
  });

  test("a black rock takes twice as many hits and twice as much life", () => {
    const game = startFlight(repeatable());
    game.distance = game.nextBlackRockAt;
    stepFlight(game, frame, repeatable());
    const size = game.blackRocks.size[0] ?? 0;
    expect(game.blackHealth[0]).toBe(Math.ceil(size * 3) * 2);

    putAhead(game, game.blackRocks, -0.1);
    game.blackRocks.size[0] = 1;
    stepFlight(game, frame, repeatable());
    expect(game.lastDamage).toBe(28);
    expect(game.blackRocks.size[0]).toBe(0);
  });
});
