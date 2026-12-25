import { cn } from "cn";
import { ArrowRight } from "lucide-react";
import type { ReactElement } from "react";

import { LocalLink, type LocalLinkProps } from "./local-link";

export interface ArrowLinkProps {
  readonly to: LocalLinkProps["to"];
  readonly children: string;
  readonly className?: string;
}

export function ArrowLink({ to, children, className }: ArrowLinkProps): ReactElement {
  return (
    <LocalLink
      to={to}
      className={cn("group inline-flex items-center gap-1 font-semibold text-on-panel", className)}
    >
      <span className="flex h-12 items-center rounded-full bg-panel px-8">{children}</span>
      <span className="grid size-12 place-items-center rounded-full bg-panel group-hover:translate-x-2 group-hover:-rotate-45 motion-safe:transition-transform motion-safe:duration-300">
        <ArrowRight aria-hidden="true" className="size-5" />
      </span>
    </LocalLink>
  );
}
