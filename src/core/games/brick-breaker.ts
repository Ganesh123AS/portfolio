import type { Difficulty } from "./games";

export const court = { width: 480, height: 600 } as const;
export const paddle = { width: 92, height: 14, top: 560 } as const;
export const ballRadius = 8;
export const brick = { width: 52, height: 20, gap: 6, top: 70, left: 11 } as const;
export const brickColumns = 8;
const brickRows = 5;

export interface BrickRules {
  readonly lives: number;
  readonly speed: number;
}

export const brickRules: Readonly<Record<Difficulty, BrickRules>> = {
  easy: { lives: 5, speed: 0.8 },
  medium: { lives: 3, speed: 1 },
  hard: { lives: 2, speed: 1.25 },
};

export interface BrickGame {
  readonly difficulty: Difficulty;
  readonly bricks: Uint8Array;
  left: number;
  paddleX: number;
  ballX: number;
  ballY: number;
  speedX: number;
  speedY: number;
  level: number;
  lives: number;
  score: number;
  isServing: boolean;
}

function fillBricks(game: BrickGame): void {
  game.left = 0;
  for (let index = 0; index < game.bricks.length; index += 1) {
    const row = Math.floor(index / brickColumns);
    const isGap = game.level % 2 === 0 && (row + index) % 3 === 0;
    const strength = isGap ? 0 : row === 0 || row < game.level - 2 ? 2 : 1;
    game.bricks[index] = strength;
    if (strength > 0) game.left += 1;
  }
}

function holdBall(game: BrickGame): void {
  game.isServing = true;
  game.speedX = 0;
  game.speedY = 0;
  game.ballX = game.paddleX;
  game.ballY = paddle.top - ballRadius;
}

export function startBricks(difficulty: Difficulty = "medium"): BrickGame {
  const game: BrickGame = {
    difficulty,
    bricks: new Uint8Array(brickColumns * brickRows),
    left: 0,
    paddleX: court.width / 2,
    ballX: 0,
    ballY: 0,
    speedX: 0,
    speedY: 0,
    level: 1,
    lives: brickRules[difficulty].lives,
    score: 0,
    isServing: true,
  };
  fillBricks(game);
  holdBall(game);
  return game;
}

export function ballSpeed({ difficulty, level }: BrickGame): number {
  return Math.min(620, 360 + level * 40) * brickRules[difficulty].speed;
}

export function movePaddle(game: BrickGame, x: number): void {
  const half = paddle.width / 2;
  game.paddleX = Math.min(court.width - half, Math.max(half, x));
  if (game.isServing) game.ballX = game.paddleX;
}

export function serveBall(game: BrickGame): void {
  if (!game.isServing) return;
  game.isServing = false;
  game.speedX = ballSpeed(game) * 0.35;
  game.speedY = -Math.sqrt(ballSpeed(game) ** 2 - game.speedX ** 2);
}

function bounceFromWalls(game: BrickGame): void {
  if (game.ballX < ballRadius) game.speedX = Math.abs(game.speedX);
  if (game.ballX > court.width - ballRadius) game.speedX = -Math.abs(game.speedX);
  if (game.ballY < ballRadius) game.speedY = Math.abs(game.speedY);
}

function bounceFromPaddle(game: BrickGame): void {
  const reach = paddle.width / 2 + ballRadius;
  const offset = (game.ballX - game.paddleX) / reach;
  const isLevel = game.ballY + ballRadius >= paddle.top && game.ballY < paddle.top + paddle.height;
  if (game.speedY <= 0 || !isLevel || Math.abs(offset) > 1) return;
  const angle = offset * (Math.PI / 3);
  game.speedX = ballSpeed(game) * Math.sin(angle);
  game.speedY = -ballSpeed(game) * Math.cos(angle);
}

function hitBrick(game: BrickGame): void {
  const column = Math.floor((game.ballX - brick.left) / (brick.width + brick.gap));
  const row = Math.floor((game.ballY - brick.top) / (brick.height + brick.gap));
  for (let nearRow = row - 1; nearRow <= row + 1; nearRow += 1) {
    for (let nearColumn = column - 1; nearColumn <= column + 1; nearColumn += 1) {
      if (nearRow < 0 || nearRow >= brickRows) continue;
      if (nearColumn < 0 || nearColumn >= brickColumns) continue;
      const index = nearRow * brickColumns + nearColumn;
      const strength = game.bricks[index] ?? 0;
      if (strength === 0) continue;
      const left = brick.left + nearColumn * (brick.width + brick.gap);
      const top = brick.top + nearRow * (brick.height + brick.gap);
      const nearX = Math.min(left + brick.width, Math.max(left, game.ballX));
      const nearY = Math.min(top + brick.height, Math.max(top, game.ballY));
      const awayX = game.ballX - nearX;
      const awayY = game.ballY - nearY;
      if (awayX * awayX + awayY * awayY > ballRadius * ballRadius) continue;
      if (Math.abs(awayX) > Math.abs(awayY)) {
        game.speedX = Math.sign(awayX) * Math.abs(game.speedX);
      } else {
        game.speedY = (Math.sign(awayY) || -Math.sign(game.speedY)) * Math.abs(game.speedY);
      }
      game.bricks[index] = strength - 1;
      if (strength === 1) game.left -= 1;
      game.score += 10;
      return;
    }
  }
}

export function stepBricks(game: BrickGame, seconds: number): void {
  if (game.isServing || game.lives === 0) return;
  game.ballX += game.speedX * seconds;
  game.ballY += game.speedY * seconds;
  bounceFromWalls(game);
  bounceFromPaddle(game);
  hitBrick(game);
  if (game.left === 0) {
    game.level += 1;
    fillBricks(game);
    holdBall(game);
  } else if (game.ballY > court.height + ballRadius) {
    game.lives -= 1;
    holdBall(game);
  }
}
