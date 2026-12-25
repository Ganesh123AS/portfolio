import { cva, type VariantProps } from "class-variance-authority";
import { Slot } from "radix-ui";
import type { ComponentProps, ReactElement } from "react";

import { cn } from "@/shared/lib/cn";

const buttonVariants = cva(
  [
    "inline-flex min-h-11 items-center justify-center gap-2 rounded-sm px-5 text-base font-semibold",
    "transition-transform active:translate-y-px motion-reduce:transition-none",
    "disabled:cursor-not-allowed disabled:opacity-60 aria-disabled:cursor-not-allowed aria-disabled:opacity-60",
  ],
  {
    variants: {
      variant: {
        /** One per view. */
        main: "bg-stamp text-on-stamp",
        solid: "bg-engrave text-on-engrave",
        outline: "border border-ink-soft text-ink hover:border-engrave hover:text-engrave",
        quiet: "px-3 text-engrave underline-offset-4 hover:underline",
      },
      size: {
        md: "",
        icon: "size-11 px-0",
      },
    },
    defaultVariants: { variant: "outline", size: "md" },
  },
);

export interface ButtonProps extends ComponentProps<"button">, VariantProps<typeof buttonVariants> {
  /** Puts the button's look on the child, usually a link. */
  readonly asChild?: boolean;
}

export function Button({
  asChild = false,
  className,
  variant,
  size,
  type = "button",
  ...props
}: ButtonProps): ReactElement {
  const classes = cn(buttonVariants({ variant, size }), className);
  if (asChild) return <Slot.Root className={classes} {...props} />;
  return <button type={type} className={classes} {...props} />;
}
