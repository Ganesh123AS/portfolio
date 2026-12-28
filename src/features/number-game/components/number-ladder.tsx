import { cn } from "cn";
import type { ReactElement } from "react";

import { goalValue } from "@/core/games/number-merge";

import { colorNumber } from "./number-face";

const steps = Array.from({ length: Math.log2(goalValue) }, (_, step) => 2 ** (step + 1));

export interface NumberLadderProps {
  readonly highest: number;
}

export const NumberLadder = ({ highest }: NumberLadderProps): ReactElement => (
  <ol aria-hidden="true" className="grid grow grid-cols-11 gap-1">
    {steps.map((value) => (
      <li
        key={value}
        data-reached={value <= highest}
        className={cn(
          "ladder-step h-2 rounded-full",
          value === highest && "ladder-top",
          value > highest && "opacity-25",
        )}
        style={colorNumber(value)}
      />
    ))}
  </ol>
);
