import { cn } from "cn";
import type { ReactElement, ReactNode } from "react";

export interface WindowFrameProps {
  readonly children: ReactNode;
  readonly className?: string | undefined;
}

export const WindowFrame = ({ children, className }: WindowFrameProps): ReactElement => {
  return (
    <div className={cn("plate overflow-hidden rounded-xl border border-line", className)}>
      <div aria-hidden="true" className="flex gap-1.5 border-b px-4 py-3">
        <span className="size-2.5 rounded-full bg-plate-ink" />
        <span className="size-2.5 rounded-full bg-plate-mid" />
        <span className="size-2.5 rounded-full bg-plate-soft" />
      </div>
      <div className="blueprint p-4 md:p-6">{children}</div>
    </div>
  );
};
