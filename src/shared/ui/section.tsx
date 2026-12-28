import type { ReactElement, ReactNode } from "react";

import { cn } from "cn";

export interface SectionProps {
  readonly id: string;
  readonly heading: string;
  readonly intro?: string;
  readonly className?: string;
  readonly children: ReactNode;
}

export const Section = ({
  id,
  heading,
  intro,
  className,
  children,
}: SectionProps): ReactElement => {
  const headingId = `${id}-heading`;
  return (
    <section id={id} aria-labelledby={headingId} className={cn("page py-14 md:py-20", className)}>
      <h2 id={headingId} className="section-title light-up w-fit">
        {heading}
      </h2>
      {intro !== undefined && <p className="prose-width mt-4 text-lg text-ink-soft">{intro}</p>}
      {children}
    </section>
  );
};
