import { memo, type ReactElement, type RefObject, useEffect, useEffectEvent, useRef } from "react";

import {
  type BattleGame,
  changeZoom,
  moveScope,
  reloadGun,
  stepBattle,
  switchGun,
  takeGun,
  turnPlayer,
} from "@/core/games/battle";
import { useGameLoop } from "@/shared/game";
import type { ThemeColors } from "@/shared/theme";

import { type BattleView, createBattleView } from "../battle-view";
import { drawMap, mapPixels } from "../draw-map";
import { type Controls, readAxis, takeLook, takeWishes, type Wish } from "../use-controls";

const keyTurn = 2.1;
const keyTilt = 1;
const usualFrame = 1 / 60;
const slowFrame = 1 / 42;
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
  const canvas = useRef<HTMLCanvasElement>(null);
  const map = useRef<HTMLCanvasElement>(null);
  const view = useRef<BattleView>(null);
  const pace = useRef<number>(usualFrame);
  const mapIn = useRef<number>(0);

  const paintMap = (current: BattleGame): void => {
    const context = map.current?.getContext("2d");
    if (context) drawMap(context, current, colors);
  };

  const draw = useEffectEvent(() => {
    if (game.current === null) return;
    view.current?.draw(game.current);
    paintMap(game.current);
  });

  useEffect(() => {
    const element = canvas.current;
    if (element === null) return;
    const created = createBattleView(element, colors);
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
        isFiring: orders.mouseFires || orders.touchFires || orders.held.has("Space"),
        isAiming: orders.mouseAims,
        isTouch: orders.isTouch,
      },
      seconds,
      Math.random,
    );
    view.current?.draw(current);
    onChange(current);

    mapIn.current -= seconds;
    if (mapIn.current <= 0) {
      mapIn.current = mapEvery;
      paintMap(current);
    }
    pace.current += (seconds - pace.current) * 0.02;
    if (pace.current > slowFrame) {
      view.current?.lowerQuality();
      pace.current = usualFrame;
    }
  });

  return (
    <>
      <canvas ref={canvas} className="block size-full" />
      <canvas
        ref={map}
        width={mapPixels.width}
        height={mapPixels.height}
        className="pointer-events-none absolute right-3 bottom-3 h-36 w-auto rounded-lg border-2 opacity-90 sm:h-48 pointer-coarse:right-auto pointer-coarse:bottom-34 pointer-coarse:left-3 pointer-coarse:h-28"
      />
    </>
  );
};

export default memo(BattleScene);
