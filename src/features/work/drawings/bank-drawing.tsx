import type { ReactElement } from "react";

import { Canvas } from "./canvas";

export const BankDrawing = (): ReactElement => {
  return (
    <Canvas>
      <rect x={30} y={18} width={340} height={204} rx={10} className="fill-plate-ink" />
      <circle cx={48} cy={35} r={4} className="fill-plate-soft" />
      <circle cx={62} cy={35} r={4} className="fill-plate-soft" />
      <circle cx={76} cy={35} r={4} className="fill-plate-soft" />
      {[62, 84, 106, 128].map((y, index) => (
        <rect
          key={y}
          x={46}
          y={y}
          width={index === 1 ? 62 : 48}
          height={10}
          rx={5}
          className={index === 1 ? "fill-plate-soft" : "fill-plate-paper/25"}
        />
      ))}
      <rect x={126} y={56} width={228} height={70} rx={6} className="fill-plate-paper/10" />
      {[24, 38, 30, 48, 42, 58, 50].map((height, index) => (
        <rect
          key={index}
          x={142 + index * 29}
          y={118 - height}
          width={18}
          height={height}
          rx={2}
          className="origin-[0_118px] fill-plate-mid group-hover:scale-y-105"
        />
      ))}
      <rect x={126} y={136} width={108} height={70} rx={6} className="fill-plate-soft" />
      <path d="M142 160h50M142 174h74M142 188h32" strokeWidth={6} className="stroke-plate-ink" />
      <rect
        x={246}
        y={136}
        width={108}
        height={70}
        rx={6}
        strokeWidth={2}
        strokeDasharray="6 5"
        className="stroke-plate-paper/50"
      />
      <g className="translate-x-[22px] translate-y-[-16px] rotate-[5deg] group-hover:translate-x-0 group-hover:translate-y-0 group-hover:rotate-0 [transform-box:fill-box] [transform-origin:center]">
        <rect x={246} y={136} width={108} height={70} rx={6} className="fill-plate-soft" />
        <circle cx={274} cy={171} r={14} className="fill-plate-ink" />
        <path d="M300 164h38M300 178h24" strokeWidth={6} className="stroke-plate-ink" />
      </g>
    </Canvas>
  );
};
