import type { ReactElement, ReactNode } from "react";

export interface CaseStudyPartProps {
  readonly title: string;
  readonly children: ReactNode;
}

export const CaseStudyPart = ({ title, children }: CaseStudyPartProps): ReactElement => {
  return (
    <section className="grid gap-x-12 gap-y-4 border-t py-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,3fr)]">
      <h2 className="light-up h-fit w-fit text-3xl font-bold lg:sticky lg:top-28">{title}</h2>
      <div className="min-w-0 space-y-4">{children}</div>
    </section>
  );
};

export interface ParagraphsProps {
  readonly items: readonly string[];
}

export const Paragraphs = ({ items }: ParagraphsProps): ReactElement => {
  return (
    <>
      {items.map((item) => (
        <p key={item} className="prose-width text-lg">
          {item}
        </p>
      ))}
    </>
  );
};
