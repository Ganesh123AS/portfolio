import { cn } from "cn";
import type { ReactElement } from "react";

export interface LoadingPanelProps {
  readonly label: string;
  readonly className?: string;
}

export const LoadingPanel = ({ label, className }: LoadingPanelProps): ReactElement => {
  return (
    <div
      role="status"
      className={cn(
        "blueprint grid place-content-center justify-items-center gap-5 rounded-xl p-6 text-center",
        className,
      )}
    >
      <span aria-hidden="true" className="flex items-end gap-1.5">
        {["h-6", "h-10", "h-8", "h-12", "h-7"].map((height, index) => (
          <span
            key={height}
            className={cn("loading-bar w-2.5 rounded-full bg-panel", height)}
            style={{ animationDelay: `${index * 110}ms` }}
          />
        ))}
      </span>
      <span className="font-display text-xl font-semibold">{label}</span>
    </div>
  );
};
