import { cn } from "cn";
import { type CSSProperties, memo, type ReactElement } from "react";

import { rowCount } from "@/core/games/number-merge";

import { NumberFace } from "./number-face";

export interface NumberTileProps {
  readonly value: number;
  readonly column: number;
  readonly row: number;
  readonly drop?: CSSProperties | undefined;
  readonly isJoined?: boolean;
  readonly isChosen?: boolean;
}

export const placeAt = (column: number, row: number): string =>
  `translate(${column * 100}%, ${(rowCount - row) * 100}%)`;

const NumberTileView = ({
  value,
  column,
  row,
  drop,
  isJoined = false,
  isChosen = false,
}: NumberTileProps): ReactElement => (
  <span
    aria-hidden="true"
    className={cn(
      "number-place number-glide pointer-events-none absolute top-0 left-0",
      drop && "tile-slide",
    )}
    style={{ transform: placeAt(column, row), ...drop }}
  >
    <span className={cn("block size-full p-1", drop && "tile-drop")}>
      <NumberFace
        key={value}
        value={value}
        className={cn(isJoined && "tile-pop", isChosen && "outline-4 outline-ink")}
      />
    </span>
  </span>
);

export const NumberTile = memo(NumberTileView);
