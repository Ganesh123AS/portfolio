import { memo, type ReactElement, type RefObject, useEffect, useEffectEvent, useRef } from "react";

import { type SkyGame, steerShip, stepFlight } from "@/core/games/sky-runner";
import { type Steering, useGameLoop } from "@/shared/game";
import type { ThemeColors } from "@/shared/theme";

import { createSkyView, type SkyView } from "../sky-view";

const keySpeed = 13;
const usualFrame = 1 / 60;
const slowFrame = 1 / 42;

export interface SkySceneProps {
  readonly game: RefObject<SkyGame | null>;
  readonly steering: RefObject<Steering>;
  readonly colors: ThemeColors;
  readonly isRunning: boolean;
  readonly onChange: (game: SkyGame) => void;
}

const SkyScene = ({ game, steering, colors, isRunning, onChange }: SkySceneProps): ReactElement => {
  const canvas = useRef<HTMLCanvasElement>(null);
  const view = useRef<SkyView>(null);
  const pace = useRef<number>(usualFrame);

  const draw = useEffectEvent(() => {
    if (game.current !== null) view.current?.draw(game.current);
  });

  useEffect(() => {
    const element = canvas.current;
    if (element === null) return;
    const created = createSkyView(element, colors);
    view.current = created;
    const observer = new ResizeObserver(([entry]) => {
      if (entry === undefined) return;
      created.resize(entry.contentRect.width, entry.contentRect.height);
      draw();
    });
    observer.observe(element);
    return () => {
      observer.disconnect();
      created.dispose();
      view.current = null;
    };
  }, [colors]);

  useGameLoop(isRunning, (seconds) => {
    const current = game.current;
    if (current === null) return;
    const { x, y } = steering.current;
    if (x !== 0 || y !== 0) {
      steerShip(
        current,
        current.goalX + x * keySpeed * seconds,
        current.goalY + y * keySpeed * seconds,
      );
    }
    stepFlight(current, seconds, Math.random);
    view.current?.draw(current);
    onChange(current);

    pace.current += (seconds - pace.current) * 0.02;
    if (pace.current > slowFrame) {
      view.current?.lowerQuality();
      pace.current = usualFrame;
    }
  });

  return <canvas ref={canvas} className="block size-full" />;
};

export default memo(SkyScene);
