import type { ReactElement } from "react";

import { Canvas } from "./canvas";

const rows = ["ppppp-l", "pplpp-p", "ppppl-p", "lpppp-p"] as const;

export const StaffDrawing = (): ReactElement => {
  return (
    <Canvas>
      {rows.map((row, line) => (
        <g key={line}>
          <circle cx={48} cy={42 + line * 52} r={18} className="fill-plate-ink" />
          <circle cx={48} cy={37 + line * 52} r={6} className="fill-plate-paper" />
          <path d={`M37 ${51 + line * 52}c3-10 19-10 22 0z`} className="fill-plate-paper" />
          {Array.from(row, (mark, day) => (
            <rect
              key={day}
              x={84 + day * 42}
              y={26 + line * 52}
              width={32}
              height={32}
              rx={mark === "l" ? 16 : 6}
              strokeWidth={3}
              className={
                mark === "p"
                  ? "fill-plate-ink"
                  : mark === "l"
                    ? "fill-plate-soft group-hover:scale-110 [transform-box:fill-box] [transform-origin:center]"
                    : "fill-none stroke-plate-ink"
              }
            />
          ))}
        </g>
      ))}
    </Canvas>
  );
};
