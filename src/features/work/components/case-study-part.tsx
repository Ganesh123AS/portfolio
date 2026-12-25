import type { ReactElement, ReactNode } from "react";

export interface CaseStudyPartProps {
  readonly title: string;
  readonly children: ReactNode;
}

export function CaseStudyPart({ title, children }: CaseStudyPartProps): ReactElement {
  return (
    <section className="grid gap-x-12 gap-y-4 border-t py-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,3fr)]">
      <h2 className="text-2xl font-bold">{title}</h2>
      <div className="min-w-0 space-y-4">{children}</div>
    </section>
  );
}

export interface ParagraphsProps {
  readonly items: readonly string[];
}

export function Paragraphs({ items }: ParagraphsProps): ReactElement {
  return (
    <>
      {items.map((item) => (
        <p key={item} className="prose-width text-lg">
          {item}
        </p>
      ))}
    </>
  );
}
