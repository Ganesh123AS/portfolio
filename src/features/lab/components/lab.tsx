import { cn } from "cn";
import { ArrowRight } from "lucide-react";
import type { ReactElement } from "react";
import { useTranslation } from "react-i18next";

import type { SectionProps } from "@/core/content/types";
import { LocalLink } from "@/i18n/local-link";
import { Section } from "@/shared/ui/section";
import { type Tone, toneClasses } from "@/shared/ui/tones";

const tones: readonly Tone[] = ["sky", "marigold", "rose", "marigold", "rose", "sky"];

export function Lab({ id, content }: SectionProps<"lab">): ReactElement {
  const { t } = useTranslation("home");
  return (
    <Section id={id} heading={content.heading} intro={content.intro}>
      <ul className="mt-10 grid gap-4 md:grid-cols-2 lg:grid-cols-3 lg:gap-5">
        {content.demos.map((demo, index) => (
          <li key={demo.slug} className="rise">
            <LocalLink
              to={`/lab/${demo.slug}`}
              className={cn(
                "note group flex min-h-72 flex-col justify-between rounded-xl p-6 focus-visible:outline-ink md:p-7",
                toneClasses[tones[index % tones.length] ?? "marigold"],
              )}
            >
              <span>
                <span className="block font-display text-4xl leading-none font-bold text-balance">
                  {demo.name}
                </span>
                <span className="mt-4 block text-lg leading-snug">{demo.proves}</span>
              </span>
              <span className="flex items-center justify-between text-lg font-semibold">
                {t("lab.open")}
                <ArrowRight
                  aria-hidden="true"
                  className="size-9 group-hover:translate-x-1.5 motion-safe:transition-transform motion-safe:duration-300"
                />
              </span>
            </LocalLink>
          </li>
        ))}
      </ul>
    </Section>
  );
}
