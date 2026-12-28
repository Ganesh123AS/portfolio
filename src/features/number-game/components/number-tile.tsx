import { cn } from "cn";
import { memo, type ReactElement } from "react";

import { rowCount } from "@/core/games/number-merge";

export interface NumberTileProps {
  readonly value: number;
  readonly column: number;
  readonly row: number;
  readonly isDropped?: boolean;
  readonly isChosen?: boolean;
}

const strengthOf = (value: number): string => `${Math.min(100, Math.log2(value) * 11)}%`;

const NumberTileFace = ({
  value,
  column,
  row,
  isDropped = false,
  isChosen = false,
}: NumberTileProps): ReactElement => (
  <span
    aria-hidden="true"
    className="number-place pointer-events-none absolute top-0 left-0 p-1 motion-safe:transition-transform motion-safe:duration-150"
    style={{ transform: `translate(${column * 100}%, ${(rowCount - row) * 100}%)` }}
  >
    <span
      key={value}
      className={cn(
        "merge-tile grid size-full place-items-center rounded-lg font-display text-2xl font-bold tabular-nums sm:text-3xl",
        isDropped ? "tile-drop" : "motion-safe:animate-in motion-safe:zoom-in-75",
        value >= 1000 && "text-lg sm:text-xl",
        value >= 128 ? "text-on-panel" : "text-ink",
        isChosen && "outline-4 outline-ink",
      )}
      style={{ ["--strength" as string]: strengthOf(value) }}
    >
      {value}
    </span>
  </span>
);

export const NumberTile = memo(NumberTileFace);
