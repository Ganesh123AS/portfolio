import { type RefObject, useEffect, useEffectEvent, useRef } from "react";

import type { ThemeColors } from "@/shared/theme";

import { useGameLoop } from "./use-game-loop";

const usualFrame = 1 / 60;
const slowFrame = 1 / 42;

export interface SceneView<Game> {
  readonly draw: (game: Game) => void;
  readonly resize: (width: number, height: number) => void;
  readonly lowerQuality: () => void;
  readonly dispose: () => void;
}

export interface SceneOptions<Game> {
  readonly game: RefObject<Game | null>;
  readonly colors: ThemeColors;
  readonly isRunning: boolean;
  readonly createView: (canvas: HTMLCanvasElement, colors: ThemeColors) => SceneView<Game>;
  readonly advance: (game: Game, seconds: number) => void;
  readonly afterDraw: (game: Game, seconds: number) => void;
  readonly afterResize?: (game: Game) => void;
}

export function useSceneView<Game>(
  options: SceneOptions<Game>,
): RefObject<HTMLCanvasElement | null> {
  const { game, colors, isRunning, createView } = options;
  const canvas = useRef<HTMLCanvasElement>(null);
  const view = useRef<SceneView<Game>>(null);
  const pace = useRef<number>(usualFrame);

  const redraw = useEffectEvent(() => {
    if (game.current === null) return;
    view.current?.draw(game.current);
    options.afterResize?.(game.current);
  });

  useEffect(() => {
    const element = canvas.current;
    if (element === null) return;
    const created = createView(element, colors);
    view.current = created;
    const observer = new ResizeObserver(([entry]) => {
      if (entry === undefined) return;
      created.resize(entry.contentRect.width, entry.contentRect.height);
      redraw();
    });
    observer.observe(element);
    return () => {
      observer.disconnect();
      created.dispose();
      view.current = null;
    };
  }, [colors, createView]);

  useGameLoop(isRunning, (seconds) => {
    const current = game.current;
    if (current === null) return;
    options.advance(current, seconds);
    view.current?.draw(current);
    options.afterDraw(current, seconds);
    pace.current += (seconds - pace.current) * 0.02;
    if (pace.current > slowFrame) {
      view.current?.lowerQuality();
      pace.current = usualFrame;
    }
  });

  return canvas;
}
