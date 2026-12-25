import { ExternalLink } from "lucide-react";
import type { ReactElement } from "react";

import type { SectionProps } from "@/core/content/types";
import { Button } from "@/shared/ui/button";
import { Section } from "@/shared/ui/section";

export function Approach({ id, content }: SectionProps<"approach">): ReactElement {
  return (
    <div className="bg-engrave text-on-engrave">
      <Section id={id} heading={content.heading}>
        <div className="mt-6 grid gap-x-16 gap-y-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,3fr)]">
          <div className="max-w-[60ch] space-y-4 text-lg">
            {content.body.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
          <ul className="-ml-3">
            {content.sources.map((source) => (
              <li key={source.href}>
                <Button asChild variant="link" className="px-3 text-on-engrave underline">
                  <a href={source.href}>
                    {source.label}
                    <ExternalLink aria-hidden="true" />
                  </a>
                </Button>
              </li>
            ))}
          </ul>
        </div>
      </Section>
    </div>
  );
}
