import { cn } from "cn";
import { type PointerEvent, type ReactElement, useEffect, useEffectEvent, useRef } from "react";

import { type ThemeColors, useTheme } from "@/shared/theme";

import { useGameLoop } from "./use-game-loop";

const sharpest = 2;

export interface GameCanvasProps {
  readonly width: number;
  readonly height: number;
  readonly label: string;
  readonly isRunning: boolean;
  readonly className?: string;
  readonly onStep: (seconds: number) => boolean;
  readonly onDraw: (context: CanvasRenderingContext2D, colors: ThemeColors) => void;
  readonly onPointerDown?: (event: PointerEvent<HTMLCanvasElement>) => void;
  readonly onPointerMove?: (event: PointerEvent<HTMLCanvasElement>) => void;
}

export const GameCanvas = ({
  width,
  height,
  label,
  isRunning,
  className,
  onStep,
  onDraw,
  ...pointer
}: GameCanvasProps): ReactElement => {
  const canvas = useRef<HTMLCanvasElement>(null);
  const context = useRef<CanvasRenderingContext2D>(null);
  const { colors } = useTheme();

  const paint = useEffectEvent(() => {
    if (context.current !== null) onDraw(context.current, colors);
  });

  useEffect(() => {
    const element = canvas.current;
    if (element === null) return;
    const ratio = Math.min(sharpest, window.devicePixelRatio);
    element.width = width * ratio;
    element.height = height * ratio;
    context.current = element.getContext("2d", { alpha: false });
    context.current?.scale(ratio, ratio);
    paint();
  }, [width, height]);

  useEffect(() => {
    paint();
  }, [colors, isRunning]);

  useGameLoop(isRunning, (seconds) => {
    if (onStep(seconds) && context.current !== null) onDraw(context.current, colors);
  });

  return (
    <div role="img" aria-label={label}>
      <canvas
        ref={canvas}
        className={cn("block w-full touch-none select-none", className)}
        style={{ aspectRatio: `${width} / ${height}` }}
        {...pointer}
      />
    </div>
  );
};
