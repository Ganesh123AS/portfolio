import { expect, test } from "vitest";

import { startBattle } from "@/core/games/battle";
import { readBattleLevel } from "@/core/games/battle-levels";
import { ballSpeed, startBricks } from "@/core/games/brick-breaker";
import { difficulties, type Difficulty } from "@/core/games/games";
import { memoryRules, scoreTurns } from "@/core/games/memory-match";
import { landNumber, secondsToFall, settleStep, startMerge } from "@/core/games/number-merge";
import { readLevel } from "@/core/games/sky-levels";
import { startFlight, stepFlight } from "@/core/games/sky-runner";
import { secondsPerStep, startSnake } from "@/core/games/snake";
import { mistakeShare } from "@/core/games/tic-tac-toe";

const middle = (): number => 0.5;

const loseLife = (difficulty: Difficulty): number => {
  const game = startFlight(middle, difficulty);
  game.rocks.x.fill(100);
  game.rocks.x[0] = game.shipX;
  game.rocks.y[0] = game.shipY;
  game.rocks.z[0] = -0.1;
  game.rocks.size[0] = 1;
  stepFlight(game, 1 / 60, middle);
  return game.lastDamage;
};

const dropsToSecondBonus = (difficulty: Difficulty): number => {
  let game = startMerge(middle, difficulty);
  while (game.bonuses < 2 && game.drops < 100) {
    game = landNumber({ ...game, tiles: [] }, middle);
    while (game.isSettling) game = settleStep(game);
  }
  return game.drops;
};

test.each<[string, (difficulty: Difficulty) => number]>([
  ["battle: bots see further", (mode) => readBattleLevel(20, mode).sight],
  ["battle: bots react faster", (mode) => -readBattleLevel(20, mode).reaction],
  ["battle: bots shoot better", (mode) => readBattleLevel(5, mode).accuracy],
  ["battle: bots hurt more", (mode) => readBattleLevel(5, mode).damage],
  ["sky runner: rocks are tougher", (mode) => readLevel(0, mode).toughness],
  ["sky runner: more rocks are aimed", (mode) => readLevel(9000, mode).aimed],
  ["sky runner: a crash hurts more", loseLife],
  ["tic-tac-toe: fewer mistakes", (mode) => -mistakeShare[mode]],
  ["memory match: cards close sooner", (mode) => -memoryRules[mode].lookingTime],
  ["memory match: extra turns cost more", (mode) => -scoreTurns(12, mode)],
  ["number merge: numbers fall faster", (mode) => -secondsToFall(startMerge(middle, mode))],
  ["number merge: a bonus comes later", dropsToSecondBonus],
  ["snake: moves faster", (mode) => -secondsPerStep(startSnake(middle, mode))],
  ["brick breaker: the ball is faster", (mode) => ballSpeed(startBricks(mode))],
  ["brick breaker: fewer lives", (mode) => -startBricks(mode).lives],
])("%s in every harder mode", (_name, measure) => {
  const [easy = 0, medium = 0, hard = 0] = difficulties.map(measure);
  expect(easy).toBeLessThan(medium);
  expect(medium).toBeLessThan(hard);
});

test("a battle remembers its mode", () => {
  expect(startBattle(middle, "hard").difficulty).toBe("hard");
});
