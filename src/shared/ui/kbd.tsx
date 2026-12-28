import type * as React from "react";

import { cn } from "cn";

const Kbd = ({ className, ...props }: React.ComponentProps<"kbd">): React.ReactElement => {
  return (
    <kbd
      data-slot="kbd"
      className={cn(
        "pointer-events-none inline-flex h-7 w-fit min-w-7 items-center justify-center gap-1 rounded-sm border bg-paper px-1.5 font-mono text-sm font-medium text-ink select-none",
        "[&_svg:not([class*='size-'])]:size-3",
        "[[data-slot=tooltip-content]_&]:bg-background/20 [[data-slot=tooltip-content]_&]:text-background dark:[[data-slot=tooltip-content]_&]:bg-background/10",
        className,
      )}
      {...props}
    />
  );
};

const KbdGroup = ({ className, ...props }: React.ComponentProps<"div">): React.ReactElement => {
  return (
    <kbd
      data-slot="kbd-group"
      className={cn("inline-flex items-center gap-1", className)}
      {...props}
    />
  );
};

export { Kbd, KbdGroup };
