import type { CSSProperties, ReactElement } from "react";

import type { Join } from "@/core/games/number-merge";

import { NumberFace } from "./number-face";
import { placeAt } from "./number-tile";

export interface JoiningNumbersProps {
  readonly join: Join;
}

export const JoiningNumbers = ({ join: { target, parts } }: JoiningNumbersProps): ReactElement => (
  <span aria-hidden="true" className="pointer-events-none absolute inset-0 z-10">
    {parts.map(({ id, value, column, row }) => {
      const style = {
        transform: placeAt(column, row),
        "--to-x": `${(target.column - column) * 100}%`,
        "--to-y": `${(row - target.row) * 100}%`,
      } as CSSProperties;
      return (
        <span key={id} className="number-place tile-join absolute top-0 left-0 p-1" style={style}>
          <NumberFace value={value} />
        </span>
      );
    })}
    <span
      className="number-place absolute top-0 left-0"
      style={{ transform: placeAt(target.column, target.row) }}
    >
      <span className="tile-gain grid size-full place-items-center font-display text-xl font-bold text-ink">
        +{target.value}
      </span>
    </span>
  </span>
);
