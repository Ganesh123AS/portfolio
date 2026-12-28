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

function drawWall(context: CanvasRenderingContext2D, game: BrickGame, colors: ThemeColors): void {
  context.fillStyle = colors.surface;
  context.fillRect(0, 0, court.width, court.height);
  context.fillStyle = colors.panel;
  drawRow(context, game, 1);
  context.fillStyle = colors.hold;
  drawRow(context, game, 2);
}

function describeWall({ bricks }: BrickGame): number {
  let hash = 0;
  for (const strength of bricks) hash = (hash * 3 + strength) % 4294967291;
  return hash;
}

export type DrawBricks = (
  context: CanvasRenderingContext2D,
  game: BrickGame,
  colors: ThemeColors,
) => void;

export function createBrickPainter(): DrawBricks {
  const layer = document.createElement("canvas");
  let drawnWall: number | undefined;
  let drawnColors: ThemeColors | undefined;

  return (context, game, colors) => {
    const wall = describeWall(game);
    if (wall !== drawnWall || colors !== drawnColors || layer.width !== context.canvas.width) {
      layer.width = context.canvas.width;
      layer.height = context.canvas.height;
      const layerContext = layer.getContext("2d", { alpha: false });
      layerContext?.scale(layer.width / court.width, layer.height / court.height);
      if (layerContext) drawWall(layerContext, game, colors);
      drawnWall = wall;
      drawnColors = colors;
    }
    context.drawImage(layer, 0, 0, court.width, court.height);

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
  };
}
