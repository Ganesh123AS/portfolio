import { type PointerEvent, type ReactElement, useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";

import {
  type BrickGame,
  brickRules,
  court,
  movePaddle,
  serveBall,
  startBricks,
  stepBricks,
} from "@/core/games/brick-breaker";
import { GameCanvas, GameCounter, GameStage, useGameSession, useSteering } from "@/shared/game";

import { createBrickPainter, type DrawBricks } from "../draw-bricks";

const slice = 1 / 120;
const paddleSpeed = 620;

export const BrickBreaker = (): ReactElement => {
  const { t } = useTranslation("games");
  const game = useRef<BrickGame>(null);
  const waited = useRef<number>(0);
  const painter = useRef<DrawBricks>(null);
  const drawnPaddle = useRef<number>(-1);
  const [lives, setLives] = useState<number>(3);
  const [level, setLevel] = useState<number>(1);
  const session = useGameSession("brick-breaker", (difficulty) => {
    game.current = startBricks(difficulty);
    waited.current = 0;
  });
  const livesToStart = brickRules[session.difficulty ?? "medium"].lives;
  const isPlaying = session.phase === "playing";
  const steering = useSteering(isPlaying);

  useEffect(() => {
    if (!isPlaying) return;
    const serve = (event: KeyboardEvent): void => {
      if (event.code !== "Space" || game.current === null) return;
      event.preventDefault();
      serveBall(game.current);
    };
    window.addEventListener("keydown", serve);
    return () => {
      window.removeEventListener("keydown", serve);
    };
  }, [isPlaying]);

  const step = (seconds: number): boolean => {
    const current = game.current;
    if (current === null) return false;
    waited.current += seconds;
    while (waited.current >= slice) {
      waited.current -= slice;
      const push = steering.current.x * paddleSpeed * slice;
      if (push !== 0) movePaddle(current, current.paddleX + push);
      stepBricks(current, slice);
    }
    setLives(current.lives);
    setLevel(current.level);
    if (current.lives === 0) session.finish(current.score);
    else session.setScore(current.score);
    return !current.isServing || current.paddleX !== drawnPaddle.current;
  };

  const follow = ({ currentTarget, clientX }: PointerEvent<HTMLCanvasElement>): void => {
    if (game.current === null) return;
    const { left, width } = currentTarget.getBoundingClientRect();
    movePaddle(game.current, ((clientX - left) / width) * court.width);
  };

  return (
    <GameStage
      session={session}
      className="max-w-md"
      status={
        <>
          <GameCounter label={t("bricks.level")} value={level} />
          <GameCounter
            label={t("bricks.lives")}
            value={session.phase === "ready" ? livesToStart : lives}
          />
        </>
      }
    >
      <GameCanvas
        width={court.width}
        height={court.height}
        label={t("bricks.board")}
        isRunning={isPlaying}
        className="cursor-none"
        onStep={step}
        onDraw={(context, colors) => {
          game.current ??= startBricks();
          painter.current ??= createBrickPainter();
          painter.current(context, game.current, colors);
          drawnPaddle.current = game.current.paddleX;
        }}
        onPointerMove={follow}
        onPointerDown={(event) => {
          follow(event);
          if (game.current !== null) serveBall(game.current);
        }}
      />
    </GameStage>
  );
};
