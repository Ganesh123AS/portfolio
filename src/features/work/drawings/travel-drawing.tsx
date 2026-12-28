import type { ReactElement } from "react";

import { Canvas } from "./canvas";

export const TravelDrawing = (): ReactElement => {
  return (
    <Canvas>
      <circle cx={302} cy={74} r={36} className="fill-plate-soft group-hover:-translate-y-3" />
      <path d="M0 240 84 104l42 58 62-104 84 128 38-46 90 100z" className="fill-plate-ink" />
      <path
        d="m188 58 30 46-18 10-14-12-20 12-8-6zM84 104l16 22-14 8-14-8z"
        className="fill-plate-paper"
      />
      <path d="M0 240c90-40 150-30 220-16s120 0 180-22v38z" className="fill-plate-mid" />
      <path
        d="M24 92C110 6 250 0 372 40"
        strokeWidth={3}
        strokeDasharray="3 9"
        strokeLinecap="round"
        className="stroke-plate-ink"
      />
      <g className="group-hover:translate-x-[86px] group-hover:translate-y-[-14px]">
        <path
          d="m150 34 40-8c12-2 20 2 21 6s-6 9-17 11l-40 8-22 19-9 2 10-22-18 3-7 9-7 1 3-17-9-14 7-1 10 6 18-4-17-16 9-2z"
          className="fill-plate-ink"
        />
      </g>
    </Canvas>
  );
};
