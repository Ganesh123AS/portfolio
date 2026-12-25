import { ArrowRight } from "lucide-react";
import type { ReactElement } from "react";
import { useTranslation } from "react-i18next";

import type { SectionProps } from "@/core/content/types";
import { LocalLink } from "@/i18n/local-link";
import { Section } from "@/shared/ui/section";

export function Lab({ id, content }: SectionProps<"lab">): ReactElement {
  const { t } = useTranslation("home");
  return (
    <div className="bg-surface">
      <Section id={id} heading={content.heading} intro={content.intro}>
        <ul className="mt-10 border-b">
          {content.demos.map((demo) => (
            <li key={demo.slug} className="border-t">
              <LocalLink
                to={`/lab/${demo.slug}`}
                className="group grid items-center gap-x-8 gap-y-1 py-5 hover:text-engrave md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)_auto]"
              >
                <span className="font-display text-2xl font-bold">{demo.name}</span>
                <span className="text-ink-soft">{demo.proves}</span>
                <span className="flex items-center gap-2 font-semibold text-engrave">
                  {t("lab.open")}
                  <ArrowRight
                    aria-hidden="true"
                    className="size-4 transition-transform group-hover:translate-x-1 motion-reduce:transition-none"
                  />
                </span>
              </LocalLink>
            </li>
          ))}
        </ul>
      </Section>
    </div>
  );
}
