import { cn } from "cn";
import { type ReactElement, ViewTransition } from "react";

import { Guilloche } from "@/shared/guilloche";

import { lookOf } from "../project-look";

export interface ProjectDrawingProps {
  readonly slug: string;
  readonly className?: string;
}

export function ProjectDrawing({ slug, className }: ProjectDrawingProps): ReactElement {
  const { drawing: Drawing } = lookOf(slug);
  return (
    <ViewTransition name={`drawing-${slug}`}>
      <div className={cn("aspect-5/3", className)}>
        {Drawing === undefined ? (
          <Guilloche seed={slug} detail="large" className="mx-auto h-full" />
        ) : (
          <Drawing />
        )}
      </div>
    </ViewTransition>
  );
}
