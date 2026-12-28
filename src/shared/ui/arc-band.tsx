import { type ReactElement, useId } from "react";

export interface ArcBandProps {
  readonly words: readonly string[];
}

const circle = "M -880 1800 A 1600 1600 0 0 1 2320 1800";

export const ArcBand = ({ words }: ArcBandProps): ReactElement => {
  const pathId = useId();
  const line = `${words.join("  /  ")}  /  `;
  return (
    <div aria-hidden="true" className="overflow-hidden">
      <svg viewBox="0 140 1440 330" className="block w-full min-w-[56rem] max-md:-translate-x-1/4">
        <g className="arc-turn">
          <path id={pathId} d={circle} fill="none" className="stroke-panel" strokeWidth={104} />
          <text
            dy={18}
            fontSize={52}
            textAnchor="middle"
            className="fill-on-panel font-display font-bold whitespace-pre uppercase"
          >
            <textPath href={`#${pathId}`} startOffset="50%">
              {line.repeat(3)}
            </textPath>
          </text>
        </g>
      </svg>
    </div>
  );
};
