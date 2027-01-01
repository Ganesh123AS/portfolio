import { memo, type ReactElement, type RefObject, useRef } from "react";

import {
  type BattleGame,
  changeZoom,
  jump,
  moveScope,
  reloadGun,
  ride,
  stepBattle,
  switchGun,
  takeGun,
  turnPlayer,
  useDrink,
  useMedkit,
} from "@/core/games/battle";
import { useSceneView } from "@/shared/game";
import type { ThemeColors } from "@/shared/theme";

import { createBattleView } from "../battle-view";
import { createMapPainter, type DrawMap, mapPixels } from "../draw-map";
import { type Controls, readAxis, takeLook, takeWishes, type Wish } from "../use-controls";

const keyTurn = 2.1;
const keyTilt = 1;
const mapEvery = 0.1;

const answers: Readonly<Record<Wish, (game: BattleGame) => void>> = {
  reload: reloadGun,
  switch: (game) => {
    switchGun(game);
  },
  first: (game) => {
    switchGun(game, 0);
  },
  second: (game) => {
    switchGun(game, 1);
  },
  take: takeGun,
  ride,
  jump,
  medkit: useMedkit,
  drink: useDrink,
  scope: moveScope,
  closer: (game) => {
    changeZoom(game, 1);
  },
  wider: (game) => {
    changeZoom(game, -1);
  },
};

export interface BattleSceneProps {
  readonly game: RefObject<BattleGame | null>;
  readonly controls: RefObject<Controls>;
  readonly colors: ThemeColors;
  readonly isRunning: boolean;
  readonly onChange: (game: BattleGame) => void;
}

const BattleScene = ({
  game,
  controls,
  colors,
  isRunning,
  onChange,
}: BattleSceneProps): ReactElement => {
  const map = useRef<HTMLCanvasElement>(null);
  const mapIn = useRef<number>(0);
  const painter = useRef<DrawMap>(null);

  const paintMap = (current: BattleGame): void => {
    const context = map.current?.getContext("2d");
    if (!context) return;
    painter.current ??= createMapPainter();
    painter.current(context, current, colors);
  };

  const canvas = useSceneView({
    game,
    colors,
    isRunning,
    createView: createBattleView,
    advance: (current, seconds) => {
      const orders = controls.current;
      const look = takeLook(orders);
      const calm = 1 / current.zoom;
      turnPlayer(
        current,
        -(look.x + readAxis(orders, "ArrowRight", "ArrowLeft") * keyTurn * seconds) * calm,
        (readAxis(orders, "ArrowUp", "ArrowDown") * keyTilt * seconds - look.y) * calm,
      );
      for (const wish of takeWishes(orders)) answers[wish](current);
      stepBattle(
        current,
        {
          moveX: orders.stickX + readAxis(orders, "KeyD", "KeyA"),
          moveY: orders.stickY + readAxis(orders, "KeyW", "KeyS"),
          isFiring: orders.mouseFires || orders.touchFires || orders.held.has("KeyX"),
          isAiming: orders.mouseAims,
          isTouch: orders.isTouch,
          isRunning: orders.held.has("KeyP") || orders.held.has("ShiftLeft") || orders.touchRuns,
        },
        seconds,
        Math.random,
      );
    },
    afterDraw: (current, seconds) => {
      onChange(current);
      mapIn.current -= seconds;
      if (mapIn.current <= 0) {
        mapIn.current = mapEvery;
        paintMap(current);
      }
    },
    afterResize: paintMap,
  });

  return (
    <>
      <canvas ref={canvas} className="block size-full" />
      <canvas
        ref={map}
        width={mapPixels.width}
        height={mapPixels.height}
        className="pointer-events-none absolute right-3 bottom-3 h-28 w-auto rounded-lg border-2 opacity-90 sm:h-40 pointer-coarse:right-auto pointer-coarse:bottom-34 pointer-coarse:left-3 pointer-coarse:h-22"
      />
    </>
  );
};

export default memo(BattleScene);
