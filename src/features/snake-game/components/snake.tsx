import { type ReactElement, useRef } from "react";
import { useTranslation } from "react-i18next";

import {
  secondsPerStep,
  type SnakeGame,
  startSnake,
  stepSnake,
  turnSnake,
} from "@/core/games/snake";
import { GameCanvas, GameStage, useDirections, useGameSession } from "@/shared/game";

import { canvasSize, drawSnake } from "../draw-snake";

export const Snake = (): ReactElement => {
  const { t } = useTranslation("games");
  const game = useRef<SnakeGame>(null);
  const waited = useRef<number>(0);
  const session = useGameSession("snake", (difficulty) => {
    game.current = startSnake(Math.random, difficulty);
    waited.current = 0;
  });
  const isPlaying = session.phase === "playing";
  const swipe = useDirections({
    isActive: isPlaying,
    isRepeatable: true,
    onDirection: (direction) => {
      if (game.current !== null) turnSnake(game.current, direction);
    },
  });

  const step = (seconds: number): boolean => {
    const current = game.current;
    if (current === null) return false;
    let hasMoved = false;
    waited.current += seconds;
    while (waited.current >= secondsPerStep(current) && !current.isOver) {
      waited.current -= secondsPerStep(current);
      stepSnake(current, Math.random);
      hasMoved = true;
    }
    if (!hasMoved) return false;
    if (current.isOver) session.finish(current.score);
    else session.setScore(current.score);
    return true;
  };

  return (
    <GameStage session={session}>
      <GameCanvas
        width={canvasSize}
        height={canvasSize}
        label={t("snake.board")}
        isRunning={isPlaying}
        onStep={step}
        onDraw={(context, colors) => {
          game.current ??= startSnake(Math.random);
          drawSnake(context, game.current, colors);
        }}
        {...swipe}
      />
    </GameStage>
  );
};
