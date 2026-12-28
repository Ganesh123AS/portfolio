import Link, { type LinkProps } from "next/link";
import { cn } from "cn";
import { ArrowRight } from "lucide-react";
import type { ReactElement } from "react";

export interface ArrowLinkProps {
  readonly href: LinkProps["href"];
  readonly children: string;
  readonly className?: string;
}

export const ArrowLink = ({ href, children, className }: ArrowLinkProps): ReactElement => {
  return (
    <Link
      href={href}
      className={cn("group inline-flex items-center gap-1 font-semibold text-on-panel", className)}
    >
      <span className="flex h-12 items-center rounded-full bg-panel px-8">{children}</span>
      <span className="grid size-12 place-items-center rounded-full bg-panel group-hover:translate-x-2 group-hover:-rotate-45 motion-safe:transition-transform motion-safe:duration-300">
        <ArrowRight aria-hidden="true" className="size-5" />
      </span>
    </Link>
  );
};
