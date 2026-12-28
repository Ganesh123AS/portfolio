import {
  ballRadius,
  brick,
  brickColumns,
  type BrickGame,
  court,
  paddle,
} from "@/core/games/brick-breaker";
import type { ThemeColors } from "@/shared/theme";

function drawRow(context: CanvasRenderingContext2D, game: BrickGame, strength: number): void {
  context.beginPath();
  for (let index = 0; index < game.bricks.length; index += 1) {
    if (game.bricks[index] !== strength) continue;
    const column = index % brickColumns;
    const row = Math.floor(index / brickColumns);
    context.roundRect(
      brick.left + column * (brick.width + brick.gap),
      brick.top + row * (brick.height + brick.gap),
      brick.width,
      brick.height,
      5,
    );
  }
  context.fill();
}

export function drawBricks(
  context: CanvasRenderingContext2D,
  game: BrickGame,
  colors: ThemeColors,
): void {
  context.fillStyle = colors.surface;
  context.fillRect(0, 0, court.width, court.height);

  context.fillStyle = colors.panel;
  drawRow(context, game, 1);
  context.fillStyle = colors.hold;
  drawRow(context, game, 2);

  context.fillStyle = colors.engrave;
  context.beginPath();
  context.roundRect(
    game.paddleX - paddle.width / 2,
    paddle.top,
    paddle.width,
    paddle.height,
    paddle.height / 2,
  );
  context.fill();

  context.fillStyle = colors.ink;
  context.beginPath();
  context.arc(game.ballX, game.ballY, ballRadius, 0, Math.PI * 2);
  context.fill();
}
