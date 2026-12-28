import { fieldSize, type SnakeGame } from "@/core/games/snake";
import type { ThemeColors } from "@/shared/theme";

export const cellSize = 30;
export const canvasSize = fieldSize * cellSize;

export function drawSnake(
  context: CanvasRenderingContext2D,
  game: SnakeGame,
  colors: ThemeColors,
): void {
  context.fillStyle = colors.surface;
  context.fillRect(0, 0, canvasSize, canvasSize);

  context.fillStyle = colors.line;
  context.beginPath();
  for (let line = 1; line < fieldSize; line += 1) {
    context.rect(line * cellSize, 0, 0.5, canvasSize);
    context.rect(0, line * cellSize, canvasSize, 0.5);
  }
  context.fill();

  context.fillStyle = colors.engrave;
  context.beginPath();
  for (const cell of game.body) {
    const x = (cell % fieldSize) * cellSize;
    const y = Math.floor(cell / fieldSize) * cellSize;
    context.roundRect(x + 1.5, y + 1.5, cellSize - 3, cellSize - 3, 8);
  }
  context.fill();

  const head = game.body[0] ?? 0;
  context.fillStyle = colors.onEngrave;
  context.beginPath();
  context.arc(
    ((head % fieldSize) + 0.5) * cellSize,
    (Math.floor(head / fieldSize) + 0.5) * cellSize,
    5,
    0,
    Math.PI * 2,
  );
  context.fill();

  if (game.food < 0) return;
  context.fillStyle = colors.stamp;
  context.beginPath();
  context.arc(
    ((game.food % fieldSize) + 0.5) * cellSize,
    (Math.floor(game.food / fieldSize) + 0.5) * cellSize,
    cellSize * 0.34,
    0,
    Math.PI * 2,
  );
  context.fill();
}
