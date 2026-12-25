import type { ReactElement } from "react";

import { Canvas } from "./canvas";

export function KycDrawing(): ReactElement {
  return (
    <Canvas>
      <rect x={30} y={18} width={214} height={204} rx={12} className="fill-note-ink" />
      <path d="M72 222c0-46 28-66 65-66s65 20 65 66z" className="fill-sky" />
      <path d="M118 140h38v26c0 14-38 14-38 0z" className="fill-rose" />
      <ellipse cx={137} cy={104} rx={33} ry={41} className="fill-rose" />
      <path d="M102 102c-6-52 76-56 70 0-8-22-22-28-35-28s-27 6-35 28z" className="fill-marigold" />
      <path
        d="M84 68V48h20M170 48h20v20M190 148v20h-20M104 168H84v-20"
        strokeWidth={4}
        strokeLinecap="round"
        className="stroke-note-paper group-hover:scale-[0.9] [transform-box:fill-box] [transform-origin:center]"
      />
      <circle cx={50} cy={38} r={5} className="fill-rose" />
      <g className="rotate-[-4deg] group-hover:rotate-0 [transform-box:fill-box] [transform-origin:center]">
        <rect x={222} y={56} width={154} height={96} rx={8} className="fill-note-paper" />
        <rect x={236} y={72} width={40} height={48} rx={4} className="fill-sky" />
        <circle cx={256} cy={90} r={8} className="fill-note-ink" />
        <path d="M242 120c2-20 26-20 28 0z" className="fill-note-ink" />
        <path
          d="M290 78h70M290 94h50M290 110h62M236 136h124"
          strokeWidth={6}
          className="stroke-note-ink"
        />
      </g>
      <g className="opacity-90 group-hover:scale-125 group-hover:opacity-100 [transform-box:fill-box] [transform-origin:center]">
        <circle cx={354} cy={176} r={24} className="fill-note-ink" />
        <path
          d="m343 176 8 8 15-16"
          strokeWidth={5}
          strokeLinecap="round"
          strokeLinejoin="round"
          className="stroke-jade"
        />
      </g>
    </Canvas>
  );
}
