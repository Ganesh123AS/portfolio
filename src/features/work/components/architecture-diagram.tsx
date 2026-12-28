import { ArrowDown } from "lucide-react";
import type { ReactElement } from "react";

import type { Diagram } from "@/core/content/types";

export interface ArchitectureDiagramProps {
  readonly diagram: Diagram;
}

export const ArchitectureDiagram = ({ diagram }: ArchitectureDiagramProps): ReactElement => {
  return (
    <figure className="mt-8 max-w-3xl">
      <ol className="blueprint rounded-xl border bg-surface p-5 md:p-8">
        {diagram.rows.map((row, index) => (
          <li key={index}>
            <ul className="flex flex-wrap gap-3">
              {row.boxes.map((box) => (
                <li
                  key={box.name}
                  className="min-w-48 flex-1 rounded-md border border-ink-soft bg-paper px-4 py-3"
                >
                  <p className="font-semibold">{box.name}</p>
                  {box.note !== undefined && <p className="text-ink-soft">{box.note}</p>}
                </li>
              ))}
            </ul>
            {row.leadsTo !== undefined && (
              <p className="flex items-center gap-2 py-2.5 pl-4 text-ink">
                <ArrowDown aria-hidden="true" className="size-5" />
                {row.leadsTo}
              </p>
            )}
          </li>
        ))}
      </ol>
      <figcaption className="prose-width mt-4 text-ink-soft">{diagram.summary}</figcaption>
    </figure>
  );
};
