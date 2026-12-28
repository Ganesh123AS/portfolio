import type { CSSProperties, ReactElement, Ref } from "react";

import { rowCount } from "@/core/games/number-merge";

import { NumberTile } from "./number-tile";

export interface FallingNumberProps {
  readonly ref?: Ref<HTMLSpanElement>;
  readonly value: number;
  readonly column: number;
  readonly height: number;
  readonly seconds: number;
  readonly isMoving: boolean;
  readonly onLand: () => void;
}

export const FallingNumber = ({
  ref,
  value,
  column,
  height,
  seconds,
  isMoving,
  onLand,
}: FallingNumberProps): ReactElement => {
  const rows = Math.max(0, rowCount - height);
  const style = {
    "--fall": `${(rows / (rowCount + 1)) * 100}%`,
    animationDuration: `${(seconds * Math.max(1, rows)) / rowCount}s`,
    animationPlayState: isMoving ? "running" : "paused",
  } as CSSProperties;
  return (
    <span
      ref={ref}
      className="tile-fall pointer-events-none absolute inset-0"
      style={style}
      onAnimationEnd={(event) => {
        if (event.target === event.currentTarget) onLand();
      }}
    >
      <span className="tile-arrive absolute inset-0">
        <NumberTile value={value} column={column} row={rowCount} />
      </span>
    </span>
  );
};
