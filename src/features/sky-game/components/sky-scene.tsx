import { memo, type ReactElement, type RefObject } from "react";

import { type SkyGame, steerShip, stepFlight } from "@/core/games/sky-runner";
import { type Steering, useSceneView } from "@/shared/game";
import type { ThemeColors } from "@/shared/theme";

import { createSkyView } from "../sky-view";

const keySpeed = 13;

export interface SkySceneProps {
  readonly game: RefObject<SkyGame | null>;
  readonly steering: RefObject<Steering>;
  readonly colors: ThemeColors;
  readonly isRunning: boolean;
  readonly onChange: (game: SkyGame) => void;
}

const SkyScene = ({ game, steering, colors, isRunning, onChange }: SkySceneProps): ReactElement => {
  const canvas = useSceneView({
    game,
    colors,
    isRunning,
    createView: createSkyView,
    advance: (current, seconds) => {
      const { x, y } = steering.current;
      if (x !== 0 || y !== 0) {
        steerShip(
          current,
          current.goalX + x * keySpeed * seconds,
          current.goalY + y * keySpeed * seconds,
        );
      }
      stepFlight(current, seconds, Math.random);
    },
    afterDraw: onChange,
  });

  return <canvas ref={canvas} className="block size-full" />;
};

export default memo(SkyScene);
