import { createElement, type ReactElement, ViewTransition } from "react";

import { Guilloche } from "@/shared/guilloche";
import { WindowFrame } from "@/shared/ui/window-frame";

import { drawingOf } from "../project-drawings";

export interface ProjectDrawingProps {
  readonly slug: string;
  readonly className?: string;
}

export const ProjectDrawing = ({ slug, className }: ProjectDrawingProps): ReactElement => {
  const drawing = drawingOf(slug);
  return (
    <ViewTransition name={`drawing-${slug}`}>
      <WindowFrame className={className}>
        <div className="aspect-5/3">
          {drawing === undefined ? (
            <Guilloche seed={slug} detail="large" className="mx-auto h-full" />
          ) : (
            createElement(drawing)
          )}
        </div>
      </WindowFrame>
    </ViewTransition>
  );
};
