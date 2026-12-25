import type { ReactElement } from "react";
import { useTranslation } from "react-i18next";

import type { SectionProps } from "@/core/content/types";
import { LocalLink } from "@/i18n/local-link";
import { Section } from "@/shared/ui/section";

export function Skills({ id, content }: SectionProps<"skills">): ReactElement {
  const { t } = useTranslation("home");
  return (
    <Section id={id} heading={content.heading}>
      <dl className="mt-10 border-b">
        {content.groups.map((group) => (
          <div
            key={group.name}
            className="grid gap-x-10 gap-y-1 border-t py-5 md:grid-cols-[minmax(0,2fr)_minmax(0,5fr)]"
          >
            <dt className="font-display text-xl font-bold">{group.name}</dt>
            <dd>
              <p>{group.items.join(", ")}</p>
              {group.proof !== undefined && (
                <p className="text-ink-soft">
                  {t("skills.proof")}{" "}
                  <LocalLink
                    to={group.proof.to}
                    className="inline-flex min-h-11 items-center font-semibold text-engrave underline underline-offset-4 md:min-h-0"
                  >
                    {group.proof.label}
                  </LocalLink>
                </p>
              )}
            </dd>
          </div>
        ))}
      </dl>
    </Section>
  );
}
