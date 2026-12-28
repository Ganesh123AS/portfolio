import type * as React from "react";
import { cn } from "cn";
import { ChevronDownIcon } from "lucide-react";

const NativeSelect = ({
  className,
  size = "default",
  ...props
}: Omit<React.ComponentProps<"select">, "size"> & {
  size?: "sm" | "default";
}): React.ReactElement => {
  return (
    <div
      className="group/native-select relative w-full has-[select:disabled]:opacity-50"
      data-slot="native-select-wrapper"
    >
      <select
        data-slot="native-select"
        data-size={size}
        className={cn(
          "h-11 w-full min-w-0 appearance-none rounded-md border border-input bg-card px-3 py-1 pr-9 text-base shadow-xs transition-[color,box-shadow] outline-none selection:bg-panel selection:text-on-panel placeholder:text-muted-foreground disabled:pointer-events-none disabled:cursor-not-allowed data-[size=sm]:h-8 data-[size=sm]:py-1",
          "aria-invalid:border-destructive aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40",
          className,
        )}
        {...props}
      />
      <ChevronDownIcon
        className="pointer-events-none absolute top-1/2 right-3.5 size-4 -translate-y-1/2 text-muted-foreground opacity-50 select-none"
        aria-hidden="true"
        data-slot="native-select-icon"
      />
    </div>
  );
};

const NativeSelectOption = ({
  className,
  ...props
}: React.ComponentProps<"option">): React.ReactElement => {
  return (
    <option
      data-slot="native-select-option"
      className={cn("bg-[Canvas] text-[CanvasText]", className)}
      {...props}
    />
  );
};

const NativeSelectOptGroup = ({
  className,
  ...props
}: React.ComponentProps<"optgroup">): React.ReactElement => {
  return (
    <optgroup
      data-slot="native-select-optgroup"
      className={cn("bg-[Canvas] text-[CanvasText]", className)}
      {...props}
    />
  );
};

export { NativeSelect, NativeSelectOptGroup, NativeSelectOption };
