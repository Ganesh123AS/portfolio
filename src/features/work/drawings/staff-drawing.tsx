import type { ReactElement } from "react";

import { Canvas } from "./canvas";

const rows = ["ppppp-l", "pplpp-p", "ppppl-p", "lpppp-p"] as const;

export function StaffDrawing(): ReactElement {
  return (
    <Canvas>
      {rows.map((row, line) => (
        <g key={line}>
          <circle cx={48} cy={42 + line * 52} r={18} className="fill-note-ink" />
          <circle cx={48} cy={37 + line * 52} r={6} className="fill-note-paper" />
          <path d={`M37 ${51 + line * 52}c3-10 19-10 22 0z`} className="fill-note-paper" />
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
                  ? "fill-note-ink"
                  : mark === "l"
                    ? "fill-marigold group-hover:scale-110 [transform-box:fill-box] [transform-origin:center]"
                    : "fill-none stroke-note-ink"
              }
            />
          ))}
        </g>
      ))}
    </Canvas>
  );
}
